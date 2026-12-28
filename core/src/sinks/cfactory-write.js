'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');
const { mayCreateDescriptionIssue, deriveEffects, DESCRIPTION_UNCONFIRMED, DESCRIPTION_CONFLICT, COMMENT_UNCONFIRMED, PLAN_UNCONFIRMED } = require('../actions/effects.js');
const { agentName } = require('../actions/allowlist.js');
const { makeRedactor } = require('../redact.js');
const { boundedFetch, parseIssueRef } = require('../sources/cfactory.js');

const TOOLS = Object.freeze({
  create_card: 'cfactory_create_card',
  update_card: 'cfactory_update_card',
  move_card: 'cfactory_move_card',
  reprioritise_card: 'cfactory_reprioritise_card',
  run_card: 'cfactory_run_card',
  plan_card: 'cfactory_plan_card',
  code_card: 'cfactory_code_card',
  test_card: 'cfactory_test_card',
  stop_stage: 'cfactory_stop_card_stage',
  delete_card: 'cfactory_delete_card',
  comment_card: 'cfactory_add_card_comment',
  revise_plan: 'cfactory_revise_plan',
});
const STAGES = new Set(['run_card', 'plan_card', 'code_card', 'test_card']);
const STOP_OUTCOMES = new Map([['stopped', 'stopped'], ['stop_accepted', 'stop accepted'], ['refused', 'refused']]);
const STOP_REASONS = new Set([
  'upstream_not_running', 'upstream_unconfirmed', 'upstream_stop_unsupported', 'no_upstream_id',
  'run_not_found', 'already_terminal', 'revision_mismatch', 'stop_in_progress', 'not_stoppable', 'upstream_refused',
]);

const REVISE_REASONS = new Set([
  'run_not_found', 'already_terminal', 'stop_in_progress', 'revise_in_progress', 'revision_mismatch', 'not_waiting', 'no_upstream_id',
  'plan_unreadable', 'pfactory_too_old', 'version_mismatch', 'description_conflict', 'blank_description',
]);
// #218: an outcome counts only with the card_updated that belongs to it
const REVISE_OUTCOMES = { revised: ['done', true], refused: ['refused', false], card_only: ['card only', true] };
const REVISE_UNCERTAIN = Object.freeze({ outcome: 'uncertain', detail: `${PLAN_UNCONFIRMED} The card or its issue may have changed.`, card: null, started: null });

const RECEIPT_STAGES = new Set(['plan', 'code', 'test']);
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const positive = (value) => Number.isSafeInteger(value) && value > 0;

// What a write started, from CFactory's dispatch_receipt: { card_key, runs }, or null when unknown.
function startedFrom(result, args) {
  const cardKey = result.card_key ?? result.card?.card_key ?? args.card_key;
  if (args.card_key !== undefined && cardKey !== args.card_key) return null;
  let receipt = result.dispatch_receipt;
  if (receipt === undefined && !Object.hasOwn(result, 'dispatch_receipt') &&
      typeof result.error === 'string' && result.error !== 'Internal error') receipt = null;
  if (receipt === null) return { card_key: typeof cardKey === 'string' ? cardKey : null, runs: [] };
  if (!Array.isArray(receipt)) return null;
  const stages = new Set();
  const runs = [];
  for (const item of receipt) {
    if (!item || !RECEIPT_STAGES.has(item.stage) || stages.has(item.stage) ||
        typeof item.run_id !== 'string' || !UUID.test(item.run_id) || !positive(item.revision) ||
        !positive(item.repository_id) || !['dispatched', 'queued'].includes(item.status)) return null;
    stages.add(item.stage);
    runs.push({ stage: item.stage, run_id: item.run_id, repository_id: item.repository_id });
  }
  if (runs.length && typeof cardKey !== 'string') return null;
  return { card_key: typeof cardKey === 'string' ? cardKey : null, runs };
}

const validKey = (key) => /^(?:cfk|acw)_[A-Za-z0-9]{16,}$/.test(key);

function authenticatedClient({ mcpUrl, key, redactor, client, connectClient, timeoutMs, fetch }) {
  const keyRedactor = makeRedactor([key]);
  for (const method of ['toModel', 'logSafe']) {
    const previous = redactor[method];
    redactor[method] = (value) => keyRedactor.toModel(previous(value));
  }
  const previousSecretCheck = redactor.containsNormalisedSecret;
  redactor.containsNormalisedSecret = value => previousSecretCheck(value) || keyRedactor.containsNormalisedSecret(value);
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
  async function invoke(name, args, checkBeforeSend) {
    let timer;
    let reply;
    let expired = false; // a connection that arrives after the timeout must not send
    const notSent = { error: 'not-sent' };
    try {
      reply = await Promise.race([
        getClient().then((c) => {
          if (expired) throw new Error('write-timeout');
          if (checkBeforeSend !== undefined) {
            try {
              if (checkBeforeSend() !== true) return notSent;
            } catch {
              return notSent;
            }
          }
          return c.callTool({ name, arguments: args });
        }),
        new Promise((_, reject) => { timer = setTimeout(() => { expired = true; reject(new Error('write-timeout')); }, timeoutMs); }),
      ]);
    } catch (error) {
      connected = undefined;
      throw error;
    } finally {
      clearTimeout(timer);
    }
    if (reply === notSent) return notSent;
    const text = (reply?.content || []).map((part) => part.text || '').join('');
    if (reply?.isError) return { error: safe(text.slice(0, 200)) || 'error' };
    let result;
    try { result = JSON.parse(text); } catch { throw new Error('write-unparsable'); }
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('write-unparsable');
    return typeof result.error === 'string' ? { error: safe(result.error) } : result;
  }

  return { getClient, invoke, safe, reset: () => { connected = undefined; } };
}

function confirmsDescription(action, args, before, card, target) {
  if (action === 'update_card' && card.card_key !== args.card_key) return false;
  if (action === 'create_card' && !(typeof card.card_key === 'string' && /^FCT-[1-9]\d*$/.test(card.card_key))) return false;
  if (before?.issue_ref) return card.issue_ref === before.issue_ref && card.description === args.description;
  if (card.issue_ref === null) return card.description === args.description;
  if (!target || parseIssueRef(card.issue_ref)?.project !== target.project) return false;
  if (!mayCreateDescriptionIssue(args, before)) return false;
  const criteria = args.acceptance_criteria ?? before?.acceptance_criteria ?? [];
  if (!Array.isArray(criteria) || !criteria.every(item => typeof item === 'string')) return false;
  const lines = [`_Planned on the CFactory board as \`${card.card_key}\`._`, '', args.description];
  if (criteria.length) lines.push('', '## Acceptance Criteria', '', ...criteria.map(item => `- [ ] ${item}`));
  return card.description === lines.join('\n');
}

function createCfactoryWriter({ mcpUrl, writeKeyFile, redactor, client, connectClient, timeoutMs = 10000, replyTimeoutMs = 60000 }) {
  const key = fs.readFileSync(writeKeyFile, 'utf8').trim();
  if (!validKey(key)) throw new Error('invalid-write-key');
  const { getClient, invoke, safe, reset } = authenticatedClient({ mcpUrl, key, redactor, client, connectClient, timeoutMs });
  return {
    createInvestigationCard: (request, repositoryId, checkBeforeSend) =>
      invoke('cfactory_create_investigation_card', { request, repository_id: repositoryId }, checkBeforeSend),
    investigate: (cardKey, { request, sha, test_command, limits }, checkBeforeSend) =>
      invoke('cfactory_investigate_card', { card_key: cardKey, request, sha, test_command, limits }, checkBeforeSend),
    renewLease: (cardKey, runId) => invoke('cfactory_investigation_lease', { card_key: cardKey, run_id: runId }),
    stopInvestigation: (cardKey, runId) => invoke('cfactory_investigation_stop', { card_key: cardKey, run_id: runId }),
    async apply(action, args, before, checkBeforeSend, checkBinding, creation) {
      if (!Object.hasOwn(TOOLS, action)) throw new Error('write-action-not-allowed');
      const stopWrite = action === 'stop_stage';
      const planWrite = action === 'revise_plan';
      const descriptionWrite = !stopWrite && !planWrite && Object.hasOwn(args, 'description');
      const toolArgs = stopWrite ? { repository_id: args.repository_id, card_key: args.card_key,
        stage: args.stage, run_id: args.run_id, expected_revision: args.revision } : args;
      const bindingCheck = stopWrite ? undefined : checkBinding;
      const commentWrite = action === 'comment_card';
      const deadline = Date.now() + timeoutMs;
      const uncertain = stopWrite ? { outcome: 'uncertain', card: null } : planWrite ? REVISE_UNCERTAIN
        : { outcome: 'uncertain', detail: descriptionWrite ? DESCRIPTION_UNCONFIRMED : commentWrite ? COMMENT_UNCONFIRMED : 'The result could not be confirmed.', card: null, started: null };
      let timer;
      let giveUp;
      let expired = false;
      let sent = false;
      let reply;
      try {
        reply = await Promise.race([
          getClient().then(async (c) => {
            if (expired) throw new Error('write-timeout');
            if (stopWrite || commentWrite || planWrite) {
              const { tools } = await c.listTools();
              if (!tools.some(tool => tool.name === TOOLS[action]))
                return { outcome: 'failed', detail: `CFactory cannot ${stopWrite ? 'stop a stage' : planWrite ? 'change a plan' : 'add a comment'} here. Nothing was sent.`, card: null };
              if (expired || Date.now() >= deadline) throw new Error('write-timeout');
            } else if (descriptionWrite) {
              const { tools } = await c.listTools();
              const type = tools.find(tool => tool.name === TOOLS[action])?.inputSchema?.properties?.description?.type;
              if (!(type === 'string' || (Array.isArray(type) && type.includes('string'))))
                return { outcome: 'failed', reason: 'description-unsupported', detail: 'The tool does not support card descriptions. Nothing was sent.', card: null };
              if (mayCreateDescriptionIssue(args, before)) {
                if (expired || Date.now() >= deadline) throw new Error('write-timeout');
                let verified = false;
                try { verified = !!creation?.target && await creation.verify() === true; } catch { /* fail closed */ }
                if (!verified) return { outcome: 'refused', reason: 'destination-changed' };
              }
              if (expired || Date.now() >= deadline) throw new Error('write-timeout');
            } else if (args.agent) {
              const { tools } = await c.listTools();
              const type = tools.find(tool => tool.name === TOOLS[action])?.inputSchema?.properties?.agent?.type;
              if (!(type === 'string' || (Array.isArray(type) && type.includes('string'))))
                return { outcome: 'failed', reason: 'agent-unsupported', detail: 'This CFactory cannot choose a coding agent. Nothing was sent.', card: null };
              if (expired || Date.now() >= deadline) throw new Error('write-timeout');
            }
            // The binding check runs after the slower description checks, so nothing awaits between it and the send.
            if (bindingCheck && (!await bindingCheck() || Date.now() >= deadline)) return { outcome: 'refused' };
            if (checkBeforeSend) {
              const grant = checkBeforeSend();
              if (!grant.ok) return { outcome: 'refused', reason: grant.reason };
            }
            if (bindingCheck && (expired || Date.now() >= deadline)) return { outcome: 'refused' };
            sent = true;
            if (planWrite) { // #218: CFactory answers only after PFactory has planned again
              clearTimeout(timer);
              timer = setTimeout(giveUp, replyTimeoutMs);
              return c.callTool({ name: TOOLS[action], arguments: toolArgs }, undefined, { timeout: replyTimeoutMs + 1000 });
            }
            return c.callTool({ name: TOOLS[action], arguments: toolArgs });
          }),
          new Promise((_, reject) => {
            giveUp = () => { expired = true; reject(new Error('write-timeout')); };
            timer = setTimeout(giveUp, timeoutMs);
          }),
        ]);
      } catch {
        reset();
        return sent ? uncertain : { outcome: bindingCheck ? 'refused' : 'failed', detail: 'Nothing was sent.', card: null };
      } finally {
        clearTimeout(timer);
      }
      if (!sent) return reply; // Local refusal before callTool.
      if (reply?.isError) return uncertain;
      let result;
      try {
        result = JSON.parse(reply.content.map((part) => part.text || '').join(''));
      } catch {
        return uncertain;
      }
      if (!result || typeof result !== 'object' || Array.isArray(result))
        return uncertain;
      if (stopWrite) {
        const outcome = STOP_OUTCOMES.get(result.outcome);
        if (typeof result.error === 'string' || !outcome || !Number.isSafeInteger(result.revision) || result.revision <= 0 ||
            ['repository_id', 'card_key', 'stage', 'run_id'].some(key => !Object.hasOwn(result, key) || result[key] !== toolArgs[key]))
          return uncertain;
        return { outcome, reason: STOP_REASONS.has(result.reason) ? result.reason : undefined, card: null };
      }
      if (planWrite) {
        if (typeof result.error === 'string' || result.stage !== 'plan' ||
            ['repository_id', 'card_key', 'run_id'].some(key => result[key] !== toolArgs[key])) return uncertain;
        if (result.outcome === 'unconfirmed' && result.card_updated === true)
          return { ...uncertain, detail: `${PLAN_UNCONFIRMED} The card has the new text.` };
        const [outcome, cardUpdated] = Object.hasOwn(REVISE_OUTCOMES, result.outcome) ? REVISE_OUTCOMES[result.outcome] : [];
        if (!outcome || result.card_updated !== cardUpdated) return uncertain;
        return { outcome, card: null, started: null,
          ...(outcome === 'refused' ? { reason: REVISE_REASONS.has(result.reason) ? result.reason : undefined } : {}) };
      }
      if (action === 'delete_card') {
        // an error wins over deleted; only an explicit confirmation for this key is done
        if (typeof result.error === 'string')
          return result.error === 'Internal error' ? uncertain : { outcome: 'failed', detail: safe(result.error), card: null };
        return result.deleted === true && result.card_key === args.card_key
          ? { outcome: 'done', detail: 'Card deleted.', card: null }
          : { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
      }
      if (commentWrite) {
        if (typeof result.error === 'string')
          return result.error === 'Internal error' ? uncertain : { outcome: 'failed', detail: safe(result.error), card: null, started: null };
        return result.outcome === 'posted' && result.card_key === args.card_key && result.issue_ref === args.issue_ref && result.comment_id != null
          ? { outcome: 'done', detail: 'Comment added.', card: null, started: null } : uncertain;
      }
      const started = startedFrom(result, args);
      const classify = () => {
        if (descriptionWrite && typeof result.error === 'string') {
          if (result.reason === 'description_conflict') return { outcome: 'refused', reason: result.reason, detail: DESCRIPTION_CONFLICT, card: null };
          if (result.reason === 'description_not_saved') return { outcome: 'failed', reason: result.reason, detail: 'The issue description could not be saved. Check the card and any linked issue.', card: null };
          return result.error === 'Internal error' ? uncertain : { outcome: 'failed', detail: 'CFactory refused the description write.', card: null };
        }
        if (descriptionWrite && !confirmsDescription(action, args, before, result, creation?.target)) return uncertain;
        if (typeof result.error === 'string')
          return result.error === 'Internal error'
            ? uncertain
            : { outcome: 'failed', detail: safe(result.error), card: null,
              ...(STAGES.has(action) && result.reason === 'stage_stopping' ? { reason: result.reason } : {}) };
        if (STAGES.has(action)) {
          if (!result.stage || typeof result.stage.ok !== 'boolean' || typeof result.stage.dispatched !== 'boolean')
            return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
          const { stage } = result;
          const classified = {
            outcome: !stage.ok ? 'failed' : stage.dispatched ? 'done (started)' : 'already done',
            detail: safe(stage.reason || (stage.dispatched ? 'Work started.' : 'Work did not start.')),
            card: safe(result.card),
          };
          // Fails closed: only a confirmed agent_used (or a run's plan stage, which builds later) counts as used.
          const unused = args.agent && stage.ok && (!stage.dispatched ||
            (!(action === 'run_card' && stage.stage === 'plan') && stage.agent_used !== args.agent) ||
            (Array.isArray(stage.warnings) && stage.warnings.some((w) => typeof w === 'string' && w.startsWith(`agent ${args.agent} `))));
          if (!unused) return classified;
          // CFactory's reply is untrusted: only known agent values reach the detail.
          const name = agentName(args.agent);
          const detail = !stage.dispatched ? `Nothing new was started, so ${name} was not used.`
            : `${stage.stage === 'code' ? 'A build started, but ' : ''}CFactory did not confirm ${name}. Check the board.` +
              (stage.agent_used !== args.agent && agentName(stage.agent_used) ? ` It reports ${stage.agent_used}.` : '');
          return { ...classified, detail, agentUnused: true };
        }
        if (typeof result.card_key !== 'string')
          return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null };
        const startsWork = deriveEffects(action, args, before).startsWork;
        const stage = result.tier === 'hard' ? 'plan' : 'code';
        const dispatched = result.stage_runs?.[stage]?.status === 'dispatched';
        return {
          outcome: startsWork ? (dispatched && result.status !== 'blocked' ? 'done (started)' : 'done, start failed') : 'done',
          detail: descriptionWrite && result.github_sync_error
            ? 'The card description was saved. Issue sync reported an error. Check the linked issue.'
            : startsWork ? (dispatched && result.status !== 'blocked' ? 'Work started.' : 'The card changed, but work did not start.') : 'Card updated.',
          card: safe(result),
        };
      };
      return { ...classify(), started };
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
