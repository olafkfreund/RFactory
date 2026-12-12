'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');
const { deriveEffects } = require('../actions/effects.js');
const { makeRedactor } = require('../redact.js');
const { boundedFetch } = require('../sources/cfactory.js');

const TOOLS = Object.freeze({
  create_card: 'cfactory_create_card',
  update_card: 'cfactory_update_card',
  move_card: 'cfactory_move_card',
  reprioritise_card: 'cfactory_reprioritise_card',
  run_card: 'cfactory_run_card',
  plan_card: 'cfactory_plan_card',
  code_card: 'cfactory_code_card',
  test_card: 'cfactory_test_card',
});
const STAGES = new Set(['run_card', 'plan_card', 'code_card', 'test_card']);

const validKey = (key) => /^(?:cfk|acw)_[A-Za-z0-9]{16,}$/.test(key);

function authenticatedClient({ mcpUrl, key, redactor, client, connectClient, timeoutMs, fetch }) {
  const keyRedactor = makeRedactor([key]);
  for (const method of ['toModel', 'logSafe']) {
    const previous = redactor[method];
    redactor[method] = (value) => keyRedactor.toModel(previous(value));
  }
  const safe = (value) => redactor.logSafe(value);
  let connected;
  async function getClient() {
    if (client) return client;
    if (!connected) {
      const connection = (async () => {
        if (connectClient) return connectClient();
        const next = new Client({ name: 'rfactory-core-write', version: '0' });
        await next.connect(new StreamableHTTPClientTransport(new URL(mcpUrl), {
          fetch,
          requestInit: { headers: { Authorization: `Bearer ${key}` } },
        }));
        return next;
      })();
      let pending;
      pending = connection.catch((error) => { if (connected === pending) connected = undefined; throw error; });
      connected = pending;
    }
    return connected;
  }

  // The reply body is returned as is ({error} on a refusal); a timeout or transport
  // failure rejects, and the caller treats it as uncertain (the call may have been sent).
  async function invoke(name, args) {
    let timer;
    let reply;
    let expired = false; // a connection that arrives after the timeout must not send
    try {
      reply = await Promise.race([
        getClient().then((c) => { if (expired) throw new Error('write-timeout'); return c.callTool({ name, arguments: args }); }),
        new Promise((_, reject) => { timer = setTimeout(() => { expired = true; reject(new Error('write-timeout')); }, timeoutMs); }),
      ]);
    } catch (error) {
      connected = undefined;
      throw error;
    } finally {
      clearTimeout(timer);
    }
    const text = (reply?.content || []).map((part) => part.text || '').join('');
    if (reply?.isError) return { error: safe(text.slice(0, 200)) || 'error' };
    let result;
    try { result = JSON.parse(text); } catch { throw new Error('write-unparsable'); }
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('write-unparsable');
    return typeof result.error === 'string' ? { error: safe(result.error) } : result;
  }

  return { getClient, invoke, safe, reset: () => { connected = undefined; } };
}

function createCfactoryWriter({ mcpUrl, writeKeyFile, redactor, client, connectClient, timeoutMs = 10000 }) {
  const key = fs.readFileSync(writeKeyFile, 'utf8').trim();
  if (!validKey(key)) throw new Error('invalid-write-key');
  const { getClient, invoke, safe, reset } = authenticatedClient({ mcpUrl, key, redactor, client, connectClient, timeoutMs });
  return {
    createInvestigationCard: (request, repositoryId) => invoke('cfactory_create_investigation_card', { request, repository_id: repositoryId }),
    investigate: (cardKey, { request, sha, test_command, limits }) =>
      invoke('cfactory_investigate_card', { card_key: cardKey, request, sha, test_command, limits }),
    renewLease: (cardKey, runId) => invoke('cfactory_investigation_lease', { card_key: cardKey, run_id: runId }),
    stopInvestigation: (cardKey, runId) => invoke('cfactory_investigation_stop', { card_key: cardKey, run_id: runId }),
    async apply(action, args, before, checkBeforeSend, checkBinding) {
      if (!Object.hasOwn(TOOLS, action)) throw new Error('write-action-not-allowed');
      let timer;
      let expired = false;
      const deadline = Date.now() + timeoutMs;
      let sent = false;
      let reply;
      try {
        reply = await Promise.race([
          getClient().then(async (c) => {
            if (expired) return undefined;
            if (checkBinding && (!await checkBinding() || Date.now() >= deadline)) return { outcome: 'refused' };
            if (checkBeforeSend) {
              const grant = checkBeforeSend();
              if (!grant.ok) return { outcome: 'refused', reason: grant.reason };
            }
            if (checkBinding && (expired || Date.now() >= deadline)) return { outcome: 'refused' };
            sent = true;
            return c.callTool({ name: TOOLS[action], arguments: args });
          }),
          new Promise((_, reject) => { timer = setTimeout(() => { expired = true; reject(new Error('write-timeout')); }, timeoutMs); }),
        ]);
      } catch {
        reset();
        return { outcome: sent ? 'uncertain' : checkBinding ? 'refused' : 'failed', detail: sent ? 'The result could not be confirmed.' : 'Nothing was sent.', card: null };
      } finally {
        clearTimeout(timer);
      }
      if (!sent) return reply; // Local refusal before callTool.
      if (reply?.isError) return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
      let result;
      try {
        result = JSON.parse(reply.content.map((part) => part.text || '').join(''));
      } catch {
        return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
      }
      if (!result || typeof result !== 'object' || Array.isArray(result))
        return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
      if (typeof result.error === 'string')
        return result.error === 'Internal error'
          ? { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null }
          : { outcome: 'failed', detail: safe(result.error), card: null };
      if (STAGES.has(action)) {
        if (!result.stage || typeof result.stage.ok !== 'boolean' || typeof result.stage.dispatched !== 'boolean')
          return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
        const { stage } = result;
        return {
          outcome: !stage.ok ? 'failed' : stage.dispatched ? 'done (started)' : 'already done',
          detail: safe(stage.reason || (stage.dispatched ? 'Work started.' : 'Work did not start.')),
          card: safe(result.card),
        };
      }
      if (typeof result.card_key !== 'string')
        return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
      const startsWork = deriveEffects(action, args, before).startsWork;
      const stage = result.tier === 'hard' ? 'plan' : 'code';
      const dispatched = result.stage_runs?.[stage]?.status === 'dispatched';
      return {
        outcome: startsWork ? (dispatched && result.status !== 'blocked' ? 'done (started)' : 'done, start failed') : 'done',
        detail: startsWork ? (dispatched && result.status !== 'blocked' ? 'Work started.' : 'The card changed, but work did not start.') : 'Card updated.',
        card: safe(result),
      };
    },
  };
}

function createCfactoryNotesPublication({ mcpUrl, notesKeyFile, otherKeyFiles = [], redactor, drain, timeoutMs = 10000 }) {
  let key;
  try {
    if (typeof notesKeyFile !== 'string' || !path.isAbsolute(notesKeyFile)) throw new Error();
    const fd = fs.openSync(notesKeyFile, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
    try {
      const file = fs.fstatSync(fd);
      if (!file.isFile() || (file.mode & 0o7777) !== 0o600 || otherKeyFiles.some((candidate) => {
        if (typeof candidate !== 'string') return false;
        const other = fs.statSync(candidate, { throwIfNoEntry: false });
        return other?.dev === file.dev && other.ino === file.ino;
      })) throw new Error();
      key = fs.readFileSync(fd, 'utf8').trim();
    } finally { fs.closeSync(fd); }
  } catch { throw new Error('notes-publication-key-file'); }
  if (!validKey(key)) throw new Error('invalid-notes-publication-key');
  const { invoke } = authenticatedClient({ mcpUrl, key, redactor, timeoutMs, fetch: boundedFetch });
  const positiveId = (id) => Number.isSafeInteger(id) && id > 0;
  const rowId = (id) => typeof id === 'string' && /^[1-9][0-9]{0,9}$/.test(id) && Number(id) < 2 ** 31
    ? Number(id) : null;
  const validProject = (id) => typeof id === 'string' && id.length > 0 && id.length <= 128;
  return createNotesPublicationSink({
    drain, timeoutMs, numericRepository: true,
    async destination({ projectId, repositoryId }) {
      const id = rowId(repositoryId);
      if (!id || !validProject(projectId)) return null;
      const result = await invoke('cfactory_notes_publication_destination', { project_id: projectId, repository_id: id });
      if (result.repository_id !== id || !positiveId(result.github_repository_id)) return null;
      return { id, url: result.repository_url, github_repository_id: result.github_repository_id,
        visibility: result.visibility, publicAllowed: result.public_allowed };
    },
    publish({ repository_id, content, ...fields }, { project_id, github_repository_id, repository_url, visibility }) {
      const id = rowId(repository_id);
      if (!id || !validProject(project_id) || !positiveId(github_repository_id) ||
          !['private', 'public'].includes(visibility) || Buffer.byteLength(content) > 64 * 1024)
        return { outcome: 'refused', operation_id: fields.operation_id };
      return invoke('cfactory_publish_notes_pr', {
        ...fields, project_id, repository_id: id, github_repository_id, repository_url, visibility, content,
      });
    },
    status: ({ operation_id }) => invoke('cfactory_notes_publication_status', { operation_id }),
  });
}

// The publication tools are supplied only after the adapter has an independently verified capability.
function createNotesPublicationSink({ destination, publish, status, drain = false, numericRepository = false,
  githubHost = 'github.com', timeoutMs = 10000 }) {
  if (![destination, publish, status].every((fn) => typeof fn === 'function')) throw new Error('invalid-notes-publication-capability');
  function githubPath(value) {
    if (typeof value !== 'string' || value.length > 512) return null;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.host === githubHost && value === `https://${githubHost}${url.pathname}`
        ? url.pathname : null;
    } catch { return null; }
  }
  const repositoryPath = (value) => {
    const path = githubPath(value);
    return path && /^\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(path) ? path : null;
  };
  const uncertain = () => ({ outcome: 'unconfirmed' });
  async function outcome(request, fields) {
    let timer;
    try {
      const result = await Promise.race([
        request(),
        new Promise((_, reject) => { timer = setTimeout(reject, timeoutMs); }),
      ]);
      if ((result?.operation_id !== undefined || ['succeeded', 'no-write', 'conflict', 'refused'].includes(result?.outcome)) &&
          result?.operation_id !== fields.operation_id) return uncertain();
      if (['pending', 'conflict', 'refused', 'unconfirmed', 'no-write'].includes(result?.outcome)) return { outcome: result.outcome };
      if (result?.outcome !== 'succeeded' || (numericRepository && !Number.isSafeInteger(result.repository_id)) ||
          String(result.repository_id) !== fields.repository_id ||
          (fields.github_repository_id !== undefined && result.github_repository_id !== fields.github_repository_id) ||
          result.path !== fields.path || result.content_sha256 !== fields.content_sha256 ||
          !Number.isSafeInteger(result.pull_request_number) || result.pull_request_number < 1) return uncertain();
      const repo = repositoryPath(fields.repository_url);
      const prPath = githubPath(result.pull_request_url);
      return repo && prPath === `${repo}/pull/${result.pull_request_number}`
        ? { outcome: 'succeeded', pull_request_url: `https://${githubHost}${prPath}` } : uncertain();
    } catch { return uncertain(); } finally { clearTimeout(timer); }
  }
  return {
    canPublish: !drain,
    async destination({ projectId, repositoryId }) {
      try {
        const result = await destination({ projectId, repositoryId });
        const path = repositoryPath(result?.url);
        if (!path || String(result.id) !== String(repositoryId) || !['public', 'private'].includes(result.visibility)) return null;
        return { id: String(result.id), name: path.slice(1), url: `https://${githubHost}${path}`,
          visibility: result.visibility, publicAllowed: result.publicAllowed === true,
          ...(result.github_repository_id === undefined ? {} : { github_repository_id: result.github_repository_id }) };
      } catch { return null; }
    },
    publish({ content, ...fields }, binding = {}) {
      const { repository_url } = binding;
      if (drain || !repositoryPath(repository_url) || !/^standups\/\d{4}-\d{2}-\d{2}\.md$/.test(fields.path) ||
          typeof content !== 'string' || !content.isWellFormed() ||
          createHash('sha256').update(content).digest('hex') !== fields.content_sha256) return Promise.resolve({ outcome: 'refused' });
      const { operation_id, repository_id, path, content_sha256 } = fields;
      return outcome(() => publish({ operation_id, repository_id, path, content_sha256, content }, binding), { ...fields, repository_url, github_repository_id: binding.github_repository_id });
    },
    status({ operation_id }, expected) {
      return outcome(() => status({ operation_id }), { ...expected, operation_id });
    },
  };
}

module.exports = { createCfactoryWriter, createCfactoryNotesPublication, createNotesPublicationSink };
