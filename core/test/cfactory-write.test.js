'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createCfactoryWriter, createNotesPublicationSink } = require('../src/sinks/cfactory-write.js');
const { makeRedactor } = require('../src/redact.js');

const KEY = `cfk_${'A'.repeat(24)}`;

test('notes publication validates provider output without sending approval metadata or exposing provider errors', async () => {
  const content = '# Approved notes\n';
  const content_sha256 = createHash('sha256').update(content).digest('hex');
  const operation_id = '32d7e481-ee2f-4091-b362-0eeb6d44afb3';
  const input = { operation_id, repository_id: '2', path: 'standups/2026-11-29.md', content, content_sha256 };
  const repository_url = 'https://github.com/example/project';
  const confirmed = { outcome: 'succeeded', operation_id, repository_id: 2, github_repository_id: 29, path: input.path, content_sha256,
    pull_request_number: 42, pull_request_url: `${repository_url}/pull/42` };
  const calls = [];
  let reply = confirmed;
  const sink = createNotesPublicationSink({
    destination: async () => ({ id: 2, url: repository_url, visibility: 'private' }),
    publish: async (body) => { calls.push(body); return reply; },
    status: async (body) => { calls.push(body); return reply; },
  });
  const expected = { operation_id, repository_id: input.repository_id, github_repository_id: 29, path: input.path, content_sha256, repository_url };
  assert.deepEqual(await sink.destination({ projectId: 'fixture', repositoryId: '2' }),
    { id: '2', name: 'example/project', url: repository_url, visibility: 'private', publicAllowed: false });
  assert.equal(await sink.destination({ projectId: 'fixture', repositoryId: 'foreign' }), null);
  assert.equal((await sink.publish({ ...input, content: 'changed' }, expected)).outcome, 'refused');
  assert.deepEqual(calls, []);
  assert.deepEqual(await sink.publish(input, expected), { outcome: 'succeeded', pull_request_url: confirmed.pull_request_url });
  assert.deepEqual(calls.at(-1), input);
  assert.deepEqual(await sink.status({ operation_id }, expected), { outcome: 'succeeded', pull_request_url: confirmed.pull_request_url });
  assert.deepEqual(calls.at(-1), { operation_id });
  for (const fields of [{ repository_id: 3 }, { github_repository_id: 30 }, { github_repository_id: undefined }, { path: 'standups/2026-11-30.md' }, { content_sha256: 'changed' },
    { pull_request_number: 43 }, { pull_request_url: 'https://github.com/other/project/pull/42' },
    { pull_request_url: 'https://github.com@other.example/example/project/pull/42' }]) {
    reply = { ...confirmed, ...fields };
    assert.deepEqual(await sink.status({ operation_id }, expected), { outcome: 'unconfirmed' });
  }
  for (const outcome of ['no-write', 'conflict', 'refused']) {
    reply = { outcome };
    assert.deepEqual(await sink.status({ operation_id }, expected), { outcome: 'unconfirmed' });
    reply.operation_id = operation_id;
    assert.deepEqual(await sink.status({ operation_id }, expected), { outcome });
  }
  reply = { outcome: 'conflict', operation_id, secret: content, pull_request_url: confirmed.pull_request_url };
  assert.deepEqual(await sink.status({ operation_id }, expected), { outcome: 'conflict' });
});
test('a stalled publication status returns unconfirmed by the timeout', async () => {
  const sink = createNotesPublicationSink({
    destination() {}, publish() {}, status: () => new Promise(() => {}), timeoutMs: 5,
  });
  assert.deepEqual(await sink.status({ operation_id: 'fixture' }), { outcome: 'unconfirmed' });
});

// CFactory cards.py:330-356 defines the bare Card model; mcp.py:1145-1167 returns model_dump(mode="json") for create/update/move/reprioritise.
const card = { card_key: 'FCT-9', tenant_id: 'tenant', title: 'Fix build', description: null,
  acceptance_criteria: [], status: 'ready', priority: 10, tier: 'low', assignee: null,
  milestone: null, correlation_key: null, issue_ref: null, repository_id: 2,
  issue_state: null, labels: [], github_sync_error: null, stage_runs: {},
  comment_count: 0, comments_synced_at: null, deleted_at: null,
  created_at: '2026-11-17T00:00:00Z', updated_at: '2026-11-17T00:00:00Z' };
const before = { ...card, status: 'backlog' };
// CFactory card_ops.py:395-410 wraps stage results with the resulting card; card_intake.py:567-588 produces a successful dispatch.
const stageStarted = { stage: { dispatched: true, ok: true, stage: 'code', target_service: 'aifactory', correlation_key: 'FCT-9' },
  card: { ...card, status: 'in_progress', stage_runs: { code: { service: 'aifactory', status: 'dispatched' } } } };
// CFactory card_intake.py:606-614 returns the already-dispatched result; card_ops.py:408-410 wraps it.
const stageSkipped = { stage: { dispatched: false, ok: true, reason: 'already dispatched', stage: 'code' }, card };
// CFactory card_intake.py:541-559 returns a failed dispatch and blocks the card; card_ops.py:408-410 wraps it.
const stageFailed = { stage: { dispatched: false, ok: false, reason: 'dispatch failed: HTTP 503', stage: 'code' },
  card: { ...card, status: 'blocked' } };
// CFactory mcp.py:1145-1167 returns the bare Card after intake; card_intake.py:567-580 records the dispatched default stage.
const bareStarted = { ...card, status: 'in_progress', stage_runs: { code: { service: 'aifactory', status: 'dispatched' } } };
// CFactory mcp.py:1145-1167 returns the bare Card even when intake fails; card_intake.py:541-559 records blocked/failed.
const bareBlocked = { ...card, status: 'blocked', stage_runs: { code: { service: 'aifactory', status: 'failed' } } };
// CFactory mcp.py:1395 maps StageRefusedError to {error, reason}; the MCP response is text JSON at mcp.py:1520-1533.
const refused = { error: 'the code stage is already running', reason: 'stage_already_running' };
const reply = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value) }] });

function setup(t, response = reply(card), listTools, replyTimeoutMs = 20) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-write-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'key');
  fs.writeFileSync(file, KEY, { mode: 0o600 });
  const calls = [];
  const options = [];
  const client = { listTools, async callTool(request, schema, option) {
    calls.push(request);
    options.push(option);
    return typeof response === 'function' ? response(request) : response;
  } };
  const redactor = makeRedactor([]);
  const writer = createCfactoryWriter({ mcpUrl: 'https://example.test/mcp', writeKeyFile: file,
    redactor, client, timeoutMs: 20, replyTimeoutMs });
  return { writer, calls, options, redactor, file };
}

test('all eight allowed actions use their fixed CFactory tool names once', async (t) => {
  const s = setup(t, reply(card));
  for (const action of ['create_card', 'update_card', 'move_card', 'reprioritise_card',
    'run_card', 'plan_card', 'code_card', 'test_card']) {
    await s.writer.apply(action, { card_key: 'FCT-9' }, before);
  }
  assert.deepEqual(s.calls.map((call) => call.name), [
    'cfactory_create_card', 'cfactory_update_card', 'cfactory_move_card', 'cfactory_reprioritise_card',
    'cfactory_run_card', 'cfactory_plan_card', 'cfactory_code_card', 'cfactory_test_card',
  ]);
  assert.ok(s.calls.every((call) => call.arguments.card_key === 'FCT-9'));
});

test('stage replies classify started, already done and failed', async (t) => {
  for (const [fixture, outcome] of [[stageStarted, 'done (started)'], [stageSkipped, 'already done'], [stageFailed, 'failed']]) {
    const s = setup(t, reply(fixture));
    const result = await s.writer.apply('code_card', { card_key: 'FCT-9' }, before);
    assert.equal(result.outcome, outcome);
    assert.deepEqual(result.card, fixture.card);
    assert.equal(s.calls.length, 1);
  }
});

const stopArgs = { card_key: 'FCT-9', stage: 'test', run_id: '8ab849cf-36c9-4ec4-9d4e-b6fa3d112e99',
  revision: 1, repository_id: 2 };
const stopTool = 'cfactory_stop_card_stage';
const listStop = async () => ({ tools: [{ name: stopTool }] });
const stopped = { ...stopArgs, outcome: 'stopped', reason: null };

test('stop sends the five values once', async t => {
  const s = setup(t, reply(stopped), listStop);
  const result = await s.writer.apply('stop_stage', stopArgs);
  assert.deepEqual(s.calls, [{ name: 'cfactory_stop_card_stage', arguments: {
    repository_id: 2, card_key: 'FCT-9', stage: 'test', run_id: '8ab849cf-36c9-4ec4-9d4e-b6fa3d112e99',
    expected_revision: 1,
  } }]);
  assert.equal(result.outcome, 'stopped');
});

test('stop replies classify outcomes and retain only known reason codes', async t => {
  for (const [outcome, expected, reasons] of [
    ['stopped', 'stopped', [null, 'upstream_not_running']],
    ['stop_accepted', 'stop accepted', ['upstream_not_running', 'upstream_unconfirmed', 'upstream_stop_unsupported', 'no_upstream_id']],
    ['refused', 'refused', ['run_not_found', 'already_terminal', 'revision_mismatch', 'stop_in_progress', 'not_stoppable', 'upstream_refused']],
  ]) {
    for (const reason of reasons) {
      const revision = outcome === 'refused' ? stopArgs.revision : stopArgs.revision + 1;
      const s = setup(t, reply({ ...stopped, outcome, reason, revision, detail: 'provider text' }), listStop);
      assert.deepEqual(await s.writer.apply('stop_stage', stopArgs),
        { outcome: expected, reason: reason ?? undefined, card: null });
      assert.equal(s.calls.length, 1);
    }
  }
  const s = setup(t, reply({ ...stopped, reason: 'unrecognised provider text' }), listStop);
  assert.deepEqual(await s.writer.apply('stop_stage', stopArgs), { outcome: 'stopped', reason: undefined, card: null });
  const withoutRepository = setup(t, reply({ ...stopped, repository_id: null }), listStop);
  assert.equal((await withoutRepository.writer.apply('stop_stage', { ...stopArgs, repository_id: null })).outcome, 'stopped');
  assert.equal(withoutRepository.calls[0].arguments.repository_id, null);
});

test('stop replies with mismatched or invalid data are uncertain after one send', async t => {
  for (const response of [
    ...[{ repository_id: '2' }, { card_key: 'FCT-8' }, { stage: 'code' }, { run_id: 'another run' },
      { revision: undefined }, { revision: 1.5 }, { revision: 0 }, { revision: Number.MAX_SAFE_INTEGER + 1 },
      { outcome: 'unknown' }, { error: 'provider text' }, { error: '' },
    ].map(fields => reply({ ...stopped, ...fields })),
    reply(null), reply('provider text'), reply([stopped]),
    { ...reply(stopped), isError: true },
    { content: [{ type: 'text', text: '{bad json' }] },
  ]) {
    const s = setup(t, response, listStop);
    assert.deepEqual(await s.writer.apply('stop_stage', stopArgs), { outcome: 'uncertain', card: null });
    assert.equal(s.calls.length, 1);
  }
});

test('stop discovery must advertise the tool before any send', async t => {
  for (const [list, detail] of [
    [async () => ({ tools: [{ name: 'cfactory_test_card' }] }), 'CFactory cannot stop a stage here. Nothing was sent.'],
    [async () => { throw Error('provider text'); }, 'Nothing was sent.'],
  ]) {
    const s = setup(t, reply(stopped), list);
    assert.deepEqual(await s.writer.apply('stop_stage', stopArgs), { outcome: 'failed', detail, card: null });
    assert.deepEqual(s.calls, []);
  }
});

test('stop discovery resolving after timeout sends nothing', async t => {
  let resolve;
  const s = setup(t, reply(stopped), () => new Promise(r => { resolve = r; }));
  assert.deepEqual(await s.writer.apply('stop_stage', stopArgs),
    { outcome: 'failed', detail: 'Nothing was sent.', card: null });
  resolve(await listStop());
  await new Promise(r => setImmediate(r));
  assert.deepEqual(s.calls, []);
});

test('stop timing out after send is uncertain and never retried', async t => {
  const s = setup(t, () => new Promise(() => {}), listStop);
  assert.deepEqual(await s.writer.apply('stop_stage', stopArgs), { outcome: 'uncertain', card: null });
  assert.equal(s.calls.length, 1);
});

test('stop checks before sending after discovery and preserves a refusal reason', async t => {
  let discovered = false;
  const s = setup(t, reply(stopped), () => { discovered = true; return listStop(); });
  const result = await s.writer.apply('stop_stage', stopArgs, undefined, () => {
    assert.equal(discovered, true);
    return { ok: false, reason: 'proposal-expired' };
  });
  assert.deepEqual(result, { outcome: 'refused', reason: 'proposal-expired' });
  assert.deepEqual(s.calls, []);
});

test('start actions preserve the stage_stopping refusal reason and existing detail', async t => {
  const error = 'the test stage of FCT-9 is being stopped; wait for the stop to be confirmed (and 15 s after it) before starting it again.';
  for (const action of ['test_card', 'run_card']) {
    const s = setup(t, reply({ error, reason: 'stage_stopping' }));
    assert.deepEqual(await s.writer.apply(action, { card_key: 'FCT-9' }, before),
      { outcome: 'failed', detail: error, reason: 'stage_stopping', card: null,
        started: { card_key: 'FCT-9', runs: [] } });
    assert.equal(s.calls.length, 1);
  }
});

test('bare card writes classify applied, started and start failed', async (t) => {
  for (const [fixture, args, outcome] of [
    [card, { card_key: 'FCT-9', status: 'backlog' }, 'done'],
    [bareStarted, { card_key: 'FCT-9', status: 'ready' }, 'done (started)'],
    [bareBlocked, { card_key: 'FCT-9', status: 'ready' }, 'done, start failed'],
  ]) {
    const s = setup(t, reply(fixture));
    const result = await s.writer.apply('move_card', args, before);
    assert.equal(result.outcome, outcome);
    assert.deepEqual(result.card, fixture);
  }
});

test('refusal fails; timeout, unparsable reply and generic internal error are uncertain without retries', async (t) => {
  for (const [response, outcome] of [
    [reply(refused), 'failed'],
    [() => new Promise(() => {}), 'uncertain'],
    [{ content: [{ type: 'text', text: '{bad json' }] }, 'uncertain'],
    [{ isError: true, content: [{ type: 'text', text: 'Internal error' }] }, 'uncertain'],
    [reply({ error: 'Internal error' }), 'uncertain'],
    [() => Promise.reject(new Error('connection lost')), 'uncertain'],
  ]) {
    const s = setup(t, response);
    assert.equal((await s.writer.apply('code_card', { card_key: 'FCT-9' }, before)).outcome, outcome);
    assert.equal(s.calls.length, 1);
  }
});

test('a connection arriving after timeout never sends a write', async (t) => {
  const s = setup(t);
  let connect;
  const lateClient = new Promise((resolve) => { connect = resolve; });
  const writer = createCfactoryWriter({ writeKeyFile: s.file, redactor: s.redactor,
    client: lateClient, timeoutMs: 5 });
  assert.equal((await writer.apply('move_card', { card_key: 'FCT-9', status: 'ready' }, before)).outcome, 'failed');
  connect({ callTool: (request) => { s.calls.push(request); return reply(bareStarted); } });
  await Promise.resolve();
  assert.equal(s.calls.length, 0);
});

test('failed connection sends nothing and a later action reconnects', async (t) => {
  const s = setup(t);
  let attempts = 0;
  const writer = createCfactoryWriter({ writeKeyFile: s.file, redactor: s.redactor,
    connectClient: async () => {
      if (++attempts === 1) throw new Error('connect refused');
      return { callTool: (request) => { s.calls.push(request); return reply(stageStarted); } };
    } });
  assert.equal((await writer.apply('plan_card', { card_key: 'FCT-9' }, before)).outcome, 'failed');
  assert.equal(s.calls.length, 0);
  assert.equal((await writer.apply('code_card', { card_key: 'FCT-9' }, before)).outcome, 'done (started)');
  assert.equal(attempts, 2);
  assert.equal(s.calls.length, 1);
});

test('never-allowed actions throw before any tool call', async (t) => {
  const s = setup(t);
  for (const action of ['import_cards', 'sync_card_github',
    'connect_git', 'set_credential', 'install_repository', 'cfactory_get_card', 'cfactory_delete_card']) {
    await assert.rejects(s.writer.apply(action, {}, before), /write-action-not-allowed/);
  }
  assert.equal(s.calls.length, 0);
});

test('key shape is checked and key never appears in output, errors or redaction', async (t) => {
  const s = setup(t, reply({ ...stageFailed, stage: { ...stageFailed.stage, reason: `failed ${KEY}` },
    card: { ...card, title: KEY } }));
  const result = await s.writer.apply('code_card', { card_key: 'FCT-9' }, before);
  assert.ok(!JSON.stringify(result).includes(KEY));
  assert.ok(!s.redactor.logSafe(`problem ${KEY}`).includes(KEY));
  assert.ok(!JSON.stringify(s.redactor.toModel({ value: KEY })).includes(KEY));
  await assert.rejects(s.writer.apply('import_cards', {}, before), (error) => !error.message.includes(KEY));
  fs.writeFileSync(s.file, 'invalid', { mode: 0o600 });
  assert.throws(() => createCfactoryWriter({ writeKeyFile: s.file, redactor: makeRedactor([]) }), /invalid-write-key/);
});

test('investigation writes: fixed tool names and arguments, write key only', async (t) => {
  const s = setup(t, (request) => reply(request.name === 'cfactory_investigate_card' ? { run_id: 'r1' } : { card_key: 'FCT-20' }));
  const limits = { minutes: 30, tokens: 2000000, turns: 200 };
  assert.equal((await s.writer.createInvestigationCard('why', 2)).card_key, 'FCT-20');
  assert.deepEqual(await s.writer.investigate('FCT-20', { request: 'why', sha: 'a'.repeat(40), test_command: null, limits }), { run_id: 'r1' });
  await s.writer.renewLease('FCT-20', 'r1');
  await s.writer.stopInvestigation('FCT-20', 'r1');
  assert.deepEqual(s.calls, [
    { name: 'cfactory_create_investigation_card', arguments: { request: 'why', repository_id: 2 } },
    { name: 'cfactory_investigate_card', arguments: { card_key: 'FCT-20', request: 'why', sha: 'a'.repeat(40), test_command: null, limits } },
    { name: 'cfactory_investigation_lease', arguments: { card_key: 'FCT-20', run_id: 'r1' } },
    { name: 'cfactory_investigation_stop', arguments: { card_key: 'FCT-20', run_id: 'r1' } },
  ]);
});

test('investigation writes: a refusal gives {error}; timeout and unparsable replies reject', async (t) => {
  assert.deepEqual(await setup(t, reply({ error: 'test_command_changed' })).writer.investigate('FCT-20', {}), { error: 'test_command_changed' });
  assert.deepEqual(await setup(t, { isError: true, content: [{ type: 'text', text: 'run_live' }] }).writer.renewLease('FCT-20', 'r1'), { error: 'run_live' });
  await assert.rejects(setup(t, () => new Promise(() => {})).writer.stopInvestigation('FCT-20', 'r1'), /write-timeout/);
  await assert.rejects(setup(t, { content: [{ type: 'text', text: '{bad' }] }).writer.stopInvestigation('FCT-20', 'r1'), /write-unparsable/);
});

test('an investigation write is never sent when the connection arrives after its timeout', async (t) => {
  const s = setup(t);
  let connect;
  const writer = createCfactoryWriter({ writeKeyFile: s.file, redactor: s.redactor,
    connectClient: () => new Promise((resolve) => { connect = resolve; }), timeoutMs: 5 });
  await assert.rejects(writer.investigate('FCT-20', {}), /write-timeout/);
  connect({ callTool: (request) => { s.calls.push(request); return reply({ run_id: 'r1' }); } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(s.calls.length, 0);
});

for (const [method, args] of [
  ['createInvestigationCard', ['why', 2]],
  ['investigate', ['FCT-20', { request: 'why' }]],
]) {
  test(`pre-send check for ${method} runs after the connection is ready`, async (t) => {
    const s = setup(t);
    let connect;
    const writer = createCfactoryWriter({ writeKeyFile: s.file, redactor: s.redactor,
      connectClient: () => new Promise(resolve => { connect = resolve; }) });
    let live = true;
    const check = t.mock.fn(() => live);
    const pending = writer[method](...args, check);
    await Promise.resolve();
    assert.equal(check.mock.callCount(), 0);
    live = false;
    connect({ callTool: () => { s.calls.push(method); return reply({}); } });
    const result = await pending;
    assert.equal(s.calls.length, 0);
    assert.deepEqual(result, { error: 'not-sent' });
    assert.equal(check.mock.callCount(), 1);
  });
}

test('pre-send check requires true and keeps the connection after refusing or throwing', async (t) => {
  const s = setup(t);
  const connectClient = t.mock.fn(() => ({
    callTool: request => { s.calls.push(request); return reply({ run_id: 'r1' }); },
  }));
  const writer = createCfactoryWriter({ writeKeyFile: s.file, redactor: s.redactor, connectClient });
  for (const check of [() => { throw new Error('check failed'); }, () => 1]) {
    const result = await writer.investigate('FCT-20', {}, check);
    assert.equal(s.calls.length, 0);
    assert.deepEqual(result, { error: 'not-sent' });
  }
  assert.deepEqual(await writer.investigate('FCT-20', {}, () => true), { run_id: 'r1' });
  assert.equal(s.calls.length, 1);
  assert.equal(connectClient.mock.callCount(), 1);
});

test('pre-send check is optional for lease and Stop requests', async (t) => {
  const s = setup(t, reply({}));
  await s.writer.renewLease('FCT-20', 'r1');
  await s.writer.stopInvestigation('FCT-20', 'r1');
  assert.deepEqual(s.calls.map(call => call.name), ['cfactory_investigation_lease', 'cfactory_investigation_stop']);
});

const description = '  first\n\tsecond  ';
const linked = { ...before, issue_ref: 'org/repo#5' };
const toolList = type => ({ tools: ['cfactory_update_card', 'cfactory_create_card'].map(name =>
  ({ name, inputSchema: { properties: { description: { type } } } })) });
const listDescriptions = async () => toolList(['string', 'null']);
const updateArgs = { card_key: before.card_key, description };
const createArgs = { title: 'New', repository_id: 2, description };
const local = { ...before, description };
const generated = '_Planned on the CFactory board as `FCT-9`._\n\n' + description;
const criteriaBody = generated + '\n\n## Acceptance Criteria\n\n- [ ] First\n- [ ] Second';

const creationTarget = { project: 'org/repo', provider: 'github', base_url: 'https://api.github.com', connection_id: 1 };
const verifiedCreation = { target: creationTarget, verify: async () => true };

test('description writes confirm exact card, issue and full visible body', async t => {
  for (const [action, args, prior, saved] of [
    ['create_card', createArgs, null, local],
    ['update_card', updateArgs, before, local],
    ['update_card', updateArgs, linked, { ...linked, description }],
    ['update_card', updateArgs, { ...linked, description }, { ...linked, description }],
    ['create_card', { ...createArgs, status: 'ready' }, null, { ...linked, description: generated }],
    ['create_card', { ...createArgs, status: 'ready', acceptance_criteria: ['First', 'Second'] }, null, { ...linked, description: criteriaBody }],
    ['update_card', updateArgs, { ...before, issue_create_attempt: 'pending', acceptance_criteria: ['First', 'Second'] },
      { ...linked, description: criteriaBody }],
    ['update_card', { ...updateArgs, acceptance_criteria: [] }, { ...card, tier: null, acceptance_criteria: ['Old'] }, { ...linked, description: generated }],
  ]) {
    const f = setup(t, reply(saved), listDescriptions);
    assert.equal((await f.writer.apply(action, args, prior, undefined, undefined, verifiedCreation)).outcome, 'done');
    assert.deepEqual(f.calls, [{ name: 'cfactory_' + action, arguments: args }]);
  }
});

test('missing or mismatched description confirmations are uncertain after one send', async t => {
  for (const [action, args, prior, saved] of [
    ...[undefined, null, description.trimEnd()].map(value => ['update_card', updateArgs, before, { ...local, description: value }]),
    ['update_card', updateArgs, before, { ...local, card_key: 'FCT-8' }],
    ['create_card', createArgs, null, { ...local, card_key: 'FCT-0' }],
    ['update_card', updateArgs, linked, { ...local, issue_ref: 'org/repo#6' }],
    ['update_card', updateArgs, linked, local],
    ...[description, generated + '!', generated.replace(description, 'other'), criteriaBody.replace('- [ ] First', '- First')]
      .map(value => ['create_card', { ...createArgs, status: 'ready', acceptance_criteria: ['First', 'Second'] }, null, { ...linked, description: value }]),
  ]) {
    const f = setup(t, reply(saved), listDescriptions);
    const result = await f.writer.apply(action, args, prior, undefined, undefined, verifiedCreation);
    assert.equal(result.outcome, 'uncertain');
    assert.match(result.detail, /description save is unconfirmed.*card and any linked issue/);
    assert.equal(f.calls.length, 1);
  }
});

test('description discovery must advertise the right tool and string type', async t => {
  const unsupported = 'description-unsupported';
  for (const [list, reason] of [
    [undefined], [async () => { throw Error(); }],
    [async () => ({ tools: [] }), unsupported],
    [async () => ({ tools: [{ name: 'cfactory_create_card', inputSchema: { properties: { description: { type: 'string' } } } }] }), unsupported],
    [async () => toolList('integer'), unsupported],
  ]) {
    const f = setup(t, reply(local), list);
    const result = await f.writer.apply('update_card', updateArgs, before);
    assert.equal(result.outcome, 'failed');
    assert.equal(result.reason, reason);
    assert.deepEqual(f.calls, []);
  }
});

test('discovery resolving after timeout cannot dispatch a description write', async t => {
  let resolve;
  const f = setup(t, reply(local), () => new Promise(r => { resolve = r; }));
  assert.equal((await f.writer.apply('update_card', updateArgs, before)).outcome, 'failed');
  resolve(await listDescriptions());
  await new Promise(r => setImmediate(r));
  assert.deepEqual(f.calls, []);
});

test('description write reports typed refusals, card-only persistence and ambiguous sends', async t => {
  for (const [response, outcome, reason, message] of [
    [reply({ error: 'provider detail', reason: 'description_conflict' }), 'refused', 'description_conflict', /fresh proposal/],
    [reply({ error: 'provider detail', reason: 'description_not_saved' }), 'failed', 'description_not_saved', /could not be saved/],
    [reply({ ...local, github_sync_error: 'provider detail' }), 'done', undefined, /card description was saved.*sync reported an error/],
    [{ content: [] }, 'uncertain', undefined, /description save is unconfirmed/],
    [() => { throw Error('lost response'); }, 'uncertain', undefined, /description save is unconfirmed/],
  ]) {
    const f = setup(t, response, listDescriptions);
    const result = await f.writer.apply('update_card', updateArgs, before, undefined, undefined, verifiedCreation);
    assert.equal(result.outcome, outcome);
    assert.equal(result.reason, reason);
    assert.match(result.detail, message);
    assert.ok(!result.detail.includes('provider detail'));
    assert.equal(f.calls.length, 1);
  }
});

test('discovery crossing the original deadline refuses before the timer fires', async t => {
  let now = 1000;
  t.mock.method(Date, 'now', () => now);
  const f = setup(t, reply(local), () => {
    now += 21;
    return toolList('string');
  });
  assert.equal((await f.writer.apply('update_card', updateArgs, before)).outcome, 'failed');
  assert.deepEqual(f.calls, []);
});

test('re-review: an otherwise exact issue-creating reply from another project is uncertain', async t => {
  const f = setup(t, reply({ ...linked, issue_ref: 'foreign/repo#5', description: generated }), listDescriptions);
  const result = await f.writer.apply('create_card', { ...createArgs, status: 'ready' }, null, undefined, undefined, verifiedCreation);
  assert.equal(result.outcome, 'uncertain');
  assert.equal(f.calls.length, 1);
});

test('re-review: issue creation destination is checked after discovery, before sending', async t => {
  let discovered = false;
  const f = setup(t, reply(local), async () => { discovered = true; return listDescriptions(); });
  const result = await f.writer.apply('create_card', { ...createArgs, status: 'ready' }, null, undefined, undefined,
    { target: creationTarget, verify: async () => { assert.ok(discovered); return false; } });
  assert.equal(f.calls.length, 0);
  assert.equal(result.outcome, 'refused');
});

test('normalised description: the writer key registered on the shared redactor is checked too', t => {
  const { redactor } = setup(t);
  const { previewableText } = require('../src/actions/allowlist.js');
  assert.equal(previewableText(KEY.split('').join(' '), redactor), false);
});


test('a failed post-connect binding read is a confirmed pre-send refusal', async t => {
  const s = setup(t);
  const result = await s.writer.apply('create_card', { title: 'Title', status: 'backlog' }, null,
    () => ({ ok: true }), async () => { throw new Error('binding unavailable'); });
  assert.equal(result.outcome, 'refused');
  assert.deepEqual(s.calls, []);
});

test('merge: an issue-creating description write needs both the binding and the creation target', async t => {
  const args = { ...createArgs, status: 'ready' };
  for (const [binding, verified, outcome, reason] of [
    [false, true, 'refused', undefined],
    [true, false, 'refused', 'destination-changed'],
    [true, true, 'done', undefined],
  ]) {
    const f = setup(t, reply({ ...linked, description: generated }), listDescriptions);
    const result = await f.writer.apply('create_card', args, null, () => ({ ok: true }), async () => binding,
      { target: creationTarget, verify: async () => verified });
    assert.equal(result.outcome, outcome);
    assert.equal(result.reason, reason);
    assert.equal(f.calls.length, outcome === 'done' ? 1 : 0);
  }
});

const RUN = '8ab849cf-36c9-4ec4-9d4e-b6fa3d112e99';
const item = (stage, extra = {}) => ({ stage, run_id: RUN, revision: 3, repository_id: 2, status: 'dispatched', ...extra });
const run = (stage) => ({ stage, run_id: RUN, repository_id: 2 });
const started = (...stages) => ({ card_key: 'FCT-9', runs: stages.map(run) });

test('started lists the receipted attempts, or null when they are unknown', async (t) => {
  const staged = (dispatch_receipt) => ({ ...stageStarted, dispatch_receipt });
  for (const [name, action, args, value, expected] of [
    ['code_card', 'code_card', { card_key: 'FCT-9' }, staged([item('code')]), started('code')],
    ['run_card three stages', 'run_card', { card_key: 'FCT-9' },
      staged([item('plan'), item('code', { status: 'queued' }), item('test')]), started('plan', 'code', 'test')],
    ['create_card takes the reply key', 'create_card', { title: 'x' }, { ...card, dispatch_receipt: [item('code')] }, started('code')],
    ['error with a receipt', 'code_card', { card_key: 'FCT-9' }, { ...refused, dispatch_receipt: [item('code')] }, started('code')],
    ['internal error with a receipt', 'code_card', { card_key: 'FCT-9' }, { error: 'Internal error', dispatch_receipt: [item('code')] }, started('code')],
    ['null receipt', 'code_card', { card_key: 'FCT-9' }, staged(null), started()],
    ['refusal without the key', 'code_card', { card_key: 'FCT-9' }, refused, started()],
    ['create_card refusal', 'create_card', { title: 'x' }, refused, { card_key: null, runs: [] }],
    ['internal error without the key', 'code_card', { card_key: 'FCT-9' }, { error: 'Internal error' }, null],
    ['success without the key', 'code_card', { card_key: 'FCT-9' }, stageStarted, null],
    ['not an array', 'code_card', { card_key: 'FCT-9' }, staged({}), null],
    ['unknown stage', 'code_card', { card_key: 'FCT-9' }, staged([item('deploy')]), null],
    ['stage twice', 'code_card', { card_key: 'FCT-9' }, staged([item('code'), item('code')]), null],
    ['bad run_id', 'code_card', { card_key: 'FCT-9' }, staged([item('code', { run_id: 'x' })]), null],
    ['bad revision', 'code_card', { card_key: 'FCT-9' }, staged([item('code', { revision: 0 })]), null],
    ['bad repository', 'code_card', { card_key: 'FCT-9' }, staged([item('code', { repository_id: '2' })]), null],
    ['bad status', 'code_card', { card_key: 'FCT-9' }, staged([item('code', { status: 'done' })]), null],
    ['one bad item', 'run_card', { card_key: 'FCT-9' }, staged([item('plan'), null]), null],
    ['another card', 'code_card', { card_key: 'FCT-8' }, staged([item('code')]), null],
    ['runs without a card key', 'create_card', { title: 'x' }, { dispatch_receipt: [item('code')] }, null],
  ]) {
    const s = setup(t, reply(value));
    assert.deepEqual((await s.writer.apply(action, args, before)).started, expected, name);
  }
});

test('started is null after a lost reply and absent before the send and on stop', async (t) => {
  for (const response of [{ isError: true, content: [] }, { content: [{ type: 'text', text: 'x' }] }, reply([1]),
    () => { throw new Error('gone'); }]) {
    const s = setup(t, response);
    assert.equal((await s.writer.apply('code_card', { card_key: 'FCT-9' }, before)).started, null);
  }
  const s = setup(t);
  const refusedLocally = await s.writer.apply('code_card', { card_key: 'FCT-9' }, before, () => ({ ok: false, reason: 'x' }));
  assert.equal('started' in refusedLocally, false);
  const stop = setup(t, reply(stopped), listStop);
  assert.equal('started' in await stop.writer.apply('stop_stage', stopArgs), false);
});

test('delete sends only the card key once and reports the confirmed delete', async (t) => {
  const s = setup(t, reply({ card_key: 'FCT-9', deleted: true }));
  const result = await s.writer.apply('delete_card', { card_key: 'FCT-9' }, before);
  assert.deepEqual(s.calls, [{ name: 'cfactory_delete_card', arguments: { card_key: 'FCT-9' } }]);
  assert.deepEqual(result, { outcome: 'done', detail: 'Card deleted.', card: null });
});

test('a delete is never done unless CFactory confirms it for that key', async (t) => {
  const failed = [{ error: 'card not found' }, { error: 'forbidden', card_key: 'FCT-9', deleted: true }];
  const uncertain = [{ card_key: 'FCT-8', deleted: true }, { card_key: 'FCT-9', deleted: 'true' }, { card_key: 'FCT-9' },
    { deleted: true }, { error: 'Internal error' }, {}, []];
  const cases = [...failed.map((value) => [reply(value), 'failed']), ...uncertain.map((value) => [reply(value), 'uncertain']),
    [{ isError: true, content: [{ type: 'text', text: '{"card_key":"FCT-9","deleted":true}' }] }, 'uncertain'],
    [{ content: [{ type: 'text', text: 'deleted' }] }, 'uncertain'],
    [() => new Promise(() => {}), 'uncertain']];
  for (const [response, outcome] of cases) {
    const s = setup(t, response);
    const result = await s.writer.apply('delete_card', { card_key: 'FCT-9' }, before);
    assert.equal(result.outcome, outcome, JSON.stringify(response));
    assert.equal(result.card, null);
    assert.equal(s.calls.length, 1);
  }
});

const listAgent = (type = 'string') => async () => ({ tools: ['cfactory_run_card', 'cfactory_code_card']
  .map((name) => ({ name, inputSchema: { properties: { agent: { type } } } })) });
const stagedAgent = (stage) => reply({ stage: { dispatched: true, ok: true, stage: 'code', ...stage }, card });
const build = async (t, stage, action = 'code_card') =>
  setup(t, stagedAgent(stage), listAgent()).writer.apply(action, { card_key: 'FCT-9', agent: 'codex' }, before);

test('an agent is sent only to a CFactory whose tool lists it', async (t) => {
  for (const action of ['run_card', 'code_card']) {
    for (const listTools of [async () => ({ tools: [] }), listAgent(null), listAgent('number'),
      async () => ({ tools: [{ name: `cfactory_${action}`, inputSchema: { properties: {} } }] })]) {
      const s = setup(t, stagedAgent({ agent_used: 'codex' }), listTools);
      const result = await s.writer.apply(action, { card_key: 'FCT-9', agent: 'codex' }, before);
      assert.deepEqual([result.outcome, result.reason, result.detail, result.card], ['failed', 'agent-unsupported',
        'This CFactory cannot choose a coding agent. Nothing was sent.', null]);
      assert.deepEqual(s.calls, []);
    }
    for (const type of ['string', ['string', 'null']]) {
      const s = setup(t, stagedAgent({ agent_used: 'codex' }), listAgent(type));
      const result = await s.writer.apply(action, { card_key: 'FCT-9', agent: 'codex' }, before);
      assert.deepEqual(s.calls, [{ name: `cfactory_${action}`, arguments: { card_key: 'FCT-9', agent: 'codex' } }]);
      assert.deepEqual([result.outcome, result.detail, result.agentUnused], ['done (started)', 'Work started.', undefined]);
    }
  }
});

test('an unused or unconfirmed agent is said, with the outcome unchanged', async (t) => {
  const unconfirmed = 'A build started, but CFactory did not confirm Codex. Check the board.';
  const other = 'CFactory did not confirm Codex. Check the board.';
  const cases = [
    [{ agent_used: 'claude' }, `${unconfirmed} It reports claude.`],
    [{}, unconfirmed],
    [{ agent_used: 'gpt' }, unconfirmed],
    [{ agent_used: 'constructor' }, unconfirmed],
    [{ agent_used: 'toString' }, unconfirmed],
    [{ agent_used: '__proto__' }, unconfirmed],
    [{ agent_used: 'codex', warnings: ['agent codex ignored: no login'] }, unconfirmed],
    [{ stage: undefined }, other],
    [{ stage: 'deploy' }, other],
    [{ stage: 'test' }, other, 'run_card'],
    [{ stage: 'plan' }, other, 'code_card'],
    [{ stage: 'plan', warnings: ['agent codex ignored'] }, other, 'run_card'],
  ];
  for (const [stage, detail, action] of cases) {
    const result = await build(t, stage, action);
    assert.deepEqual([result.outcome, result.agentUnused, result.detail], ['done (started)', true, detail], JSON.stringify(stage));
  }
  const skipped = await build(t, { dispatched: false, reason: 'already dispatched' });
  assert.deepEqual([skipped.outcome, skipped.agentUnused, skipped.detail],
    ['already done', true, 'Nothing new was started, so Codex was not used.']);
  const plan = await build(t, { stage: 'plan', warnings: ['stage was skipped'] }, 'run_card');
  assert.deepEqual([plan.agentUnused, plan.detail], [undefined, 'Work started.']);
  const failed = await build(t, { ok: false, dispatched: false, reason: 'dispatch failed' });
  assert.deepEqual([failed.outcome, failed.agentUnused, failed.detail], ['failed', undefined, 'dispatch failed']);
});

test('CFactory refusing the agent fails with its reason', async (t) => {
  for (const reason of ['agent_unavailable', 'invalid_agent']) {
    const s = setup(t, reply({ error: `refused: ${reason}`, reason }), listAgent());
    const result = await s.writer.apply('code_card', { card_key: 'FCT-9', agent: 'codex' }, before);
    assert.deepEqual([result.outcome, result.detail, result.agentUnused], ['failed', `refused: ${reason}`, undefined]);
  }
});

const commentArgs = { repository_id: 2, card_key: 'FCT-9', issue_ref: 'owner/repo#5', body: 'The build is red.\nPlease look.' };
const commentTool = 'cfactory_add_card_comment';
const listComment = async () => ({ tools: [{ name: commentTool }] });
const unsure = { outcome: 'uncertain', detail: 'The comment may have been posted. Check the issue before asking again.', card: null, started: null };

test('a comment is sent once with its exact arguments and classified', async t => {
  const posted = { outcome: 'posted', card_key: 'FCT-9', issue_ref: 'owner/repo#5', comment_id: 7 };
  for (const [response, expected] of [
    [reply(posted), { outcome: 'done', detail: 'Comment added.', card: null, started: null }],
    [reply({ error: 'The card does not belong to this repository' }),
      { outcome: 'failed', detail: 'The card does not belong to this repository', card: null, started: null }],
    [reply({ error: 'Internal error' }), unsure],
    [reply({ ...posted, card_key: 'FCT-8' }), unsure],
    [reply({ ...posted, issue_ref: 'owner/repo#6' }), unsure],
    [reply({ ...posted, comment_id: undefined }), unsure],
    [reply([posted]), unsure],
    [{ content: [{ type: 'text', text: 'not json' }] }, unsure],
    [{ ...reply(posted), isError: true }, unsure],
    [() => { throw new Error('The comment may have been posted'); }, unsure],
    [() => new Promise(() => {}), unsure],
  ]) {
    const s = setup(t, response, listComment);
    assert.deepEqual(await s.writer.apply('comment_card', commentArgs), expected);
    assert.equal(s.calls.length, 1);
    assert.deepEqual(s.calls[0], { name: commentTool, arguments: commentArgs });
  }
});

test('without the comment tool nothing is sent', async t => {
  const s = setup(t, reply({}), async () => ({ tools: [{ name: stopTool }] }));
  assert.deepEqual(await s.writer.apply('comment_card', commentArgs),
    { outcome: 'failed', detail: 'CFactory cannot add a comment here. Nothing was sent.', card: null });
  assert.deepEqual(s.calls, []);
});

// #218: change a waiting plan
const planArgs = { repository_id: 2, card_key: 'FCT-9', run_id: '8ab849cf-36c9-4ec4-9d4e-b6fa3d112e99', expected_revision: 3,
  expected_version: 'v1', description: 'Card text\n\nRequested plan change: add a step' };
const planTool = 'cfactory_revise_plan';
const listPlan = async () => ({ tools: [{ name: planTool }] });
const revised = { repository_id: 2, card_key: 'FCT-9', stage: 'plan', run_id: planArgs.run_id, revision: 5, outcome: 'revised', reason: null,
  card_updated: true, version: 'v2' };
const planAnswer = (outcome, more = {}) => ({ outcome, card: null, started: null, ...more });
const sorry = "I'm not sure the plan was changed. Read the plan again before asking once more.";
const mayHave = planAnswer('uncertain', { detail: `${sorry} The card or its issue may have changed.` });

test('#218: a plan change is sent once with its exact arguments and classified', async (t) => {
  for (const [response, expected] of [
    [reply(revised), planAnswer('done')],
    [reply({ ...revised, outcome: 'refused', reason: 'not_waiting', card_updated: false, detail: 'provider text' }), planAnswer('refused', { reason: 'not_waiting' })],
    [reply({ ...revised, outcome: 'refused', reason: 'provider text', card_updated: false }), planAnswer('refused', { reason: undefined })],
    [reply({ ...revised, outcome: 'card_only', reason: 'plan_mismatch' }), planAnswer('card only')],
    [reply({ ...revised, outcome: 'unconfirmed', card_updated: true, detail: 'provider text' }), planAnswer('uncertain', { detail: `${sorry} The card has the new text.` })],
    [reply({ ...revised, outcome: 'unconfirmed', card_updated: null }), mayHave],
    ...[['revised', false], ['revised', null], ['revised'], ['refused', true], ['refused', null], ['refused'], ['card_only', false], ['card_only', null], ['card_only'],
      ['unconfirmed'], ['unconfirmed', false], ['other', true]].map(([outcome, card_updated]) => [reply({ ...revised, outcome, card_updated }), mayHave]),
    ...[{ card_key: 'FCT-8' }, { repository_id: 3 }, { run_id: 'other' }, { stage: 'code' }, { error: 'no card' }, { error: 'Internal error' }]
      .map((over) => [reply({ ...revised, ...over }), mayHave]),
    [reply([revised]), mayHave], [reply(null), mayHave], [{ content: [{ type: 'text', text: 'not json' }] }, mayHave],
    [{ ...reply(revised), isError: true }, mayHave], [() => { throw new Error('lost'); }, mayHave], [() => new Promise(() => {}), mayHave],
  ]) {
    const s = setup(t, response, listPlan);
    assert.deepEqual(await s.writer.apply('revise_plan', planArgs), expected);
    assert.deepEqual(s.calls, [{ name: planTool, arguments: planArgs }]);
  }
});

test('#218: only a plan change waits longer, and only for its answer', async (t) => {
  const late = (value) => () => new Promise((resolve) => setTimeout(resolve, 60, reply(value)));
  const s = setup(t, late(revised), listPlan, 2000);
  assert.equal((await s.writer.apply('revise_plan', planArgs)).outcome, 'done');
  assert.ok(s.options[0].timeout > 2000, 'the client must not give up first');
  const other = setup(t, late(card), listPlan, 2000);
  assert.equal((await other.writer.apply('update_card', { card_key: 'FCT-9', title: 'a' }, before)).outcome, 'uncertain');
  const slow = setup(t, reply(revised), () => new Promise((resolve) => setTimeout(resolve, 60, { tools: [{ name: planTool }] })), 2000);
  assert.deepEqual(await slow.writer.apply('revise_plan', planArgs), { outcome: 'failed', detail: 'Nothing was sent.', card: null });
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.deepEqual(slow.calls, []);
});

test('#218: a plan change without the tool, or after its proposal ended, sends nothing', async (t) => {
  const s = setup(t, reply(revised), async () => ({ tools: [{ name: stopTool }] }));
  assert.deepEqual(await s.writer.apply('revise_plan', planArgs),
    { outcome: 'failed', detail: 'CFactory cannot change a plan here. Nothing was sent.', card: null });
  const ended = setup(t, reply(revised), listPlan);
  assert.deepEqual(await ended.writer.apply('revise_plan', planArgs, undefined, () => ({ ok: false, reason: 'proposal-expired' })),
    { outcome: 'refused', reason: 'proposal-expired' });
  assert.deepEqual([...s.calls, ...ended.calls], []);
});
