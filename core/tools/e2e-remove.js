#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const path = require('node:path');
const { spawn: nodeSpawn } = require('node:child_process');
const { isDeepStrictEqual: equal } = require('node:util');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');
const { hashOf, compare, compareAfter, takeInventory, readInventoryConfig, factoryObservations } = require('../bin/e2e-inventory.js');
const { makeRedactor } = require('../src/redact.js');
const { createCfactorySource, boundedFetch } = require('../src/sources/cfactory.js');

const setKeyPattern = /^(olafkfreund|freundcloud)\/e2e-\d{8}-p1-\d+$/;
const keptProject = '5d78d4b9-35f9-4445-92c1-78f3ff60a494';
const GITHUB_NAME_LIMIT = 100;
const HASH_PATTERN = /^[0-9a-f]{64}$/;
const KEY_PATTERN = /^(acw|cfk)_[A-Za-z0-9]{16,}$/;
const DELETE_TOOLS = new Set(['cfactory_delete_card', 'cfactory_delete_git_repository']);
const CFACTORY_TIMEOUT_MS = 30000;
const GITHUB_TIMEOUT_MS = 60000;
const FIXED = new Set([
  'list-read-failed', 'list-hash-mismatch', 'approve-hash-mismatch', 'invalid-plan', 'unknown-set',
  'nothing-to-remove', 'shared-project', 'protected-target', 'holds-read-failed', 'factories-read-failed', 'scope-read-failed',
  'key-read-failed', 'write-key-read-failed', 'inventory-read-failed', 'inventory-ambiguous',
  'invalid-holds', 'invalid-factories', 'github-read-failed', 'cfactory-delete-failed', 'cfactory-tenant-unverified', 'github-delete-failed',
]);
const USAGE = 'usage: e2e-remove --list <list.json> --approve-hash <sha256> ' +
  '[--only <set-key>] [--phase cfactory|github|all] ' +
  '[--holds <holds.json>] [--factories <factories.json>] [--write-key-file <file>] [--apply]';
const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = (code) => { throw new Error(code); };

// Inventory hashes the redacted record. Only unchanged, lossless identifiers can select a live resource.
const identifierRedactor = makeRedactor([]);
function requireRawIdentifier(value, type = 'string') {
  if (type === 'number') {
    if (!Number.isSafeInteger(value) || value <= 0) fail('invalid-plan');
    return;
  }
  if (typeof value !== 'string' || !value || value !== value.trim() ||
      value.includes('[redacted]') || identifierRedactor.logSafe(value) !== value) fail('invalid-plan');
}

function buildRemovalPlan(approved, { only = null, phase = 'all' } = {}) {
  if (!object(approved) || approved.version !== 1 || !Array.isArray(approved.sets) || !Array.isArray(approved.kept?.projects) ||
      !Number.isInteger(approved.default_repository_id) ||
      !approved.sets.every(s => object(s) && typeof s.key === 'string' && ['remove', 'archive', 'held', 'tombstone-orphan'].includes(s.state)) ||
      !Array.isArray(approved.scopes?.cluster) || !Array.isArray(approved.scopes?.p620)) fail('invalid-plan');
  if (hashOf(approved) !== approved.hash) fail('list-hash-mismatch');
  if (!['all', 'cfactory', 'github'].includes(phase)) fail('invalid-plan');
  const targets = approved.sets.filter(s => ['remove', 'archive'].includes(s.state) && (only === null || only === s.key));
  if (only !== null && (typeof only !== 'string' || !setKeyPattern.test(only) || targets.length !== 1)) fail('unknown-set');
  if (!targets.length) fail('nothing-to-remove');
  if (only && targets[0].project && approved.sets.some(s => s.key !== only &&
      ['remove', 'archive'].includes(s.state) && s.project?.id === targets[0].project.id)) fail('shared-project');
  targets.sort((a, b) => order(a.key, b.key));
  const targetKeys = targets.map(s => s.key);
  if (new Set(approved.sets.map(s => s.key)).size !== approved.sets.length) fail('invalid-plan');
  const protectedProjects = new Set([keptProject, ...approved.scopes.cluster, ...approved.scopes.p620]);
  const protectedEntries = new Set([1, 2, approved.default_repository_id]);
  const cards = [], entries = [], repos = [], manual = [];
  for (const { key: setKey, github, entry, project, aifactory_project_id: carriedProject, cards: rows, reasons, state, actions } of targets) {
    if (!Array.isArray(rows) || !rows.every(c => object(c) && typeof c.card_key === 'string') ||
        !Array.isArray(reasons) || (github !== null && typeof github?.full_name !== 'string') ||
        (entry !== null && typeof entry?.project !== 'string')) fail('invalid-plan');
    requireRawIdentifier(setKey);
    for (const row of rows) requireRawIdentifier(row.card_key);
    if (entry) {
      requireRawIdentifier(entry.id, 'number');
      requireRawIdentifier(entry.project);
      if (entry.aifactory_project_id != null) requireRawIdentifier(entry.aifactory_project_id);
    }
    if (project != null) requireRawIdentifier(project.id);
    if (carriedProject != null) requireRawIdentifier(carriedProject);
    if (github) {
      requireRawIdentifier(github.full_name);
      requireRawIdentifier(github.node_id);
    }
    if (!setKeyPattern.test(setKey) || reasons.length || (github && !setKeyPattern.test(github.full_name.toLowerCase())) ||
        (entry && (protectedEntries.has(entry.id) || entry.is_default || protectedProjects.has(entry.aifactory_project_id))) ||
        (project && (protectedProjects.has(project.id) || project.repository_ids?.some(id => protectedEntries.has(id)))) ||
        rows.some(c => /^FCT-/i.test(c.card_key) || (c.repository_id != null && protectedEntries.has(c.repository_id)))) fail('protected-target');
    if ((github && github.full_name.toLowerCase() !== setKey) ||
        (entry && entry.project.toLowerCase() !== setKey) ||
        (!github && state === 'archive')) fail('invalid-plan');

    if (entry ? project?.id !== (entry.aifactory_project_id ?? `repo:${entry.id}`) : project != null) fail('invalid-plan');
    const release = approved.holds?.releases?.find(line => line.kind === 'unpaired' && line.node_id &&
      line.github?.toLowerCase() === setKey);
    if (carriedProject !== release?.aifactory_project_id || (release && (entry || release.node_id !== github?.node_id))) fail('invalid-plan');

    const expected = [];
    for (const cardKey of rows.map(c => c.card_key).sort(order)) {
      expected.push(`delete card ${cardKey}`);
      cards.push({ kind: 'cfactory_delete_card', setKey, cardKey });
    }
    if (entry) {
      expected.push(`delete entry ${entry.id}`);
      entries.push({ kind: 'cfactory_delete_git_repository', setKey, repositoryId: entry.id });
    }
    const manualProject = entry?.aifactory_project_id ?? carriedProject;
    if (manualProject != null) {
      if (protectedProjects.has(manualProject) || approved.kept.projects.some(p => p.id === manualProject)) fail('protected-target');
      expected.push(`unregister aifactory project ${manualProject}`);
      manual.push({ kind: 'manual_aifactory_unregister', setKey, projectId: manualProject });
    }
    if (github) {
      if (state === 'remove') {
        const name = github.full_name.split('/')[1];
        if (github.archived || github.forks_count !== 0 || name.length > GITHUB_NAME_LIMIT) fail('invalid-plan');
        requireRawIdentifier(tombstoneBase(name));
      }
      const verb = state === 'archive' ? 'archive' : 'delete';
      expected.push(`${verb} repository ${github.full_name}`);
      repos.push({ kind: `github_${verb}_repo`, setKey, fullName: github.full_name, nodeId: github.node_id });
    }
    if (!equal(actions, expected)) fail('invalid-plan');
  }
  const steps = [...(phase === 'github' ? [] : [...cards, ...entries]), ...(phase === 'cfactory' ? [] : repos)];
  return { targetKeys, steps, manual };
}

// The fresh inventory reclassifies GitHub-only sets once their CFactory entry disappears.
// Compare those sets by surviving resources, and every other set by its complete record.
function comparePartial(approved, fresh, options, intermediate) {
  const { targetKeys } = buildRemovalPlan(approved, options);
  const remaining = new Map(fresh.sets.map(s => [s.key, s]));
  const entries = new Set([...fresh.kept.entries, ...fresh.sets.map(s => s.entry).filter(Boolean)].map(e => e.id));
  const projects = new Set([...fresh.kept.projects, ...fresh.sets.map(s => s.project).filter(Boolean)].map(p => p.id));
  const cards = new Set([...fresh.kept.cards, ...fresh.sets.flatMap(s => s.cards.map(c => c.card_key))]);
  const changes = [];
  for (const field of ['kept', 'default_repository_id', 'scopes', 'holds', 'version']) {
    if (!equal(approved[field], fresh[field])) changes.push(`changed ${field}`);
  }
  for (const set of approved.sets) {
    const now = remaining.get(set.key);
    remaining.delete(set.key);
    if (!targetKeys.includes(set.key)) {
      if (!equal(set, now)) changes.push(`changed ${set.key}`);
      continue;
    }
    if (now?.state === 'tombstone-orphan') changes.push(`changed ${set.key} tombstone-orphan`);
    if (set.entry && entries.has(set.entry.id)) changes.push(`changed ${set.key} entry remains`);
    if (set.project && projects.has(set.project.id)) changes.push(`changed ${set.key} project remains`);
    for (const card of set.cards) {
      if (cards.has(card.card_key)) changes.push(`changed ${set.key} card ${card.card_key} remains`);
    }

    if (intermediate) {
      const projectId = set.project?.id ?? set.aifactory_project_id;
      const observations = options.factories === undefined ? now?.factories ?? {} :
        factoryObservations(options.factories[projectId]);
      const factoryDrift = options.phase === 'github' && projectId != null && !equal(set.factories, observations);
      const running = projectId != null && Object.values(observations).some(row => row.running);
      const carriedDrift = Object.hasOwn(set, 'aifactory_project_id') &&
        (!equal(set.factories, now?.factories) || set.state !== now?.state || !equal(set.reasons, now?.reasons));
      if (running || factoryDrift || carriedDrift) changes.push(`changed ${set.key} factory eligibility`);
    }
    if (intermediate && set.github) {
      if (!equal(set.github, now?.github)) changes.push(`changed ${set.key} github`);
    } else if (!intermediate && set.state === 'archive') {
      if (now?.github?.archived !== true || now.github.full_name !== set.github.full_name || now.github.node_id !== set.github.node_id)
        changes.push(`changed ${set.key} archive incomplete`);
    } else if (now) changes.push(`changed ${set.key} repository remains`);
    if (now && (now.entry || now.project || now.cards.length)) changes.push(`changed ${set.key} CFactory resources`);
  }
  for (const key of remaining.keys()) changes.push(`new set ${key}`);
  return changes;
}

function compareBeforePhase(approved, fresh, { only = null, phase = 'all', factories } = {}) {
  return phase === 'github' ? comparePartial(approved, fresh, { only, phase, factories }, true) : compare(approved, fresh);
}

function compareAfterPhase(approved, fresh, { only = null, phase = 'all' } = {}) {
  if (only === null && phase !== 'cfactory') return compareAfter(approved, fresh);
  return comparePartial(approved, fresh, { only, phase }, phase === 'cfactory');
}

function readJson(file, code) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { fail(code); }
}

function readKeyFile(file, code) {
  try {
    if (typeof file !== 'string' || !path.isAbsolute(file)) throw new Error('path');
    const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
    let key;
    let stat;
    try {
      stat = fs.fstatSync(fd);
      if (!stat.isFile() || (stat.mode & 0o077) !== 0) throw new Error('mode');
      key = fs.readFileSync(fd, 'utf8').trim();
    } finally { fs.closeSync(fd); }
    if (!KEY_PATTERN.test(key)) throw new Error('format');
    return { key, stat, real: fs.realpathSync(file) };
  } catch { fail(code); }
}

function readWriteKey(candidate, readInfo) {
  const writeInfo = readKeyFile(candidate, 'write-key-read-failed');
  if (writeInfo.real === readInfo.readReal || (writeInfo.stat.dev === readInfo.readStat.dev && writeInfo.stat.ino === readInfo.readStat.ino)) {
    fail('write-key-read-failed');
  }
  return writeInfo.key;
}

function withTimeout(promise, ms, code) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(code)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function defaultWriteClientFactory({ mcpUrl, key, timeoutMs = CFACTORY_TIMEOUT_MS }) {
  const client = new Client({ name: 'rfactory-e2e-remove', version: '0' });
  const transport = new StreamableHTTPClientTransport(new URL(mcpUrl), {
    fetch: boundedFetch,
    requestInit: { redirect: 'error', headers: { Authorization: `Bearer ${key}` } },
  });
  try {
    await withTimeout(client.connect(transport), timeoutMs, 'cfactory-delete-failed');
    return client;
  } catch (error) {
    try { await client.close(); } catch {}
    throw error;
  }
}

async function openRemovalClient(factory, options) {
  let timedOut = false;
  try {
    const pending = Promise.resolve().then(() => factory(options));
    pending.then(async client => {
      if (timedOut) try { await client?.close?.(); } catch {}
    }, () => {});
    return await withTimeout(pending, options.timeoutMs, 'cfactory-delete-failed');
  } catch {
    timedOut = true;
    fail('cfactory-delete-failed');
  }
}

// CFactory's read-only card list returns the caller's tenant_id on every card.
async function readTenant(client, timeoutMs) {
  try {
    const reply = await withTimeout(client.callTool({ name: 'cfactory_list_cards', arguments: {} }),
      timeoutMs, 'cfactory-tenant-unverified');
    if (reply?.isError || reply?.content?.length !== 1 || reply.content[0].type !== 'text') fail('cfactory-tenant-unverified');
    const { cards, error } = JSON.parse(reply.content[0].text);
    const id = cards?.[0]?.tenant_id;
    if (error || !Array.isArray(cards) || typeof id !== 'string' || !id.trim() ||
        !cards.every(c => c?.tenant_id === id)) fail('cfactory-tenant-unverified');
    return id;
  } catch { fail('cfactory-tenant-unverified'); }
}

async function invokeDelete(client, name, args, timeoutMs) {
  if (!DELETE_TOOLS.has(name)) fail('internal');
  if (name === 'cfactory_delete_card' && (typeof args.card_key !== 'string' || !args.card_key || /^FCT-/i.test(args.card_key))) fail('internal');
  if (name === 'cfactory_delete_git_repository' && (!Number.isSafeInteger(args.repository_id) || args.repository_id <= 2)) fail('internal');
  let reply;
  try {
    reply = await withTimeout(
      Promise.resolve().then(() => client.callTool({ name, arguments: args })),
      timeoutMs,
      'cfactory-delete-failed',
    );
  } catch { fail('cfactory-delete-failed'); }
  if (!reply || reply.isError || !Array.isArray(reply.content)) fail('cfactory-delete-failed');
  const text = reply.content.map((part) => (typeof part?.text === 'string' ? part.text : '')).join('');
  let parsed;
  try { parsed = JSON.parse(text); } catch { fail('cfactory-delete-failed'); }
  if (!object(parsed) || parsed.error) fail('cfactory-delete-failed');
}

// fixed gh argument lists with no shell; stderr is dropped so raw errors or tokens cannot leak
function runGh(spawn, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const bad = () => reject(new Error('github-delete-failed'));
    let child;
    try { child = spawn('gh', args, { stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return bad(); }
    let text = '';
    let done = false;
    const end = (fn) => { if (!done) { done = true; clearTimeout(timer); fn(); } };
    const timer = setTimeout(() => end(() => { try { child.kill(); } catch {} bad(); }), timeoutMs);
    if (child.stdout) {
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk) => { text += chunk; });
    }
    child.on('error', () => end(bad));
    child.on('close', (code) => end(() => {
      if (code !== 0) return bad();
      resolve(text);
    }));
  });
}

async function verifyGithubLogin(spawn, timeoutMs) {
  const text = await runGh(spawn, ['api', '--method', 'GET', '/user'], timeoutMs);
  let user;
  try { user = JSON.parse(text); } catch { fail('github-delete-failed'); }
  if (!object(user) || user.login !== 'olafkfreund') fail('github-delete-failed');
}

async function ghJson(spawn, args, timeoutMs) {
  const text = await runGh(spawn, args, timeoutMs);
  try { return JSON.parse(text); } catch { fail('github-delete-failed'); }
}

async function verifyGithubRepo(spawn, fullName, nodeId, timeoutMs) {
  const repo = await ghJson(spawn, ['api', '--method', 'GET', `/repos/${fullName}`], timeoutMs);
  if (repo?.node_id !== nodeId || repo.full_name !== fullName) fail('github-delete-failed');
  return repo;
}

const TOMBSTONE_MARKER = '-rfx-del-';
const TOMBSTONE_RANDOM_BYTES = 16;
function tombstoneBase(name) {
  return name.slice(0, GITHUB_NAME_LIMIT - TOMBSTONE_MARKER.length - 2 * TOMBSTONE_RANDOM_BYTES);
}

async function applyGithubStep(spawn, step, timeoutMs) {
  const { fullName, nodeId } = step;
  if (!setKeyPattern.test(fullName.toLowerCase())) fail('internal');
  const current = await verifyGithubRepo(spawn, fullName, nodeId, timeoutMs);
  if (current.archived === true) {
    if (step.kind === 'github_archive_repo') return;
    fail('github-delete-failed');
  }
  if (step.kind === 'github_archive_repo') {
    const query = 'mutation($id:ID!){archiveRepository(input:{repositoryId:$id}){repository{id nameWithOwner isArchived}}}';
    const result = await ghJson(spawn, ['api', 'graphql', '-f', 'query=' + query, '-f', 'id=' + nodeId], timeoutMs);
    const repo = result?.data?.archiveRepository?.repository;
    if (result?.errors || repo?.id !== nodeId || repo.nameWithOwner !== fullName || repo.isArchived !== true) fail('github-delete-failed');
    return;
  }
  const [owner, name] = fullName.split('/');
  const tombstone = tombstoneBase(name) + TOMBSTONE_MARKER + randomBytes(TOMBSTONE_RANDOM_BYTES).toString('hex');
  const target = owner + '/' + tombstone;
  const query = 'mutation($id:ID!,$name:String!){updateRepository(input:{repositoryId:$id,name:$name}){repository{id nameWithOwner}}}';
  const result = await ghJson(spawn, ['api', 'graphql', '-f', 'query=' + query, '-f', 'id=' + nodeId, '-f', 'name=' + tombstone], timeoutMs);
  const repo = result?.data?.updateRepository?.repository;
  if (result?.errors || repo?.id !== nodeId || repo.nameWithOwner !== target) fail('github-delete-failed');
  const forks = await ghJson(spawn, ['api', '--method', 'GET', `/repos/${target}/forks?per_page=1`], timeoutMs);
  if (!Array.isArray(forks) || forks.length) fail('github-delete-failed');
  const renamed = await verifyGithubRepo(spawn, target, nodeId, timeoutMs);
  if (renamed.archived !== false || renamed.forks_count !== 0) fail('github-delete-failed');
  await runGh(spawn, ['repo', 'delete', target, '--yes'], timeoutMs);
}

function describeStep(step) {
  if (step.kind === 'cfactory_delete_card') return `delete card ${step.cardKey}`;
  if (step.kind === 'cfactory_delete_git_repository') return `delete entry ${step.repositoryId}`;
  if (step.kind === 'github_delete_repo') return `delete repository ${step.fullName}`;
  if (step.kind === 'github_archive_repo') return `archive repository ${step.fullName}`;
  fail('internal');
}

function parseArgs(argv) {
  const flags = {
    '--list': 1, '--approve-hash': 1, '--only': 1, '--phase': 1,
    '--holds': 1, '--factories': 1, '--write-key-file': 1, '--apply': 0,
  };
  const got = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i];
    if (!Object.hasOwn(flags, name) || Object.hasOwn(got, name)) return null;
    if (flags[name]) {
      if (typeof argv[i + 1] !== 'string' || !argv[i + 1] || argv[i + 1].startsWith('--')) return null;
      got[name] = argv[++i];
    } else got[name] = true;
  }
  if (!got['--list'] || !got['--approve-hash'] || (got['--apply'] && !got['--holds'])) return null;
  if (got['--phase'] && !['all', 'cfactory', 'github'].includes(got['--phase'])) return null;
  return got;
}

async function main(argv, env, write, {
  spawn = nodeSpawn,
  sourceFactory = createCfactorySource,
  writeClientFactory = defaultWriteClientFactory,
  cfactoryTimeoutMs = CFACTORY_TIMEOUT_MS,
  githubTimeoutMs = GITHUB_TIMEOUT_MS,
} = {}) {
  let redactor = makeRedactor([]);
  const out = (line) => write(redactor.logSafe(String(line)));
  const args = parseArgs(argv);
  if (!args) { out(USAGE); return 2; }

  const phase = args['--phase'] ?? 'all';
  const only = args['--only'] ?? null;
  let executing = false;
  let applied = 0;
  let totalSteps = 0;
  let writeClient;

  try {
    const approved = readJson(args['--list'], 'list-read-failed');
    if (!object(approved) || approved.version !== 1) fail('invalid-plan');
    if (typeof approved.hash !== 'string' || hashOf(approved) !== approved.hash) fail('list-hash-mismatch');
    if (!HASH_PATTERN.test(args['--approve-hash']) || args['--approve-hash'] !== approved.hash) fail('approve-hash-mismatch');
    const plan = buildRemovalPlan(approved, { only, phase });
    totalSteps = plan.steps.length;

    // default mode is strictly offline: never touch scope, keys, holds, factories, CFactory, or gh
    if (!args['--apply']) {
      for (const step of plan.steps) out(`[dry-run] ${describeStep(step)}`);
      for (const item of plan.manual) out(`[manual] unregister aifactory project ${item.projectId}`);
      return 0;
    }

    const readHolds = () => readJson(args['--holds'], 'holds-read-failed');
    const readFactories = () => args['--factories'] ? readJson(args['--factories'], 'factories-read-failed') : {};
    const config = readInventoryConfig(env);
    const inputs = { env, spawn, sourceFactory, expectedSource: config.scopes.scope.source };
    redactor = makeRedactor([config.key]);
    async function preCheck(checkPhase, initialConfig) {
      const factories = readFactories();
      const fresh = await takeInventory({ ...inputs, config: initialConfig, holds: readHolds(), factories,
        approved: checkPhase === 'github' ? approved : null });
      return compareBeforePhase(approved, fresh, { only, phase: checkPhase, factories });
    }

    const preDiff = await preCheck(phase, config);
    if (preDiff.length) {
      for (const line of preDiff) out(line);
      return 1;
    }

    const hasCfactory = plan.steps.some((s) => s.kind === 'cfactory_delete_card' || s.kind === 'cfactory_delete_git_repository');
    let writeKey = null;
    if (hasCfactory) {
      writeKey = readWriteKey(args['--write-key-file'] ?? config.scopes.scope.source.write_key_file, config);
      redactor = makeRedactor([config.key, writeKey]);
    }

    executing = true;
    try {
      if (hasCfactory) {
        const options = { mcpUrl: config.mcpUrl, redactor, timeoutMs: cfactoryTimeoutMs };
        const reader = await openRemovalClient(writeClientFactory, { ...options, key: config.key });
        let tenant;
        try { tenant = await readTenant(reader, cfactoryTimeoutMs); }
        finally { try { await reader.close(); } catch {} }
        writeClient = await openRemovalClient(writeClientFactory, { ...options, key: writeKey });
        if (await readTenant(writeClient, cfactoryTimeoutMs) !== tenant) fail('cfactory-tenant-unverified');
      }

      let githubVerified = false;
      for (const step of plan.steps) {
        if (step.kind === 'cfactory_delete_card') {
          await invokeDelete(writeClient, 'cfactory_delete_card', { card_key: step.cardKey }, cfactoryTimeoutMs);
        } else if (step.kind === 'cfactory_delete_git_repository') {
          await invokeDelete(writeClient, 'cfactory_delete_git_repository', { repository_id: step.repositoryId }, cfactoryTimeoutMs);
        } else if (step.kind === 'github_delete_repo' || step.kind === 'github_archive_repo') {
          if (!githubVerified) {
            if (phase === 'all') {
              const diff = await preCheck('github');
              if (diff.length) {
                for (const line of diff) out(line);
                out(`[stopped] after ${applied}/${totalSteps} actions`);
                return 1;
              }
            }
            await verifyGithubLogin(spawn, githubTimeoutMs);
            githubVerified = true;
          }
          await applyGithubStep(spawn, step, githubTimeoutMs);
        } else {
          fail('internal');
        }
        applied++;
        out(`[applied] ${describeStep(step)}`);
      }
      executing = false;
    } finally {
      try { await writeClient?.close?.(); } catch {}
    }

    for (const item of plan.manual) out(`[manual] unregister aifactory project ${item.projectId}`);

    const after = await takeInventory({ ...inputs, approved, holds: readHolds(), factories: readFactories() });
    const postDiff = compareAfterPhase(approved, after, { only, phase });
    if (postDiff.length) {
      for (const line of postDiff) out(line);
      return 1;
    }
    out('[after-check] ok');
    return 0;
  } catch (error) {
    if (executing) out(`[stopped] after ${applied}/${totalSteps} actions`);
    out(`error: ${FIXED.has(error?.message) ? error.message : 'internal'}`);
    return 4;
  }
}

if (require.main === module) {
  main(process.argv.slice(2), process.env, (line) => process.stdout.write(`${line}\n`)).then((code) => {
    process.exitCode = code;
  });
}

module.exports = { main, buildRemovalPlan, compareBeforePhase, compareAfterPhase };
