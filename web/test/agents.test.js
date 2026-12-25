'use strict';
// #27 plan step 7: the wiring of the agents' listener beside the page.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
// the SDK is core's dependency, not web's
const sdk = (file) => require(require.resolve(`@modelcontextprotocol/sdk/${file}`, { paths: [require.resolve('@rfactory/core/package.json')] }));
const { Client } = sdk('client/index.js');
const { StreamableHTTPClientTransport } = sdk('client/streamableHttp.js');
const { makeRedactor } = require('@rfactory/core/src/redact.js');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { createApp, composeAgents, composeWrites, refuseKeyEnv } = require('../server.js');

const KEY = 'rfk_' + 'a'.repeat(32); // built at run time, never a literal key
const APPROVER = 'approver@example.com';
const ALPHA = '11111111-1111-1111-1111-111111111111';
const BETA = '22222222-2222-2222-2222-222222222222';
const scope = { projects: { allow: [{ id: ALPHA }, { id: BETA }] }, source: { repository_id: 2, mcp_url: 'http://127.0.0.1:1/mcp' }, agents: [{ name: 'a' }] };
const agents = [{ name: 'a', scope: 'read', projects: [ALPHA], key: KEY }];
const roles = loadRoles({ RFACTORY_ALLOWED_EMAILS: APPROVER, RFACTORY_APPROVERS: APPROVER });
const redactor = makeRedactor([KEY]);
const cards = { cards: [{ card_key: 'AF-1', title: 'a', status: 'done', updated_at: 'N' }], conflicting: 0, freshness: { state: 'current', last_polled_at: 'P' }, fetched_at: 'F' };

// a fake CFactory source: one project; `hold` gates each standup read, `fail` makes every read throw
function world({ hold = null, fail = false, onClose = () => {}, onRead = () => {} } = {}) {
  const gate = () => (hold ? hold() : Promise.resolve());
  const check = () => { if (fail) throw new Error('boom'); };
  return {
    async start() {}, close: async () => onClose(),
    listProjects: async () => { onRead('listProjects'); check(); return [{ id: ALPHA, name: 'Alpha', slug: 'alpha', repository_ids: [2] }]; },
    listRepositories: async () => { onRead('listRepositories'); return [{ id: 2, project: 'o/a' }]; },
    forRepositories() {
      onRead('forRepositories');
      return { standupData: async () => { onRead('standupData'); await gate(); return cards; } };
    },
  };
}

const compose = (over = {}) => composeAgents({ scope, agents, key: 'k', redactor, call: null, slot: { starting: false }, actions: null, shares: null,
  investigations: null, record: null, commit: 'abc', port: 0, createSource: () => world(), ...over });

async function agentClient(t, url, headers = {}) {
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { Authorization: `Bearer ${KEY}`, ...headers } } }));
  t.after(() => client.close());
  return client;
}
const answer = async (pending) => { const r = await pending; return r.isError ? { error: r.content[0].text } : JSON.parse(r.content[0].text); };
const tool = (client, name, args = {}) => client.callTool({ name, arguments: args });
const until = async (done) => { while (!done()) await new Promise((r) => setTimeout(r, 5)); };
const gateOf = () => { const g = {}; g.promise = new Promise((r) => { g.open = r; }); return g; };

async function page(t, opts) {
  const server = createApp({ source: world(), redactor, roles, scope, ...opts });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  return { port: server.address().port, base: `http://127.0.0.1:${server.address().port}` };
}

test('without agents composeAgents returns null and opens nothing', async () => {
  const createSource = () => { throw new Error('opened'); };
  assert.equal(await compose({ agents: [], createSource }), null);
  assert.equal(await compose({ agents: undefined, createSource }), null);
});

test('refuseKeyEnv refuses agent key variables, not the switch', () => {
  assert.throws(() => refuseKeyEnv({ RFACTORY_AGENT_KEY: 'x' }), /key-in-environment/);
  assert.throws(() => refuseKeyEnv({ RFACTORY_AGENTS_CLAUDE_KEY: 'x' }), /key-in-environment/);
  refuseKeyEnv({ RFACTORY_AGENTS: 'on' });
});

test('with agents on and writes, shares and lookups off the record exists', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-agents-'));
  try {
    const made = await composeWrites({ scope: { name: 'F', writes_enabled: false, shares_enabled: false, lookups_enabled: false, agents: [{ name: 'a' }], source: {} },
      source: {}, brain: {}, redactor, roles, dir });
    assert.ok(made.record);
    assert.deepEqual([made.actions, made.shares, made.investigations], [null, null, null]);
    assert.equal((await composeWrites({ scope: { name: 'F', source: {} }, source: {}, brain: {}, redactor, roles, dir })).record, undefined);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('an agent key without an email is 401 on every page route and on a live-view upgrade', async (t) => {
  const live = { isMember: async () => true, openVnc: async () => { throw new Error('opened'); } };
  const { base, port } = await page(t, { call: {}, actions: {}, shares: {}, investigations: {}, live });
  const routes = ['GET /', 'GET /api/config', 'GET /api/projects', 'GET /api/review', 'GET /api/review/X-1', 'POST /api/standup', 'GET /api/actions',
    'POST /api/actions/x/approve', 'POST /api/actions/x/reject', 'GET /api/shares', 'POST /api/shares/x/approve', 'POST /api/shares/stop',
    'GET /api/investigations', 'POST /api/investigations/x/approve', 'POST /api/investigations/stop', 'GET /api/call/status', 'POST /api/call',
    'DELETE /api/call', 'GET /api/call/events', 'GET /api/profiles', 'GET /api/desktop/x'];
  for (const route of routes) {
    const [method, url] = route.split(' ');
    const r = await fetch(base + url, { method, headers: { Authorization: `Bearer ${KEY}` } });
    assert.equal(r.status, 401, route);
  }
  const reply = await new Promise((resolve) => {
    const socket = net.connect(port, '127.0.0.1', () => socket.write(`GET /desktop/live/x HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: abc\r\nSec-WebSocket-Version: 13\r\nAuthorization: Bearer ${KEY}\r\n\r\n`));
    let text = '';
    socket.on('data', (d) => { text += d; });
    socket.on('close', () => resolve(text));
  });
  assert.match(reply, /^HTTP\/1\.1 401/);
});

test('an approver email beside a valid key gives the agent no role', async (t) => {
  const made = await compose();
  t.after(() => made.close());
  const client = await agentClient(t, made.url, { 'X-Forwarded-Email': APPROVER });
  assert.ok(!JSON.stringify(await answer(tool(client, 'whoami'))).includes('approver'));
  assert.equal((await answer(tool(client, 'approvals', { project: ALPHA }))).can_approve, false);
});

test('one slot: status says busy while a page call starts', async (t) => {
  const slot = { starting: false };
  const started = gateOf();
  const call = { running: false, project: null, generation: 0, config: {}, start: async () => { await started.promise; } };
  const { base } = await page(t, { call, slot });
  const made = await compose({ slot, call });
  t.after(() => made.close());
  const client = await agentClient(t, made.url);
  const post = fetch(`${base}/api/call`, { method: 'POST', headers: { 'X-Forwarded-Email': APPROVER },
    body: JSON.stringify({ link: 'https://meet.google.com/abc-defg-hij', project_id: ALPHA }) });
  await until(() => slot.starting);
  assert.equal((await answer(tool(client, 'status'))).state, 'busy');
  started.open();
  assert.equal((await post).status, 202);
  assert.equal((await answer(tool(client, 'status'))).state, 'idle');
});

test('the page standup answers while two agent standups are held', async (t) => {
  const held = gateOf();
  let waiting = 0;
  const made = await compose({ createSource: () => world({ hold: () => { waiting += 1; return held.promise; } }) });
  t.after(() => made.close());
  const { base } = await page(t, {});
  const client = await agentClient(t, made.url);
  const two = [tool(client, 'standup', { project: ALPHA }), tool(client, 'standup', { project: ALPHA })];
  await until(() => waiting === 2);
  const r = await fetch(`${base}/api/standup?project=${ALPHA}`, { method: 'POST', headers: { 'X-Forwarded-Email': APPROVER } });
  assert.equal(r.status, 200);
  held.open();
  for (const reply of two) assert.equal((await answer(reply)).counts.done, 1);
});

test('a failing agent source does not close the page source', async (t) => {
  let pageClosed = 0, agentClosed = 0;
  const pageSource = world({ onClose: () => { pageClosed += 1; } });
  await page(t, { source: pageSource });
  const made = await compose({ createSource: () => world({ fail: true, onClose: () => { agentClosed += 1; } }) });
  const client = await agentClient(t, made.url);
  assert.deepEqual(await answer(tool(client, 'projects')), { error: 'source-error' });
  assert.equal(pageClosed, 0);
  await made.close();
  assert.equal(agentClosed, 1);
  assert.equal(pageClosed, 0);
});

test('grant discovery and reads use the live call without source reads or caller selectors', async (t) => {
  const reads = [];
  const argsSeen = [];
  const grant = { scope: 'tests', expires_at: 1797076800000 };
  const call = { running: true, project: { id: ALPHA }, grantStatus(...args) {
    argsSeen.push(args);
    return { grant: { ...grant, granted_by: APPROVER, grant_id: 'private-id' }, scheduled: true };
  } };
  const made = await compose({ call, createSource: () => world({ onRead: name => reads.push(name) }) });
  t.after(() => made.close());
  reads.length = 0;
  const client = await agentClient(t, made.url);
  const listed = (await client.listTools()).tools.find(item => item.name === 'grant_status');
  assert.deepEqual(listed.inputSchema, { type: 'object', properties: {}, additionalProperties: false });
  for (const args of [{ project: ALPHA }, { grant_id: 'private-id' }, { email: APPROVER }]) {
    assert.deepEqual(await answer(tool(client, 'grant_status', args)), { error: 'bad-request' });
    assert.deepEqual(argsSeen, []);
  }
  const expected = { content: [{ type: 'text', text: JSON.stringify({ grant }) }] };
  assert.deepEqual(await tool(client, 'grant_status'), expected);
  const forwarded = await agentClient(t, made.url, { 'X-Forwarded-Email': APPROVER });
  assert.deepEqual(await tool(forwarded, 'grant_status'), expected);
  assert.deepEqual(argsSeen, [[], []]);
  assert.deepEqual(reads, []);
});

test('with calls disabled grant status is absent and direct invocation is refused', async (t) => {
  const made = await compose();
  t.after(() => made.close());
  const client = await agentClient(t, made.url);
  assert.ok(!(await client.listTools()).tools.some(item => item.name === 'grant_status'));
  assert.deepEqual(await answer(tool(client, 'grant_status')), { error: 'bad-request' });
});

test('grant reader failure audits only the authorized project and fixed error', async (t) => {
  const markers = ['synthetic-grant-id', 'ABC234', 'private@example.test'];
  const made = await compose({ call: { running: true, project: { id: ALPHA }, grantStatus() { throw new Error(markers.join(' ')); } } });
  t.after(() => made.close());
  const client = await agentClient(t, made.url);
  const logs = [];
  t.mock.method(console, 'error', (...args) => logs.push(args.join(' ')));
  const reply = await tool(client, 'grant_status');
  assert.deepEqual(reply, { isError: true, content: [{ type: 'text', text: 'source-error' }] });
  assert.deepEqual(logs, [`rfactory-agents: a grant_status ${ALPHA} source-error`]);
  for (const marker of markers) assert.ok(!JSON.stringify([reply, logs]).includes(marker));
});

const create = { action: 'create_card', args: { title: 'Review this change' } };
const writeAgents = ['writer', 'another'].map((name, i) => ({
  name, scope: 'write', projects: [ALPHA], key: 'rfk_' + String(i).repeat(32),
}));

async function proposals(t, { grants, writer, onAppend, view, stageStop, allowedProjects = [ALPHA, BETA], repositories = [{ id: 2, path: 'o/a' }], buildAgents } = {}) {
  const rows = [], writes = [], events = [], reads = [];
  const call = { running: true, project: { id: ALPHA }, generation: 1, grantStatus: () => ({ grant: null }) };
  const ctx = { sessionId: 'session', linkHash: 'hash', projectId: ALPHA, inCall: true, isLive: () => call.running };
  const binding = { projectId: ALPHA, repositories };
  view ??= { snapshot: async () => ({ items: [{ id: 'AF-1' }] }),
    getCard: async () => ({ inRepository: true, repositoryId: 2, card: cards.cards[0] }) };
  const actions = require('../actions.js').createActionManager({ enabled: true, redactor, roles, grants,
    scope: { ...scope, writes_enabled: true, elevated_builds_enabled: !!grants, stage_stop_enabled: stageStop,
      projects: { allow: [{ id: ALPHA, ...(buildAgents && { build_agents: buildAgents }) }] } }, rebind: async () => binding,
    brain: { propose: async () => create },
    writer: writer || { apply: async (...args) => { writes.push(args); return { outcome: 'done' }; } },
    record: { unfinished: () => [], append: async row => { await onAppend?.(row); rows.push(row); } } });
  await actions.recover();
  await actions.startCall(1, { binding, grantCtx: ctx, view });
  actions.subscribe(event => events.push(event));
  const slot = { starting: false };
  const made = await compose({ actions, call, slot, scope: { ...scope, projects: { allow: allowedProjects.map(id => ({ id })) } },
    agents: [...agents, ...writeAgents],
    createSource: () => ({ ...world(), forRepositories(ids) { reads.push(ids); return view; } }) });
  t.after(() => made.close());
  const connect = key => agentClient(t, made.url, { Authorization: 'Bearer ' + key, 'X-Forwarded-Email': APPROVER });
  const client = await connect(writeAgents[0].key);
  const pageSource = world();
  pageSource.listProjects = async () => [ALPHA, BETA].map(id => ({ id, repository_ids: [2] }));
  const { base } = await page(t, { actions, call, source: pageSource, roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: APPROVER + ',reader@example.com', RFACTORY_APPROVERS: APPROVER }) });
  const queue = async () => (await (await fetch(base + '/api/actions?project=' + ALPHA, { headers: { 'X-Forwarded-Email': APPROVER } })).json()).pending;
  const approve = (item, project = ALPHA, headers = { 'X-Forwarded-Email': APPROVER }) =>
    fetch(base + '/api/actions/' + item.id + '/approve?project=' + project, { method: 'POST',
      headers: { Origin: base, 'X-RFactory-Action': '1', ...headers }, body: JSON.stringify({ hash: item.hash }) });
  const propose = (proposal = create, c = client) => answer(tool(c, 'propose_action', proposal));
  return { propose, client, connect, rows, writes, events, reads, approve, queue, actions, ctx, slot, call };
}

const stopRun = { status: 'dispatched', service: 'tfactory', run_id: '12345678-abcd-4abc-8abc-123456789abc',
  revision: 2, repository_id: 2 };
const stopProposal = { action: 'stop_stage', args: { card_key: 'AF-1', stage: 'test' } };
async function stops(t, { stageStop = true, run = stopRun } = {}) {
  const card = { ...cards.cards[0], stage_runs: { test: run && { ...run } } };
  const view = { snapshot: async () => ({ items: [{ id: 'AF-1' }] }),
    getCard: async () => ({ inRepository: true, repositoryId: 2, card }) };
  const writes = [];
  const writer = { apply: async (...args) => { writes.push(args); return { outcome: 'stopped' }; } };
  const f = await proposals(t, { stageStop, view, writer });
  return { ...f, card, writes, propose: () => f.propose(stopProposal) };
}

test('agent stop proposals stay refused with the stage stop switch absent or off', async t => {
  for (const stageStop of [null, false]) { // null: the switch absent (undefined would take the default)
    const f = await stops(t, { stageStop });
    assert.deepEqual(await f.propose(), { error: 'bad-request' });
    assert.deepEqual(f.actions.list().pending, []);
    assert.deepEqual(f.writes, []);
  }
});

test('an agent stop proposal waits for an approver and sends the run it named', async t => {
  const f = await stops(t);
  assert.equal((await f.propose()).state, 'pending');
  const [item] = await f.queue();
  assert.equal(item.proposed_by, 'MCP: writer');
  assert.equal(item.stop.run_id, stopRun.run_id);
  assert.equal(item.origin.key_name, 'writer');
  assert.deepEqual(f.writes, []);
  assert.equal((await f.approve(item, ALPHA, { Authorization: 'Bearer ' + writeAgents[0].key })).status, 401);
  assert.equal((await f.approve(item, ALPHA, { 'X-Forwarded-Email': 'reader@example.com' })).status, 403);
  assert.deepEqual(f.writes, []);
  assert.equal((await f.approve(item)).status, 200);
  assert.equal(f.writes.length, 1);
  assert.deepEqual(f.writes[0].slice(0, 2), ['stop_stage',
    { card_key: 'AF-1', stage: 'test', run_id: stopRun.run_id, revision: 2, repository_id: 2 }]);
});

test('an agent stop proposal writes nothing for a replaced run, an ended call or an idle stage', async t => {
  const replaced = await stops(t);
  await replaced.propose();
  const [item] = await replaced.queue();
  replaced.card.stage_runs.test.run_id = '87654321-abcd-4abc-8abc-123456789abc';
  const refused = await replaced.approve(item);
  assert.equal(refused.status, 409);
  assert.match(JSON.stringify(await refused.json()), /That run has changed or finished\. Nothing was stopped\./);
  assert.deepEqual(replaced.writes, []);

  const ended = await stops(t);
  await ended.propose();
  const [late] = await ended.queue();
  ended.call.running = false;
  assert.notEqual((await ended.approve(late)).status, 200);
  assert.deepEqual(ended.writes, []);

  const idle = await stops(t, { run: { ...stopRun, status: 'passed' } });
  assert.deepEqual(await idle.propose(), { error: 'action-unavailable' });
  assert.deepEqual(idle.actions.list().pending, []);
});

test('MCP proposal reaches browser approval', async t => {
  const f = await proposals(t);
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  const result = await f.propose();
  assert.equal(result.state, 'pending');
  assert.deepEqual(result, { id: f.rows[0].id, state: 'pending' });
  assert.deepEqual(logs, ['rfactory-agents: writer propose_action ' + ALPHA + ' ok']);
  assert.equal(f.rows[0].proposed_by, 'MCP: writer');
  const [item] = await f.queue();
  assert.equal(item.id, result.id);
  assert.equal((await f.approve(item, ALPHA, { Authorization: 'Bearer ' + writeAgents[0].key })).status, 401);
  assert.equal((await f.approve(item, ALPHA, { 'X-Forwarded-Email': 'reader@example.com' })).status, 403);
  assert.equal((await f.approve(item, BETA)).status, 409);
  assert.equal((await f.approve({ ...item, hash: 'wrong' })).status, 409);
  assert.equal(f.writes.length, 0);
  assert.equal((await f.approve(item)).status, 200);
  assert.equal(f.writes.length, 1);
  assert.deepEqual(f.rows.map(r => r.state), ['proposed', 'approved', 'executing', 'done']);
  assert.ok(f.rows.every(r => r.id === item.id && r.project_id === ALPHA));
});

test('MCP proposal follows the call grant', async t => {
  let now = 1000;
  const grants = require('../grants.js').createGrantManager({ clock: { now: () => now },
    roles, record: { append: async () => {} }, schedule: { match: () => ({ id: 'slot', ends_at: 10000 }) } });
  let attempts = 0;
  const writer = { apply(_action, _args, _before, check) {
    attempts++;
    now = 1000000;
    const result = check();
    assert.equal(result.ok, false);
    return { outcome: 'refused', reason: result.reason };
  } };
  const f = await proposals(t, { grants, writer });
  for (const action of ['code_card', 'run_card']) {
    const proposal = { action, args: { card_key: 'AF-1' } };
    assert.deepEqual(await f.propose(proposal), { error: 'action-refused' });
    const { code } = await grants.requestCode(APPROVER, { ...f.ctx, scope: 'branch-write' });
    const { grant } = await grants.verifyCode(APPROVER, { ...f.ctx, code });
    assert.equal((await f.propose(proposal)).state, 'pending');
    const [item] = await f.queue();
    assert.equal(item.grant_id, grant.grant_id);
    if (action === 'code_card') await grants.revoke(APPROVER, { grantId: grant.grant_id });

    assert.equal((await f.approve(item)).status, 403);
    assert.equal(attempts, action === 'run_card' ? 1 : 0);
  }
});

test('an MCP agent may name a listed coding agent; it still needs a grant and page approval', async t => {
  const grants = require('../grants.js').createGrantManager({ clock: { now: () => 1000 },
    roles, record: { append: async () => {} }, schedule: { match: () => ({ id: 'slot', ends_at: 10000 }) } });
  const f = await proposals(t, { grants, buildAgents: ['codex'] });
  const build = (agent) => ({ action: 'code_card', args: { card_key: 'AF-1', agent } });
  assert.deepEqual(await f.propose(build('codex')), { error: 'action-refused' }); // no grant
  const { code } = await grants.requestCode(APPROVER, { ...f.ctx, scope: 'branch-write' });
  await grants.verifyCode(APPROVER, { ...f.ctx, code });
  assert.deepEqual(await f.propose(build('claude')), { error: 'bad-request' });
  assert.deepEqual(f.actions.list().pending, []);
  assert.equal((await f.propose(build('codex'))).state, 'pending');
  const [item] = await f.queue();
  assert.match(item.effects.text, /with Codex/);
  const [seen] = (await answer(tool(f.client, 'approvals', { project: ALPHA }))).actions.pending;
  assert.equal(seen.args.agent, 'codex');
  assert.match(seen.effects.text, /with Codex/);
  assert.equal(f.writes.length, 0);
  assert.equal((await f.approve(item)).status, 200);
  assert.deepEqual(f.writes[0].slice(0, 2), ['code_card', { card_key: 'AF-1', agent: 'codex' }]);
});

test('MCP proposal stops before send when the call ends during connect', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-writer-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'key');
  fs.writeFileSync(file, 'cfk_' + 'a'.repeat(32), { mode: 0o600 });
  const connecting = gateOf(), release = gateOf();
  let sends = 0;
  const writer = require('@rfactory/core/src/sinks/cfactory-write.js').createCfactoryWriter({
    writeKeyFile: file, redactor: makeRedactor([]), connectClient: async () => {
      connecting.open(); await release.promise;
      return { callTool() { sends++; return { content: [{ text: '{}' }] }; } };
    } });
  const f = await proposals(t, { writer });
  assert.equal((await f.propose()).state, 'pending');
  const response = f.approve((await f.queue())[0]);
  await connecting.promise;
  f.call.running = false;
  release.open();
  assert.equal((await response).status, 409);
  assert.equal(sends, 0);
  assert.equal(f.rows.at(-1).state, 'expired');
});

test('MCP proposal rejects invisible format controls', async t => {
  const f = await proposals(t);
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  for (const marker of [KEY, ...['\u202e', '\u200b', '\r', '\x1b', '\u0085', '\u2028', '\u2029'].map(c => 'before' + c + 'after')]) {
    for (const args of [{ title: marker }, { title: 'Clean', acceptance_criteria: [marker] }]) {
      assert.deepEqual(await f.propose({ action: 'create_card', args }), { error: 'bad-request' });
      assert.equal(logs.at(-1), 'rfactory-agents: writer propose_action ' + ALPHA + ' bad-request');
      assert.deepEqual(f.rows, []);
      assert.deepEqual(f.events, []);
    }
  }
});

test('MCP proposal refuses unsafe display text derived from a card', async t => {
  const view = { snapshot: async () => ({ items: [{ id: 'AF-1' }] }),
    getCard: async () => ({ card: { ...cards.cards[0], title: 'before\u202eafter' }, inRepository: true, repositoryId: 2 }) };
  const f = await proposals(t, { view });
  assert.deepEqual(await f.propose({ action: 'plan_card', args: { card_key: 'AF-1' } }), { error: 'bad-request' });
  assert.deepEqual(f.rows, []);
  assert.deepEqual(f.events, []);
});

for (const [label, character] of [['direction control', '\u202e'], ['line separator', '\u2028']]) {
  test('MCP proposal refuses a selected repository path with a ' + label, async t => {
    const f = await proposals(t, { repositories: [{ id: 2, path: 'o/a' + character + 'b' }, { id: 3, path: 'o/c' }] });
    for (const proposal of [
      { ...create, args: { ...create.args, repository_id: 2 } },
      { action: 'plan_card', args: { card_key: 'AF-1' } },
    ]) {
      assert.deepEqual(await f.propose(proposal), { error: 'bad-request' });
      assert.deepEqual(f.rows, []);
      assert.deepEqual(f.events, []);
    }
    assert.equal((await f.propose({ ...create, args: { ...create.args, repository_id: 3 } })).state, 'pending');
  });
}

test('MCP proposal rejects unknown actions and fields before snapshot', async t => {
  let snapshots = 0;
  const f = await proposals(t, { view: { snapshot() { snapshots++; return { items: [] }; } } });
  for (const input of [{ action: 'unknown', args: { card_key: 'AF-1' } },
    { action: 'plan_card', args: { card_key: 'AF-1', project: BETA } }]) {
    assert.deepEqual(await f.propose(input), { error: 'bad-request' });
  }
  assert.equal(snapshots, 0);
  assert.deepEqual(f.rows, []);
  assert.deepEqual(f.events, []);
});

test('MCP proposal records authenticated origin independently of speaker name', async t => {
  const f = await proposals(t);
  assert.equal((await f.propose()).state, 'pending');
  assert.equal((await f.actions.request('create', 'MCP: writer')).status, 202);
  const [agent, spoken] = await f.queue();
  assert.equal(spoken.proposed_by, agent.proposed_by);
  assert.equal(Object.hasOwn(spoken, 'origin'), false);
  for (const item of [agent, f.rows[0], f.events[0].action])
    assert.deepEqual(item.origin, { kind: 'mcp', key_name: 'writer' });
});

test('MCP proposal cap reserves room for human actions', async t => {
  const held = gateOf(), release = gateOf();
  let appends = 0;
  const f = await proposals(t, { onAppend: async () => { if (++appends === 1) { held.open(); await release.promise; } } });
  const other = await f.connect(writeAgents[1].key);
  assert.ok((await other.listTools()).tools.some(tool => tool.name === 'propose_action'));
  const first = f.propose();
  await held.promise;
  try {
    assert.equal((await f.propose(create, other)).state, 'pending');
    assert.deepEqual(await f.propose(create, other), { error: 'action-unavailable' });
    assert.equal(appends, 2);
    assert.equal(f.events.length, 1);
    assert.equal((await f.actions.request('create', 'Caller')).status, 202);
  } finally { release.open(); await first; }
  const item = f.actions.list().pending[0];
  assert.equal((await f.actions.reject(item.id, APPROVER, item.hash)).status, 200);
  assert.equal((await f.propose()).state, 'pending');
});

test('MCP proposal discovery uses the authenticated scope for both listing and dispatch', async t => {
  const f = await proposals(t);
  const reader = await f.connect(KEY);
  const names = async client => (await client.listTools()).tools.map(item => item.name);
  const existing = ['whoami', 'status', 'projects', 'standup', 'review', 'approvals', 'record', 'grant_status'];
  assert.deepEqual(await names(reader), existing);
  assert.deepEqual(await names(f.client), [...existing, 'propose_action']);
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  assert.deepEqual(await f.propose(create, reader), { error: 'bad-request' });
  assert.deepEqual(logs, ['rfactory-agents: a unknown - bad-request']);
  for (const name of ['approve', 'reject', 'request_code', 'verify_code', 'revoke_grant']) {
    assert.deepEqual(await answer(tool(f.client, name)), { error: 'bad-request' });
    assert.equal(logs.at(-1), 'rfactory-agents: writer unknown - bad-request');
  }
  assert.equal((await answer(tool(f.client, 'approvals', { project: ALPHA }))).can_approve, false);
  assert.deepEqual(f.reads, []);
  assert.deepEqual(f.rows, []);
  for (const over of [{ call: f.call }, { actions: f.actions }]) {
    const made = await compose({ agents: writeAgents, ...over });
    t.after(() => made.close());
    const client = await agentClient(t, made.url, { Authorization: 'Bearer ' + writeAgents[0].key });
    assert.ok(!(await names(client)).includes('propose_action'));
    assert.deepEqual(await answer(tool(client, 'propose_action', create)), { error: 'bad-request' });
  }
});

test('MCP proposal source failures audit only the checked project and error code', async t => {
  const f = await proposals(t, { view: { snapshot() { throw new Error('sensitive synthetic marker'); } } });
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  const proposal = { action: 'test_card', args: { card_key: 'AF-1' } };
  assert.deepEqual(await tool(f.client, 'propose_action', proposal), { isError: true, content: [{ type: 'text', text: 'source-error' }] });
  assert.deepEqual(logs, ['rfactory-agents: writer propose_action ' + ALPHA + ' source-error']);
  assert.deepEqual(f.rows, []);
});

test('MCP proposal requires both project allowlists even when the calls share a repository', async t => {
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  for (const allowedProjects of [[ALPHA, BETA], [BETA]]) {
    const f = await proposals(t, { allowedProjects });
    if (allowedProjects.includes(ALPHA)) {
      f.call.project = { id: BETA };
      await f.actions.startCall(++f.call.generation, { grantCtx: { ...f.ctx, projectId: BETA },
        binding: { projectId: BETA, repositories: [{ id: 2, path: 'o/a' }] } });
    }
    assert.deepEqual(await f.propose(), { error: 'action-unavailable' });
    assert.equal(logs.at(-1), 'rfactory-agents: writer propose_action - action-unavailable');
    assert.deepEqual(f.reads, []);
    assert.deepEqual(f.rows, []);
  }
});

test('MCP proposal rejects caller selectors and identity fields', async t => {
  const f = await proposals(t);
  for (const key of ['project', 'generation', 'proposed_by', 'origin', 'grant_id', 'approved_by', 'hash']) {
    for (const input of [{ ...create, [key]: 'forged' }, { ...create, args: { ...create.args, [key]: 'forged' } }]) {
      assert.deepEqual(await f.propose(input), { error: 'bad-request' });
    }
  }
  for (const input of [{}, { action: 3, args: {} }, { action: 'create_card', args: [] }, { ...create, action: 'jira_create' }]) {
    assert.deepEqual(await f.propose(input), { error: 'bad-request' });
  }
  assert.deepEqual(f.events, []);
  assert.deepEqual(f.rows, []);
});

const investigationTool = 'propose_investigation';
const investigationCall = { running: true, project: { id: ALPHA }, generation: 1 };
const investigationRequest = 'Trace the missing tests. Read-only; no tests...';

async function investigationClients(t, options) {
  const made = await compose({ agents: [...agents, ...writeAgents], call: investigationCall, ...options });
  t.after(() => made.close());
  const connect = key => agentClient(t, made.url, { Authorization: 'Bearer ' + key });
  return { client: await connect(writeAgents[0].key), connect };
}

test('MCP investigation proposal reaches browser approval', async t => {
  const rows = [], writes = [], reads = [];
  const record = { append: async entry => rows.push(entry), unfinishedInvestigations: () => [],
    readDay: async () => rows.map((entry, i) => ({ entry, line: i + 1 })) };
  const binding = { projectId: ALPHA, repositories: [{ id: 2, path: 'o/a' }] };
  const view = { investigationContext: async id => ({ repository_id: id, repo: 'o/a', sha: 'a'.repeat(40), test_command: 'npm test' }) };
  const writer = {
    createInvestigationCard: async (request, repository, check) => {
      if (check() !== true) return { error: 'not-sent' };
      writes.push(['card', request, repository]);
      return { card_key: 'AF-1' };
    },
    investigate: async (card, args, check) => {
      if (check() !== true) return { error: 'not-sent' };
      writes.push(['investigate', card, args.request]);
      return { run_id: 'run-1' };
    },
  };
  const investigations = require('../investigations.js').createInvestigationManager({ enabled: true,
    scope: { ...scope, source: { ...scope.source, kind: 'cfactory' }, investigations_enabled: true }, redactor, roles, record, writer, rebind: async () => binding });
  await investigations.recover();
  await investigations.startCall(investigationCall.generation, { binding, view, isLive: () => true });
  const { client } = await investigationClients(t, { investigations, record, createSource: () => ({ ...world(),
    forRepositories(ids) { reads.push(ids); return { ...view, investigateAvailable: async () => true }; } }) });
  const { base } = await page(t, { investigations, call: investigationCall,
    roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: APPROVER + ',reader@example.com', RFACTORY_APPROVERS: APPROVER }) });
  const result = await answer(tool(client, investigationTool, { request: investigationRequest, repository: 'a' }));
  assert.equal(result.state, 'pending');
  assert.deepEqual(reads, [[2]]);
  const projectQuery = '?project=' + ALPHA;
  const route = base + '/api/investigations';
  const response = await fetch(route + projectQuery, { headers: { 'X-Forwarded-Email': APPROVER } });
  assert.equal(response.status, 200);
  const [item] = (await response.json()).pending;
  assert.deepEqual(result, { id: item.id, state: 'pending' });
  assert.equal(rows.length, 1);
  for (const entry of [item, rows[0]]) {
    assert.equal(entry.state, 'proposed');
    assert.equal(entry.id, item.id);
    assert.deepEqual(entry.origin, { kind: 'mcp', key_name: 'writer' });
    assert.equal(entry.request, investigationRequest);
    assert.equal(entry.approval_text, 'Investigate in o/a @ aaaaaaa. Read-only; runs `npm test`; at most 30 minutes, 2 M tokens and 200 turns.');
  }
  const approvals = await answer(tool(client, 'approvals', { project: ALPHA }));
  const saved = await answer(tool(client, 'record', { project: ALPHA }));
  for (const entry of [approvals.investigations.pending[0], saved.lines[0]]) {
    assert.equal(entry.id, item.id);
    for (const field of ['origin', 'proposed_by', 'hash']) assert.equal(Object.hasOwn(entry, field), false);
  }
  const approve = (headers, hash = item.hash) => fetch(route + '/' + item.id + '/approve' + projectQuery, {
    method: 'POST', headers: { Origin: base, 'X-RFactory-Action': '1', ...headers }, body: JSON.stringify({ hash }) });
  const approver = { 'X-Forwarded-Email': APPROVER };
  assert.equal((await approve({ Authorization: 'Bearer ' + writeAgents[0].key })).status, 401);
  assert.equal((await approve({ 'X-Forwarded-Email': 'reader@example.com' })).status, 403);
  assert.equal((await approve(approver, 'wrong')).status, 409);
  assert.deepEqual(writes, []);
  assert.equal((await approve(approver)).status, 200);
  assert.deepEqual(writes, [['card', investigationRequest, 2], ['investigate', 'AF-1', investigationRequest]]);
});

test('MCP investigation proposal is hidden from read keys and disabled compositions', async t => {
  const managerCalls = [], reads = [];
  const createSource = () => world({ onRead: name => reads.push(name) });
  const investigations = { requestAgent(...args) { managerCalls.push(args); return { status: 403 }; } };
  const { client, connect } = await investigationClients(t, { investigations, createSource });
  const listed = (await client.listTools()).tools.find(item => item.name === investigationTool);
  assert.deepEqual(listed?.inputSchema, { type: 'object', properties: { request: { type: 'string' }, repository: { type: 'string' } },
    required: ['request'], additionalProperties: false });
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  for (const [other, key] of [[await connect(KEY), 'a'],
    [(await investigationClients(t, { investigations, call: null, createSource })).client, 'writer'],
    [(await investigationClients(t, { investigations: null, createSource })).client, 'writer'],
    [(await investigationClients(t, { investigations: {}, createSource })).client, 'writer']]) {
    assert.ok(!(await other.listTools()).tools.some(item => item.name === investigationTool));
    assert.deepEqual(await answer(tool(other, investigationTool, { request: investigationRequest })), { error: 'bad-request' });
    assert.equal(logs.at(-1), 'rfactory-agents: ' + key + ' unknown - bad-request');
  }
  assert.deepEqual(managerCalls, []);
  assert.deepEqual(reads, []);
});

test('MCP investigation proposal audits metadata only', async t => {
  const marker = 'synthetic-context-error';
  let status = 403;
  const investigations = { requestAgent() { return { status, text: marker, investigation: { id: 'proposal-1' } }; } };
  const { client } = await investigationClients(t, { investigations });
  const logs = [];
  t.mock.method(console, 'error', line => logs.push(line));
  const propose = args => answer(tool(client, investigationTool, { request: investigationRequest, ...args }));
  assert.deepEqual(await propose({ project: ALPHA }), { error: 'bad-request' });
  for (const [code, error] of [[400, 'bad-request'], [403, 'action-refused'], [409, 'action-unavailable'], [500, 'source-error'], [503, 'source-error']]) {
    status = code;
    assert.deepEqual(await propose(), { error });
  }
  status = 202;
  assert.deepEqual(await propose(), { id: 'proposal-1', state: 'pending' });
  assert.deepEqual(logs, ['rfactory-agents: writer propose_investigation - bad-request',
    ...['bad-request', 'action-refused', 'action-unavailable', 'source-error', 'source-error', 'ok']
      .map(code => 'rfactory-agents: writer propose_investigation ' + ALPHA + ' ' + code)]);
});

test('MCP meetings lists a project\u2019s recent calls from the real store', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-agent-meetings-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { randomUUID } = require('node:crypto');
  const { createMeetings } = require('../meetings.js');
  let clock = Date.now() - 100000;
  const store = createMeetings({ dir, now: () => (clock += 1000) });
  const ended = Array.from({ length: 21 }, () => randomUUID());
  for (const id of ended) { store.start(id, ALPHA); store.finish(id); }
  const other = randomUUID(), activeId = randomUUID();
  store.start(other, BETA); store.finish(other);
  const asked = [];
  const meetings = { recent: (id) => { asked.push(id); return store.recent(id); } };
  let live = null;
  const made = await compose({ agents: [{ ...agents[0], projects: [ALPHA, BETA], meetings: true }], meetings,
    scope: { ...scope, meeting_workspaces: { members: { [ALPHA]: [APPROVER] } } },
    call: { meetingState: (id) => (id === activeId ? live : null) } });
  t.after(() => made.close());
  const client = await agentClient(t, made.url);
  assert.ok((await client.listTools()).tools.some((item) => item.name === 'meetings'));
  const list = async () => (await answer(tool(client, 'meetings', { project: ALPHA }))).meetings;
  const newest = [...ended].reverse();
  assert.deepEqual((await list()).map((row) => row.id), newest.slice(0, 20));
  store.start(activeId, ALPHA);
  const quiet = await list(); // no live state: the active record is dropped, and it took one of the 20
  assert.deepEqual(quiet.map((row) => row.id), newest.slice(0, 19));
  assert.deepEqual(Object.keys(quiet[0]).sort(), ['ended_at', 'id', 'started_at', 'state']);
  assert.ok(!quiet.some((row) => row.id === other || row.id === activeId));
  live = { state: 'in-call' };
  const running = await list();
  assert.equal(running.length, 20);
  assert.deepEqual(running.map((row) => row.id), [activeId, ...newest.slice(0, 19)]);
  assert.equal(running[0].state, 'in-call');
  assert.equal(running[0].ended_at, null);
  asked.length = 0;
  assert.deepEqual(await answer(tool(client, 'meetings', { project: BETA })), { error: 'meeting-unavailable' });
  assert.deepEqual(asked, []);
});
