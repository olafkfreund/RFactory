'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRedactor } = require('@rfactory/core/src/redact.js');
const { createActionManager } = require('../actions.js');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { hashPayload } = require('@rfactory/core/src/actions/allowlist.js');

const KEY = 'cfk_abcdefghijklmnopqrstuvwx';
const deferred = () => { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };

function setup(options = {}) {
  const clock = { t: Date.parse('2026-11-17T12:00:00Z'), now() { return this.t; } };
  const card = { card_key: 'FCT-9', title: 'Card', tier: 'low', status: 'backlog',
    updated_at: '2026-11-17T11:00:00Z', repository_id: 1, stage_runs: {} };
  const entries = [], events = [], calls = [];
  const redactor = makeRedactor([KEY, ...(options.secrets || [])]);
  const record = { append: async (entry) => { if (options.append) await options.append(entry);
    entries.push(redactor.logSafe(entry)); }, unfinished: () => options.unfinished || [] };
  const readSource = { snapshot: async () => ({ items: [{ id: 'FCT-9' }] }),
    getCard: options.getCard || (async () => ({ card, inRepository: true })) };
  const brain = { propose: options.propose || (async () => ({ action: 'move_card', args: { card_key: 'FCT-9', status: 'ready' } })) };
  const writer = options.writer || { apply: async (...args) => { calls.push(args); return options.result || { outcome: 'done (started)', detail: 'Work started.', card }; } };
  const manager = createActionManager({ readSource, writer, brain, record, redactor, clock,
    grants: options.grants, scope: { ...(options.stageStop !== undefined ? { stage_stop_enabled: options.stageStop } : {}),
      agreed_card_details_enabled: options.agreedDetails, projects: options.projects, agreed_items_enabled: options.agreed, notes_enabled: options.agreed, elevated_builds_enabled: options.elevated, writes_enabled: options.writesEnabled ?? true, source: { repository_id: 1 } }, roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com,admin@example.com', RFACTORY_APPROVERS: 'owner@example.com', RFACTORY_ADMINS: 'admin@example.com' }),
    enabled: options.enabled ?? true, rebind: options.rebind, closePulls: options.closePulls });
  manager.subscribe((event) => events.push(event));
  return { manager, card, clock, entries, events, calls, record, writer, readSource };
}

const binding = { projectId: 'project-a', name: 'Project A', repositories: [
  { id: 1, path: 'owner/first' }, { id: 2, path: 'owner/second' },
] };
const projectView = (f, repositoryId = 1) => ({ snapshot: f.readSource.snapshot,
  getCard: async () => ({ card: f.card, repositoryId, inRepository: true }) });

async function proposal(f) {
  const response = await f.manager.request('move FCT-9', 'Someone');
  assert.equal(response.status, 202);
  return response.action;
}
const approve = (f, action, email = 'owner@example.com', hash = action.hash) => f.manager.approve(action.id, email, hash);

for (const source of ['page', 'cli']) {
  test(`action approval records the ${source} decision`, async () => {
    const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { projectId: 'project-a' });
    const p = await proposal(f);
    assert.equal((await f.manager.approve(p.id, ' OWNER@example.com ', p.hash, source)).status, 200);
    const row = f.entries.find((e) => e.state === 'approved');
    assert.deepEqual([row.source, row.decision, row.approved_by, row.id, row.hash, row.project_id],
      [source, 'approve', 'owner@example.com', p.id, p.hash, 'project-a']);
  });
}

const stopRun = { run_id: '12345678-abcd-4abc-8abc-123456789abc', revision: 2, repository_id: 1,
  status: 'dispatched', service: 'tfactory' };
const stopProposal = { action: 'stop_stage', args: { card_key: 'FCT-9', stage: 'test' } };
const submitStop = (f, proposal = stopProposal) => f.manager.submit(proposal, 'Caller', {
  generation: 1, snapshotKeys: new Set(['FCT-9']), defaultRepositoryOnly: false, stageStop: true,
});

test('stop approval rejects a replaced run', async () => {
  const f = setup({ stageStop: true });
  await f.manager.recover();
  await f.manager.startCall(1);
  f.card.stage_runs.test = { ...stopRun };
  const result = await submitStop(f);
  assert.equal(result.status, 202);
  assert.equal(result.action.stop.run_id, stopRun.run_id);
  f.card.stage_runs.test.run_id = '87654321-abcd-4abc-8abc-123456789abc';
  const approved = await approve(f, result.action);
  assert.equal(approved.status, 409);
  assert.equal(approved.text, 'That run has changed or finished. Nothing was stopped.');
  assert.deepEqual(f.calls, []);
});

async function stopFixture(options = {}, project = false) {
  const f = setup({ stageStop: true, result: { outcome: 'stopped' }, rebind: async () => binding, ...options });
  f.card.stage_runs.test = { ...stopRun };
  await f.manager.recover();
  await f.manager.startCall(1, project ? { binding, view: projectView(f) } : undefined);
  return f;
}

function assertStopSpeech(f, text, generation = 1) {
  assert.deepEqual(f.events.filter(event => event.type === 'action-result').at(-1),
    { type: 'action-result', action: { text, generation }, generation });
}

function stopTimers(clock) {
  const pending = [];
  clock.setTimeout = (fn, ms) => {
    const timer = { fn, ms };
    pending.push(timer);
    return timer;
  };
  clock.clearTimeout = timer => {
    const index = pending.indexOf(timer);
    if (index !== -1) pending.splice(index, 1);
  };
  return { pending, fire(elapsed = 10000) {
    const timer = pending.shift();
    assert.equal(timer?.ms, 10000);
    clock.t += elapsed;
    return timer.fn();
  } };
}

test('accepted stop is confirmed once when the same run reads stopped', async () => {
  for (const repositoryId of [undefined, 2]) {
    const f = setup({ stageStop: true, rebind: async () => binding,
      result: { outcome: 'stop accepted', reason: 'upstream_unconfirmed' } });
    const timers = stopTimers(f.clock);
    f.card.repository_id = repositoryId ?? 1;
    f.card.stage_runs.test = { ...stopRun, repository_id: f.card.repository_id };
    await f.manager.recover();
    await f.manager.startCall(1, repositoryId === undefined ? undefined : { binding, view: projectView(f, repositoryId) });
    const { action } = await submitStop(f);
    const accepted = await approve(f, action);
    assert.equal(accepted.action.state, 'stop accepted');
    assertStopSpeech(f, "The stop of FCT-9's tests was accepted, but it is not confirmed yet. The service did not confirm the stop. Later stages are held. Check the board.");
    assert.deepEqual(timers.pending.map(timer => timer.ms), [10000]);
    const { length: eventCount } = f.events;
    const { length: rowCount } = f.entries;

    Object.assign(f.card.stage_runs.test, { status: 'stopping', revision: 3 });
    await timers.fire();
    assert.equal(f.entries.length, rowCount);
    assert.equal(f.events.length, eventCount);
    assert.deepEqual(timers.pending.map(timer => timer.ms), [10000]);

    Object.assign(f.card.stage_runs.test, { status: 'stopped', revision: 4 });
    await timers.fire();
    const detail = "FCT-9's tests was stopped. Later stages are held.";
    const { reason, ...acceptedItem } = accepted.action;
    assert.equal(reason, 'upstream_unconfirmed');
    const item = { ...acceptedItem, state: 'stopped', detail };
    assert.deepEqual(f.entries.slice(rowCount), [item]);
    assert.deepEqual(f.manager.list().history.filter(row => row.id === action.id), [item]);
    assert.deepEqual(f.events.slice(eventCount), [
      { type: 'action-updated', action: item, generation: 1 },
      { type: 'action-result', action: { generation: 1, text: detail }, generation: 1 },
    ]);
    assert.equal(f.calls.length, 1);
    assert.deepEqual(timers.pending, []);
  }
});

async function stopConfirmationFixture(options) {
  const f = await stopFixture({ result: { outcome: 'stop accepted' }, ...options });
  f.timers = stopTimers(f.clock);
  f.reads = [];
  f.readCard = () => ({ card: f.card, inRepository: true });
  f.readSource.getCard = async key => {
    f.reads.push(key);
    return f.readCard();
  };
  return f;
}

async function acceptStop(f) {
  const { action } = await submitStop(f);
  const { action: item } = await approve(f, action);
  assert.equal(item.state, 'stop accepted');
  assert.deepEqual(f.timers.pending.map(timer => timer.ms), [10000]);
  return item;
}

test('stop confirmation ends silently when the read no longer shows the same stopping or stopped attempt', async t => {
  for (const [name, change] of [
    ['another run', found => { found.card.stage_runs.test.run_id = '87654321-abcd-4abc-8abc-123456789abc'; }],
    ['missing run', found => { delete found.card.stage_runs.test; }],
    ['another card', found => { found.card.card_key = 'FCT-10'; }],
    ['another view repository', found => { found.repositoryId = 2; }],
    ['another run repository', found => { found.card.stage_runs.test.repository_id = 2; }],
    ['another service', found => { found.card.stage_runs.test.service = 'pfactory'; }],
    ['done', found => { found.card.stage_runs.test.status = 'done'; }],
    ['out of repository', found => { Object.assign(found, { inRepository: false, card: null }); }],
  ]) await t.test(name, async () => {
    const f = await stopConfirmationFixture();
    const accepted = await acceptStop(f);
    const counts = [f.entries.length, f.events.length, f.reads.length];
    f.card.stage_runs.test.status = 'stopped';
    const found = f.readCard();
    change(found);
    f.readCard = () => found;
    await f.timers.fire();
    assert.deepEqual([f.entries.length, f.events.length, f.reads.length], [counts[0], counts[1], counts[2] + 1]);
    assert.deepEqual(f.entries.at(-1), accepted);
    assert.deepEqual(f.timers.pending, []);
  });
});

test('stop confirmation retries a thrown read and a returned error before confirming', async () => {
  const f = await stopConfirmationFixture();
  await acceptStop(f);
  const readCount = f.reads.length;
  const eventCount = f.events.length;
  const rowCount = f.entries.length;
  const readCard = f.readCard;
  f.readCard = () => { throw new Error('read failed'); };
  await f.timers.fire();
  f.readCard = () => ({ error: 'read failed' });
  await f.timers.fire();
  assert.equal(f.entries.length, rowCount);
  assert.equal(f.events.length, eventCount);
  f.card.stage_runs.test.status = 'stopped';
  f.readCard = readCard;
  await f.timers.fire();
  assert.deepEqual(f.reads.slice(readCount), ['FCT-9', 'FCT-9', 'FCT-9']);
  assert.equal(f.entries.at(-1).state, 'stopped');
  assertStopSpeech(f, "FCT-9's tests was stopped. Later stages are held.");
  assert.deepEqual(f.timers.pending, []);
});

test('stop confirmation ends after twelve stopping reads', async () => {
  const f = await stopConfirmationFixture();
  const accepted = await acceptStop(f);
  const readCount = f.reads.length;
  const rowCount = f.entries.length;
  const eventCount = f.events.length;
  f.card.stage_runs.test.status = 'stopping';
  for (let i = 0; i < 12; i++) {
    assert.equal(f.timers.pending.length, 1);
    await f.timers.fire();
  }
  assert.deepEqual(f.reads.slice(readCount), Array(12).fill('FCT-9'));
  assert.equal(f.entries.length, rowCount);
  assert.equal(f.events.length, eventCount);
  assert.deepEqual(f.entries.at(-1), accepted);
  assert.deepEqual(f.timers.pending, []);
});

test('stop confirmation ignores a late read and starts no read on a late timer', async t => {
  for (const late of ['read', 'timer']) await t.test(late, async () => {
    const f = await stopConfirmationFixture();
    const accepted = await acceptStop(f);
    const readCount = f.reads.length;
    const rowCount = f.entries.length;
    const eventCount = f.events.length;
    f.card.stage_runs.test.status = 'stopped';
    if (late === 'read') {
      const result = f.readCard();
      const read = deferred();
      f.readCard = () => read.promise;
      const tick = f.timers.fire(130000);
      assert.equal(f.reads.length, readCount + 1);
      assert.deepEqual(f.timers.pending, []);
      f.clock.t++;
      read.resolve(result);
      await tick;
    } else {
      await f.timers.fire(130001);
      assert.equal(f.reads.length, readCount);
    }
    assert.equal(f.entries.length, rowCount);
    assert.equal(f.events.length, eventCount);
    assert.deepEqual(f.entries.at(-1), accepted);
    assert.deepEqual(f.timers.pending, []);
  });
});

test('a rejected stopped record write leaves the accepted stop in history and emits nothing', async () => {
  let attempts = 0;
  const f = await stopConfirmationFixture({ append: async row => {
    if (row.state !== 'stopped') return;
    attempts++;
    throw new Error('append failed');
  } });
  const accepted = await acceptStop(f);
  const eventCount = f.events.length;
  f.card.stage_runs.test.status = 'stopped';
  await f.timers.fire();
  assert.equal(attempts, 1);
  assert.deepEqual(f.entries.at(-1), accepted);
  assert.deepEqual(f.manager.list().history, [accepted]);
  assert.equal(f.events.length, eventCount);
  assert.deepEqual(f.timers.pending, []);
});

test('ending or replacing a call cancels stop confirmation', async t => {
  for (const change of ['endCall', 'startCall']) {
    for (const phase of ['timer', 'read', 'append']) await t.test(`${change} during ${phase}`, async () => {
      const entered = deferred(), release = deferred();
      const f = await stopConfirmationFixture({ append: async row => {
        if (phase !== 'append' || row.state !== 'stopped') return;
        entered.resolve();
        await release.promise;
      } });
      const accepted = await acceptStop(f);
      const eventCount = f.events.length;
      const rowCount = f.entries.length;
      const readCount = f.reads.length;
      f.card.stage_runs.test.status = 'stopped';
      if (phase === 'read') {
        const result = f.readCard();
        f.readCard = () => { entered.resolve(); return release.promise.then(() => result); };
      }
      const tick = phase === 'timer' ? undefined : f.timers.fire();
      if (tick) {
        await entered.promise;
        assert.deepEqual(f.timers.pending, []);
      }
      await f.manager[change](2);
      assert.deepEqual(f.timers.pending, []);
      release.resolve();
      await tick;
      assert.equal(f.events.length, eventCount);
      assert.equal(f.reads.length, readCount + (phase === 'timer' ? 0 : 1));
      assert.equal(f.entries.length, rowCount + (phase === 'append' ? 1 : 0));
      assert.equal(f.entries.at(-1).state, phase === 'append' ? 'stopped' : 'stop accepted');
      assert.deepEqual(f.timers.pending, []);
      if (change === 'endCall') {
        assert.deepEqual(f.manager.list().history, [accepted]);
        await f.manager.startCall(2);
      }
      assert.equal(f.manager.list().history.some(row => row.id === accepted.id), false);
    });
    await t.test(`${change} during stop dispatch`, async () => {
      const sent = deferred(), result = deferred();
      const f = await stopConfirmationFixture({ writer: { apply: () => { sent.resolve(); return result.promise; } } });
      const { action } = await submitStop(f);
      const approval = approve(f, action);
      await sent.promise;
      await f.manager[change](2);
      result.resolve({ outcome: 'stop accepted' });
      assert.equal((await approval).action.state, 'stop accepted');
      assert.deepEqual(f.timers.pending, []);
    });
  }
});

test('stop outcomes other than accepted leave no confirmation timer', async () => {
  for (const [outcome, reason] of [['stopped'], ['refused', 'stop_in_progress'], ['failed'], ['uncertain'], ['expired']]) {
    const f = await stopConfirmationFixture({ result: { outcome, reason } });
    const { action } = await submitStop(f);
    if (outcome === 'expired') f.clock.t = Date.parse(action.expires_at);
    await approve(f, action);
    assert.equal(f.entries.at(-1).state, outcome);
    assert.deepEqual(f.timers.pending, []);
    assert.equal(f.calls.length, outcome === 'expired' ? 0 : 1);
  }
});

test('two accepted stops in the same call are confirmed independently once each', async () => {
  const f = await stopConfirmationFixture();
  f.card.stage_runs.plan = { ...stopRun, service: 'pfactory', run_id: '87654321-abcd-4abc-8abc-123456789abc' };
  const tests = await acceptStop(f);
  const { action: plan } = await submitStop(f, { action: 'stop_stage', args: { card_key: 'FCT-9', stage: 'plan' } });
  assert.equal((await approve(f, plan)).action.state, 'stop accepted');
  assert.deepEqual(f.timers.pending.map(timer => timer.ms), [10000, 10000]);
  const eventCount = f.events.length;
  const rowCount = f.entries.length;

  f.card.stage_runs.test.status = 'stopping';
  f.card.stage_runs.plan.status = 'stopped';
  await f.timers.fire();
  await f.timers.fire(0);
  assert.deepEqual(f.entries.slice(rowCount).map(row => row.id), [plan.id]);
  assert.deepEqual(f.timers.pending.map(timer => timer.ms), [10000]);
  f.card.stage_runs.test.status = 'stopped';
  await f.timers.fire();
  assert.deepEqual(f.entries.slice(rowCount).map(row => [row.id, row.state]), [[plan.id, 'stopped'], [tests.id, 'stopped']]);
  assert.deepEqual(f.manager.list().history.map(row => [row.id, row.state]), [[tests.id, 'stopped'], [plan.id, 'stopped']]);
  assert.deepEqual(f.events.slice(eventCount).filter(event => event.type === 'action-result').map(event => event.action.text), [
    "FCT-9's planning was stopped. Later stages are held. The plan may have been discarded.",
    "FCT-9's tests was stopped. Later stages are held.",
  ]);
  assert.equal(f.calls.length, 2);
  assert.deepEqual(f.timers.pending, []);
});

test('stop approval expires if the fresh card or stage attempt differs', async () => {
  for (const change of [
    card => { card.stage_runs.test.revision++; },
    card => { card.stage_runs.test.repository_id = 2; },
    card => { card.stage_runs.test.status = 'queued'; },
    card => { card.stage_runs.test.status = 'done'; },
    card => { card.stage_runs.test.service = 'pfactory'; },
    card => { delete card.stage_runs.test; },
    card => { card.card_key = 'FCT-10'; },
  ]) {
    const f = await stopFixture({}, true);
    const { action } = await submitStop(f);
    change(f.card);
    const result = await approve(f, action);
    const text = 'That run has changed or finished. Nothing was stopped.';
    assert.deepEqual(result, { status: 409, text });
    assert.equal(f.entries.at(-1).state, 'expired');
    assert.equal(f.entries.at(-1).detail, text);
    assertStopSpeech(f, text);
    assert.deepEqual(f.calls, []);
  }
});

test('stop approval ignores unrelated edits and sends the hashed attempt once in either view', async () => {
  for (const project of [false, true]) {
    const f = await stopFixture({ elevated: true }, project);
    const { action } = await submitStop(f);
    const { hash, ...payload } = action;
    assert.equal(hash, hashPayload(payload));
    assert.deepEqual(action.args, stopProposal.args);
    assert.deepEqual(action.stop, { run_id: stopRun.run_id, revision: 2, repository_id: 1, status: 'dispatched' });
    assert.deepEqual(action.effects.stages, []);
    assert.equal((await approve(f, action, undefined, hashPayload({ ...payload, stop: { ...action.stop, revision: 3 } }))).status, 409);
    assert.deepEqual(f.calls, []);
    f.card.title = 'Edited';
    f.card.updated_at = '2026-11-17T11:10:00Z';
    assert.equal((await approve(f, action)).status, 200);
    assert.deepEqual(f.calls, [['stop_stage', { ...stopProposal.args, run_id: stopRun.run_id, revision: 2, repository_id: 1 },
      undefined, f.calls[0][3]]]);
    assert.equal(typeof f.calls[0][3], 'function');
    assert.equal((await approve(f, action)).status, 409);
    assert.equal(f.calls.length, 1);
  }
});

test('stop proposals require a queued or dispatched attempt with valid identity and service', async () => {
  for (const change of [
    card => { card.card_key = 'FCT-10'; },
    card => { delete card.stage_runs.test; },
    ...[{ status: 'done' }, { status: 'stopping' }, { run_id: undefined }, { revision: undefined },
      { revision: 0 }, { repository_id: null }, { repository_id: 2 }, { service: 'pfactory' },
    ].map(fields => card => Object.assign(card.stage_runs.test, fields)),
  ]) {
    const f = await stopFixture();
    change(f.card);
    assert.deepEqual(await submitStop(f), {
      status: 409, text: 'Nothing is queued or running for that stage on FCT-9.',
    });
    assert.deepEqual(f.manager.list().pending, []);
  }
  const f = await stopFixture();
  assert.equal((await submitStop(f, { ...stopProposal, args: { ...stopProposal.args, run_id: stopRun.run_id } })).status, 400);
  assert.deepEqual(f.manager.list().pending, []);
  f.card.stage_runs.test.status = 'queued';
  assert.equal((await submitStop(f)).status, 202);
});

test('only a flagged submission or an agent with the scope switch on can propose a stop', async () => {
  const refusal = { status: 400, text: "I can't do that." };
  const agent = f => f.manager.submitAgent('agent', binding.projectId, 1, stopProposal, () => projectView(f));
  for (const stageStop of [undefined, false]) {
    const f = await stopFixture({ stageStop }, true);
    await f.manager.startCall(1, { binding, view: projectView(f), grantCtx: { isLive: () => true } });
    assert.deepEqual(await submitStop(f), refusal);
    assert.deepEqual(await agent(f), refusal);
    assert.deepEqual(f.manager.list().pending, []);
  }
  const f = await stopFixture({ propose: async () => stopProposal }, true);
  await f.manager.startCall(1, { binding, view: projectView(f), grantCtx: { isLive: () => true } });
  assert.deepEqual(await f.manager.request('stop', 'Caller'), refusal);
  assert.deepEqual(f.manager.list().pending, []);
  assert.deepEqual(await f.manager.submitAgent('agent', binding.projectId, 1, stopProposal,
    () => projectView(f, 3)), refusal); // a card of another repository
  assert.deepEqual(f.manager.list().pending, []);
  const queued = await agent(f);
  assert.equal(queued.status, 202);
  assert.equal(queued.action.stop.run_id, stopRun.run_id);
  assert.deepEqual(f.calls, []);
});

test('stop uses no work budget even when all ten slots have been used', async () => {
  const writes = [];
  const f = await stopFixture({ propose: async () => ({ action: 'test_card', args: { card_key: 'FCT-9' } }),
    writer: { apply: async action => {
      writes.push(action);
      return { outcome: action === 'stop_stage' ? 'stopped' : 'done (started)' };
    } } });
  for (let i = 0; i < 10; i++) assert.equal((await approve(f, await proposal(f))).status, 200);
  assert.equal((await approve(f, await proposal(f))).status, 409);
  const { action } = await submitStop(f);
  assert.equal((await approve(f, action)).action.state, 'stopped');
  assert.equal((await approve(f, await proposal(f))).status, 409);
  assert.deepEqual(writes, [...Array(10).fill('test_card'), 'stop_stage']);
});

test('stop outcomes record and speak fixed sentences and return their specified status', async () => {
  const changed = 'That run has changed or finished. Nothing was stopped.';
  const expired = 'This action has expired.';
  for (const [outcome, reason, detail, state, status, text] of [
    ['stopped', undefined, 'provider text', 'stopped', 200, "FCT-9's tests was stopped. Later stages are held."],
    ['failed', undefined, 'CFactory cannot stop a stage here. Nothing was sent.', 'failed', 200,
      "The stop of FCT-9's tests failed. CFactory cannot stop a stage here. Nothing was sent."],
    ['failed', undefined, 'provider text', 'failed', 200, "The stop of FCT-9's tests failed. Nothing was sent."],
    ['uncertain', undefined, 'provider text', 'uncertain', 200, "I'm not sure the stop of FCT-9's tests went through; check the board."],
    ...['run_not_found', 'already_terminal', 'revision_mismatch'].map(reason => ['refused', reason, 'provider text', 'refused', 409, changed]),
    ['refused', 'stop_in_progress', 'provider text', 'refused', 409, 'A stop is already in progress for that run.'],
    ['refused', 'not_stoppable', 'provider text', 'refused', 409, 'That run cannot be stopped.'],
    ['refused', 'provider text', 'provider text', 'refused', 409, 'That run cannot be stopped.'],
    ['refused', 'upstream_refused', 'provider text', 'refused', 409, 'The service refused the stop. Nothing was stopped. Check the board.'],
    ...['proposal-expired', 'action-expired'].map(reason => ['refused', reason, 'provider text', 'expired', 409, expired]),
    ...[
      ['upstream_stop_unsupported', 'PFactory cannot interrupt a running plan. '],
      ['no_upstream_id', 'CFactory has no upstream task to stop for it. '],
      ['upstream_not_running', 'The service did not find the run. '],
      ['upstream_unconfirmed', 'The service did not confirm the stop. '],
      [undefined, ''],
    ].map(([reason, why]) => ['stop accepted', reason, 'provider text', 'stop accepted', 200,
      `The stop of FCT-9's tests was accepted, but it is not confirmed yet. ${why}Later stages are held. Check the board.`]),
  ]) {
    const f = await stopFixture({ result: { outcome, reason, detail } });
    const { action } = await submitStop(f);
    const result = await approve(f, action);
    assert.equal(result.status, status);
    assert.equal(result.text, text);
    assert.equal(f.entries.at(-1).state, state);
    assert.equal(f.entries.at(-1).detail, text);
    assert.equal(f.entries.at(-1).reason, state === 'expired' || reason === 'provider text' ? undefined : reason);
    assertStopSpeech(f, text);
    assert.ok(!JSON.stringify([f.entries, f.events]).includes('provider text'));
  }
});

test('a stopped plan stop says a running plan may have been discarded, a queued one does not', async () => {
  const stopped = "FCT-9's planning was stopped. Later stages are held.";
  for (const [status, text] of [['dispatched', `${stopped} The plan may have been discarded.`], ['queued', stopped]]) {
    const f = await stopFixture();
    f.card.stage_runs.plan = { ...stopRun, service: 'pfactory', status };
    const { action } = await submitStop(f, { action: 'stop_stage', args: { card_key: 'FCT-9', stage: 'plan' } });
    assert.equal((await approve(f, action)).text, text);
    assertStopSpeech(f, text);
  }
});

test('revoke says discarded when the retried plan stop found it running', async () => {
  let f;
  f = await revokeFixture({ stages: ['plan'], stop: (args, count) => {
    if (count > 1) return { outcome: 'stopped' };
    f.runs({ plan: running('plan', { revision: 6 }) });
    return { outcome: 'refused', reason: 'revision_mismatch' };
  } });
  await f.run();
  f.runs({ plan: running('plan', { status: 'queued' }) });
  await f.revoke();
  assert.equal(f.sent.length, 2);
  assert.equal(f.stopRows()[0].detail,
    "FCT-9's planning was stopped. Later stages are held. The plan may have been discarded.");
});

test('a retried Revoke stop that is confirmed later still says discarded', async () => {
  let f;
  f = await revokeFixture({ stages: ['plan'], stop: (args, count) => {
    if (count > 1) return { outcome: 'stop accepted' };
    f.runs({ plan: running('plan', { revision: 6 }) });
    return { outcome: 'refused', reason: 'revision_mismatch' };
  } });
  await f.run();
  f.runs({ plan: running('plan', { status: 'queued' }) });
  const timers = stopTimers(f.clock);
  await f.revoke();
  f.runs({ plan: running('plan', { status: 'stopped', revision: 7 }) });
  await timers.fire();
  assert.equal(f.stopRows()[0].detail,
    "FCT-9's planning was stopped. Later stages are held. The plan may have been discarded.");
  assert.equal(f.spoken().at(-1), f.stopRows()[0].detail);
});

test('project create asks for a repository, then hashes and writes the named target', async () => {
  let selected;
  const f = setup({ propose: async (_snapshot, options) => {
    assert.deepEqual(options.repositories, binding.repositories);
    return { action: 'create_card', args: { title: 'New', ...(selected ? { repository_id: selected } : {}) } };
  }, rebind: async () => binding });
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f) });
  assert.equal((await f.manager.request('create New', 'Caller')).text, 'Which repository: first or second? Say the request again with its name.');
  assert.deepEqual(f.manager.list().pending, []);
  selected = 2;
  const action = (await f.manager.request('create New in second', 'Caller')).action;
  assert.equal(action.project_id, binding.projectId);
  assert.equal(action.repository_id, 2);
  assert.equal(action.repository_path, 'owner/second');
  assert.equal(action.args.repository_id, 2);
  assert.match(f.manager.list().pending[0].description, /in owner\/second\.$/);
  const { hashPayload } = require('@rfactory/core/src/actions/allowlist.js');
  const { hash, ...payload } = action;
  assert.equal(hash, hashPayload(payload));
  assert.notEqual(hash, hashPayload({ ...payload, repository_id: 1 }));
  assert.equal((await approve(f, action, 'owner@example.com', hashPayload({ ...payload, repository_id: 1 }))).status, 409);
  assert.equal((await approve(f, action)).status, 200);
  assert.equal(f.calls[0][1].repository_id, 2);
});

test('project card target comes from the view and cannot be outside the binding', async () => {
  const f = setup({ rebind: async () => binding });
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f, 1) });
  const action = await proposal(f);
  assert.equal(action.repository_id, 1);
  assert.equal(action.repository_path, 'owner/first');
  assert.equal((await approve(f, action)).status, 200);
  const other = setup({ rebind: async () => binding });
  await other.manager.recover(); await other.manager.startCall(1, { binding, view: projectView(other, 3) });
  assert.equal((await other.manager.request('move FCT-9', 'Caller')).status, 400);
  assert.deepEqual(other.manager.list().pending, []);
});

test('project approval refuses lost authority or repository, and expires a moved card', async () => {
  for (const rebind of [async () => { throw new Error('gone'); }, async () => ({ ...binding, repositories: binding.repositories.slice(1) })]) {
    const f = setup({ rebind });
    await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f) });
    const action = await proposal(f);
    assert.equal((await approve(f, action)).status, 409);
    assert.equal(f.entries.at(-1).state, 'refused');
    assert.equal(f.calls.length, 0);
  }
  const moved = setup({ rebind: async () => binding });
  await moved.manager.recover();
  const view = projectView(moved);
  await moved.manager.startCall(1, { binding, view });
  const action = await proposal(moved);
  view.getCard = async () => ({ card: { ...moved.card, repository_id: 2 }, repositoryId: 2, inRepository: true });
  assert.equal((await approve(moved, action)).status, 409);
  assert.equal(moved.entries.at(-1).state, 'expired');
  assert.equal(moved.calls.length, 0);
});

test('project proposals expire across calls; recovery keeps target fields', async () => {
  const f = setup({ rebind: async () => binding });
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f) });
  const action = await proposal(f);
  await f.manager.endCall();
  await f.manager.startCall(2, { binding: { ...binding, projectId: 'project-b' }, view: projectView(f) });
  assert.equal((await approve(f, action)).status, 409);
  const recovery = setup({ unfinished: [{ id: 'old', state: 'executing', project_id: 'project-a', repository_id: 1 }] });
  await recovery.manager.recover();
  assert.deepEqual(recovery.entries[0], { id: 'old', state: 'uncertain', project_id: 'project-a', repository_id: 1,
    detail: 'The result could not be confirmed.' });
});

test('expired pending actions remain available for project ownership checks', async () => {
  const f = setup({ rebind: async () => binding });
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f) });
  const action = await proposal(f);
  f.clock.t = Date.parse(action.expires_at);
  assert.deepEqual(f.manager.list().pending, []);
  assert.equal(f.manager.list(true).pending[0].id, action.id);
});

test('one-repository project refuses a foreign create target instead of rewriting it', async () => {
  const only = { ...binding, repositories: binding.repositories.slice(0, 1) };
  const f = setup({ propose: async () => ({ action: 'create_card', args: { title: 'New', repository_id: 2 } }),
    rebind: async () => only });
  await f.manager.recover(); await f.manager.startCall(1, { binding: only, view: projectView(f) });
  assert.equal((await f.manager.request('create New', 'Caller')).status, 400);
  assert.deepEqual(f.manager.list().pending, []);
});

test('sixth pending action is declined', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  for (let i = 0; i < 5; i++) await proposal(f);
  assert.equal((await f.manager.request('move FCT-9', 'Someone')).status, 409);
  assert.equal(f.manager.list().pending.length, 5);
});

test('a none proposal returns the utterance to the question path', async () => {
  const f = setup({ propose: async () => ({ action: 'none' }) });
  await f.manager.recover(); f.manager.startCall(1);
  assert.deepEqual(await f.manager.request('build status of FCT-9?', 'Someone'), { status: 200, question: true });
});

test('run_card reserves one slot per owed stage and refuses insufficient budget', async () => {
  const f = setup({ propose: async () => ({ action: 'run_card', args: { card_key: 'FCT-9' } }) });
  await f.manager.recover(); f.manager.startCall(1);
  const first = await proposal(f);
  assert.deepEqual(first.effects.stages, ['plan', 'code', 'test']);
  assert.match((await approve(f, first)).text, /starts planning, then a build, then tests/);
  await approve(f, await proposal(f));
  await approve(f, await proposal(f));
  assert.equal((await approve(f, await proposal(f))).status, 409);
  assert.equal(f.calls.length, 3);
});

test('failed write releases all run_card slots', async () => {
  const f = setup({ propose: async () => ({ action: 'run_card', args: { card_key: 'FCT-9' } }),
    result: { outcome: 'failed', detail: 'Nothing was sent.' } });
  await f.manager.recover(); f.manager.startCall(1);
  for (let i = 0; i < 4; i++) assert.equal((await approve(f, await proposal(f))).status, 200);
  assert.equal(f.calls.length, 4);
});

test('time, call end and changed card expire pending actions', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  const first = await proposal(f);
  f.clock.t += 10 * 60 * 1000;
  assert.equal((await approve(f, first)).status, 409);
  assert.equal(f.entries.at(-1).state, 'expired');
  const second = await proposal(f);
  await f.manager.endCall();
  assert.equal((await approve(f, second)).status, 409);
  assert.equal(f.entries.at(-1).state, 'expired');
  f.manager.startCall(2);
  const third = await proposal(f);
  f.readSource.getCard = async () => ({ card: { ...f.card, updated_at: 'changed' }, inRepository: true });
  assert.equal((await approve(f, third)).status, 409);
  assert.equal(f.entries.at(-1).state, 'expired');
  assert.equal(f.calls.length, 0);
});

test('non-approver and wrong hash cannot approve or reject', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  const action = await proposal(f);
  assert.equal((await approve(f, action, 'other@example.com')).status, 403);
  assert.equal((await approve(f, action, 'owner@example.com', 'wrong')).status, 409);
  assert.equal((await f.manager.reject(action.id, 'other@example.com', action.hash)).status, 403);
  assert.equal((await f.manager.reject(action.id, 'owner@example.com', 'wrong')).status, 409);
  assert.equal(f.manager.list().pending.length, 1);
});

test('an admin who is not an approver is refused on approve and reject', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  const action = await proposal(f);
  assert.equal((await approve(f, action, 'admin@example.com')).status, 403);
  assert.equal((await f.manager.reject(action.id, 'admin@example.com', action.hash)).status, 403);
  assert.equal(f.manager.list().pending.length, 1);
});

test('two concurrent approvals dispatch one action once', async () => {
  const gate = deferred();
  const f = setup({ append: (entry) => entry.state === 'approved' ? gate.promise : undefined });
  await f.manager.recover(); f.manager.startCall(1);
  const action = await proposal(f);
  const first = approve(f, action);
  const second = approve(f, action);
  assert.equal((await second).status, 409);
  gate.resolve();
  assert.equal((await first).status, 200);
  assert.equal(f.calls.length, 1);
});

test('two actions competing for the last budget slot dispatch only one', async () => {
  const gate = deferred();
  let hold = false;
  const f = setup({ append: (entry) => hold && entry.state === 'approved' ? gate.promise : undefined });
  await f.manager.recover(); f.manager.startCall(1);
  for (let i = 0; i < 9; i++) await approve(f, await proposal(f));
  const a = await proposal(f), b = await proposal(f);
  hold = true;
  const first = approve(f, a);
  assert.equal((await approve(f, b)).status, 409);
  gate.resolve();
  assert.equal((await first).status, 200);
  assert.equal(f.calls.length, 10);
});

test('record failure and changed effects send nothing', async () => {
  const f = setup({ append: (entry) => { if (entry.state === 'executing') throw new Error('disk'); } });
  await f.manager.recover(); f.manager.startCall(1);
  assert.equal((await approve(f, await proposal(f))).status, 500);
  assert.equal(f.calls.length, 0);
  const g = setup(); await g.manager.recover(); g.manager.startCall(1);
  const action = await proposal(g);
  g.readSource.getCard = async () => ({ card: { ...g.card, stage_runs: { code: { status: 'done' } } }, inRepository: true });
  assert.equal((await approve(g, action)).status, 409);
  assert.equal(g.entries.at(-1).state, 'refused');
  assert.equal(g.calls.length, 0);
});

test('fresh read timeout at re-check expires the action without a write and releases the slot', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  const action = await proposal(f);
  f.readSource.getCard = async () => { throw new Error('source-timeout'); };
  const response = await approve(f, action);
  assert.equal(response.status, 409); // expired like every other failed re-check: nothing was sent
  assert.equal(f.entries.at(-1).state, 'expired');
  assert.doesNotMatch(response.text, /not sure/);
  assert.equal(f.calls.length, 0);
  f.readSource.getCard = async () => ({ card: f.card, inRepository: true });
  for (let i = 0; i < 10; i++) assert.equal((await approve(f, await proposal(f))).status, 200);
  assert.equal(f.calls.length, 10);
});

test('reject records a final state without a write', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  const action = await proposal(f);
  assert.equal((await f.manager.reject(action.id, ' OWNER@example.com ', action.hash, 'cli')).status, 200);
  assert.equal(f.entries.at(-1).state, 'rejected');
  const row = f.entries.at(-1);
  assert.deepEqual([row.rejected_by, row.source, row.decision], ['owner@example.com', 'cli', 'reject']);
  assert.equal(f.calls.length, 0);
});

test('a failed rejection append refuses the decision and blocks a racing approval', async () => {
  const gate = deferred();
  const f = setup({ append: async (row) => {
    if (row.state === 'rejected') { await gate.promise; throw new Error('disk full'); }
  } });
  await f.manager.recover(); await f.manager.startCall(1);
  const p = await proposal(f);
  const rejection = f.manager.reject(p.id, 'owner@example.com', p.hash, 'cli');
  assert.equal((await approve(f, p)).status, 409);
  gate.resolve();
  assert.equal((await rejection).status, 500);
  assert.equal(f.calls.length, 0);
});

test('a failed rejection append answers 500 and the rejection stands', async t => {
  for (const agreed of [false, true]) {
    await t.test(agreed ? 'agreed-card action' : 'call action', async () => {
      const owner = 'owner@example.com';
      const appending = deferred(), release = deferred();
      const f = setup({ agreed, rebind: async () => ({ ...binding, writable: true }),
        async append({ state }) {
          if (state !== 'rejected') return;
          appending.resolve();
          await release.promise;
          throw new Error('journal unavailable');
        } });
      await f.manager.recover();
      let action;
      if (agreed) {
        const proposed = await f.manager.submitAgreedCard({ id: 'note', kind: 'action', text: 'Check logs' }, owner, {
          projectId: binding.projectId, setId: 'set', sourceHash: 'a'.repeat(64), sourceExpiresAt: f.clock.now() + 60000, current: () => true,
        });
        assert.equal(proposed.status, 202);
        action = proposed.action;
      } else {
        await f.manager.startCall(1);
        action = await proposal(f);
      }
      const rejection = f.manager.reject(action.id, owner, action.hash);
      const updates = () => f.events.filter(event => event.type === 'action-updated' && event.action.id === action.id);
      await appending.promise;
      const racingApproval = await approve(f, action);
      const waitingUpdates = updates();
      const waitingPending = f.manager.list().pending;
      release.resolve();
      assert.deepEqual(await rejection, { status: 500, text: 'The rejection could not be recorded.' });
      assert.equal(racingApproval.status, 409);
      assert.deepEqual(waitingUpdates, []);
      assert.deepEqual(waitingPending, []);
      assert.equal((await approve(f, action)).status, 409);
      assert.deepEqual(f.calls, []);
      assert.equal(f.entries.some(row => row.state === 'rejected'), false);
      assert.deepEqual(updates().map(event => event.action.state), ['rejected']);
      assert.deepEqual(f.manager.list().history.filter(row => row.id === action.id).map(row => row.state), ['rejected']);
    });
  }
});

test('every writer classification has a recorded state and server sentence', async () => {
  const sentences = {
    done: /FCT-9 changed\./,
    'done (started)': /FCT-9 changed and work started/,
    'done, start failed': /FCT-9 changed, but work did not start/,
    'already done': /FCT-9's work already finished/,
    failed: /FCT-9 failed\. Reason/,
    uncertain: /not sure FCT-9 went through; check the board/,
  };
  for (const [outcome, sentence] of Object.entries(sentences)) {
    const f = setup({ result: { outcome, detail: 'Reason', card: null } });
    await f.manager.recover(); f.manager.startCall(1);
    const response = await approve(f, await proposal(f));
    assert.equal(response.status, 200, outcome);
    assert.equal(f.entries.at(-1).state, outcome);
    assert.match(response.text, sentence);
    assert.ok(!response.text.includes(KEY));
  }
});

test('already done stage sentence names the card and build', async () => {
  const f = setup({ propose: async () => ({ action: 'code_card', args: { card_key: 'FCT-9' } }),
    result: { outcome: 'already done', detail: 'already dispatched', card: null } });
  await f.manager.recover(); f.manager.startCall(1);
  assert.match((await approve(f, await proposal(f))).text, /FCT-9's build already finished/);
});

test('recovery records unfinished execution before approval can be served', async () => {
  const f = setup({ unfinished: [{ id: 'old', state: 'executing' }] });
  f.manager.startCall(1);
  const action = await proposal(f);
  assert.equal((await approve(f, action)).status, 503);
  await f.manager.recover();
  assert.equal(f.entries.find((entry) => entry.id === 'old').state, 'uncertain');
  assert.equal((await approve(f, action)).status, 200);
});

test('successive calls have separate budgets and pending lists', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  const old = await proposal(f);
  for (let i = 0; i < 10; i++) await approve(f, await proposal(f));
  await f.manager.endCall();
  await f.manager.startCall(2);
  assert.equal(f.manager.list().pending.length, 0);
  assert.equal((await approve(f, old)).status, 409);
  assert.equal((await approve(f, await proposal(f))).status, 200);
  assert.equal(f.calls.length, 11);
});

test('a result that arrives after the call was replaced is recorded but stays out of the new call\'s history', async () => {
  const sent = deferred(), response = deferred();
  const f = setup({ writer: { apply() { sent.resolve(); return response.promise; } } });
  await f.manager.recover();
  await f.manager.startCall(1);
  const action = await proposal(f);
  const approval = approve(f, action);
  await sent.promise;
  await f.manager.startCall(2);
  response.resolve({ outcome: 'done', detail: '', card: f.card });
  const result = await approval;
  assert.equal(result.status, 200);
  assert.equal(result.action.id, action.id);
  assert.equal(f.entries.at(-1).id, action.id);
  assert.equal(f.entries.at(-1).state, 'done');
  const updates = f.events.filter(event => event.type === 'action-updated' && event.action.id === action.id && event.action.state === 'done');
  assert.deepEqual(updates.map(event => event.generation), [1]);
  assert.equal(f.manager.list().history.some(item => item.id === action.id), false);
});

test('pending actions expired by a replacing call stay out of its history', async () => {
  const f = setup();
  await f.manager.recover();
  await f.manager.startCall(1);
  const first = await proposal(f);
  const second = await proposal(f);
  await f.manager.startCall(2);
  for (const { id } of [first, second]) {
    assert.ok(f.entries.some(item => item.id === id && item.state === 'expired'));
    const updates = f.events.filter(event => event.type === 'action-updated' && event.action.id === id && event.action.state === 'expired');
    assert.deepEqual(updates.map(event => event.generation), [1]);
  }
  assert.deepEqual(f.manager.list(), { pending: [], history: [] });
});

test('a replacement during the final append cannot repopulate history', async () => {
  const appending = deferred(), release = deferred();
  const f = setup({ result: { outcome: 'done' }, append({ state }) {
    if (state !== 'done') return;
    appending.resolve();
    return release.promise;
  } });
  await f.manager.recover();
  await f.manager.startCall(1);
  const action = await proposal(f);
  const approval = approve(f, action);
  await appending.promise;
  await f.manager.startCall(2);
  release.resolve();
  assert.equal((await approval).status, 200);
  assert.equal(f.manager.list().history.some(item => item.id === action.id), false);
});

test('a call replaced during a failed rejection append gets no second row or event', async () => {
  const appending = deferred(), release = deferred();
  const f = setup({ async append({ state }) {
    if (state !== 'rejected') return;
    appending.resolve();
    await release.promise;
    throw new Error('journal unavailable');
  } });
  await f.manager.recover();
  await f.manager.startCall(1);
  const action = await proposal(f);
  const rejection = f.manager.reject(action.id, 'owner@example.com', action.hash);
  await appending.promise;
  await f.manager.startCall(2);
  release.resolve();
  assert.equal((await rejection).status, 500);
  const updates = f.events.filter(event => event.type === 'action-updated' && event.action.id === action.id);
  assert.deepEqual(updates.map(event => [event.action.state, event.generation]), [['rejected', 1]]);
  assert.equal(f.entries.some(row => row.id === action.id && row.state === 'expired'), false);
  assert.equal(f.manager.list().history.some(row => row.id === action.id), false);
});

test('an ended call keeps its expired and late rows until the next call starts', async () => {
  const sent = deferred(), response = deferred();
  const f = setup({ writer: { apply() { sent.resolve(); return response.promise; } } });
  await f.manager.recover();
  await f.manager.startCall(1);
  const waiting = await proposal(f);
  const action = await proposal(f);
  const approval = approve(f, action);
  await sent.promise;
  await f.manager.endCall();
  response.resolve({ outcome: 'done', detail: '', card: f.card });
  assert.equal((await approval).status, 200);
  assert.deepEqual(f.manager.list().history.map(({ id, state }) => [id, state]), [
    [waiting.id, 'expired'], [action.id, 'done'],
  ]);
  await f.manager.startCall(2);
  assert.deepEqual(f.manager.list().history, []);

  const ended = await elevationFixture('code_card');
  await ended.grant();
  const endedAction = await proposal(ended);
  await ended.manager.endCall();
  assert.deepEqual(await approve(ended, endedAction), { status: 403, text: elevationDetail });

  const replaced = await elevationFixture('code_card');
  await replaced.grant();
  const replacedAction = await proposal(replaced);
  await replaced.manager.startCall(2);
  assert.equal((await approve(replaced, replacedAction)).status, 409);
});

test('late brain reply creates no pending action', async () => {
  const gate = deferred();
  const f = setup({ propose: () => gate.promise });
  await f.manager.recover(); f.manager.startCall(1);
  const request = f.manager.request('move FCT-9', 'Someone');
  await f.manager.endCall();
  gate.resolve({ action: 'move_card', args: { card_key: 'FCT-9', status: 'ready' } });
  assert.equal((await request).status, 409);
  assert.equal(f.manager.list().pending.length, 0);
});

test('disabled writes answer with the required sentence', async () => {
  const f = setup({ enabled: false }); await f.manager.recover(); f.manager.startCall(1);
  assert.equal((await f.manager.request('move FCT-9', 'Someone')).text, 'Changes are turned off here.');
});

test('write key is absent from events and record', async () => {
  const f = setup({ result: { outcome: 'failed', detail: KEY, card: { title: KEY } } });
  await f.manager.recover(); f.manager.startCall(1);
  await approve(f, await proposal(f));
  assert.ok(!JSON.stringify(f.events).includes(KEY));
  assert.ok(!JSON.stringify(f.entries).includes(KEY));
});

test('actions.request refuses an investigate proposal: only the investigation manager may start one', async () => {
  for (const proposed of [{ action: 'investigate', args: { request: 'why' } }, { action: 'stop_investigation', args: {} }]) {
    const f = setup({ propose: async () => proposed });
    await f.manager.recover(); await f.manager.startCall(1);
    assert.equal((await f.manager.request('look into it', 'Caller')).status, 400);
    assert.deepEqual(f.manager.list().pending, []);
  }
});

const move = { action: 'move_card', args: { card_key: 'FCT-9', status: 'done' } };
const create = { action: 'create_card', args: { title: 'Synthetic note item', status: 'backlog' } };
const submit = (f, proposal = move, options = {}) => f.manager.submit(proposal, 'Someone', {
  generation: 1, snapshotKeys: new Set(['FCT-9']), ...options,
});

function prSetup(pulls = [{ number: 12, state: 'merged' }], repo = 'repo') {
  const state = { pulls, reads: [] };
  const f = setup({ closePulls: { owner: 'Owner', repo, linkedPulls: async (number, signal) => {
    state.reads.push(number);
    assert.ok(signal instanceof AbortSignal);
    await state.during?.();
    if (!state.pulls) throw new Error('synthetic');
    return state.pulls;
  } } });
  Object.assign(f.card, { issue_ref: 'owner/repo#4', stage_runs: { code: { status: 'done' } } });
  return { f, state };
}
async function started(prepared) {
  await prepared.f.manager.recover();
  await prepared.f.manager.startCall(1, { projectId: 'project-a' });
  return prepared;
}

test('close evidence without the reader or for another repository reads nothing and is unchanged', async () => {
  const off = setup(); off.card.issue_ref = 'owner/repo#4';
  const other = prSetup(undefined, 'elsewhere');
  await started({ f: off });
  await started(other);
  for (const f of [off, other.f]) {
    const close = await submit(f, move, { evidence: true });
    assert.equal(close.action.evidence.pull_request, 'not checked');
  }
  assert.deepEqual(other.state.reads, []);
});

test('an open linked pull request needs confirmation; a merged one enqueues; a failed read is not checked', async () => {
  const open = await started(prSetup([{ number: 12, state: 'open' }]));
  const refused = await submit(open.f, move, { evidence: true });
  assert.deepEqual([refused.status, refused.contradicted, refused.text], [409, true, 'The stage or pull request results contradict this.']);
  assert.equal(refused.evidence.pull_request, 'owner/repo#4: #12 open');
  assert.deepEqual(open.state.reads, [4]);
  assert.equal((await submit(open.f, move, { evidence: true, confirm: refused.evidence_hash })).status, 202);

  const merged = await submit((await started(prSetup())).f, move, { evidence: true });
  assert.deepEqual([merged.status, merged.action.evidence.verdict, merged.action.evidence.pull_request],
    [202, 'no contradiction found', 'owner/repo#4: #12 merged']);

  const failed = await submit((await started(prSetup(null))).f, move, { evidence: true });
  assert.deepEqual([failed.status, failed.action.evidence.verdict, failed.action.evidence.pull_request],
    [202, 'not checked', 'owner/repo#4: not checked']);
});

test('a linked pull request change before approval expires with no write', async () => {
  const two = [{ number: 12, state: 'merged' }, { number: 14, state: 'closed' }];
  for (const [before, change, writes] of [
    [two, { pulls: [...two].reverse() }, 1],
    [two, { pulls: [...two, { number: 15, state: 'merged' }] }, 0],
    [two, { pulls: two.slice(1) }, 0],
    [two, { pulls: [{ number: 12, state: 'open' }, two[1]] }, 0],
    [two, { pulls: two, issue_ref: 'owner/repo#5' }, 0],
    [null, { pulls: null, issue_ref: 'owner/repo#5' }, 0],
    [two, { pulls: null }, 0],
    [null, { pulls: null }, 1],
  ]) {
    const { f, state } = await started(prSetup(before));
    const close = await submit(f, move, { evidence: true });
    assert.equal(close.status, 202);
    state.pulls = change.pulls;
    if (change.issue_ref) f.card.issue_ref = change.issue_ref;
    const approved = await approve(f, close.action);
    assert.equal(f.calls.length, writes, `${JSON.stringify(before)} ${JSON.stringify(change)}`);
    assert.equal(approved.status === 200, writes === 1);
    assert.deepEqual(f.manager.list().pending, []);
  }
});

test('a card change during the approval pull request read expires with no write', async () => {
  for (const change of [{ updated_at: 'changed' }, { issue_ref: 'owner/repo#5' }]) {
    const { f, state } = await started(prSetup());
    f.readSource.getCard = async () => ({ card: { ...f.card }, inRepository: true });
    const close = await submit(f, move, { evidence: true });
    state.during = () => Object.assign(f.card, change);
    assert.equal((await approve(f, close.action)).status, 409);
    assert.deepEqual(f.calls, []);
  }
});

test('the call ending during a linked pull request read refuses the proposal and the approval', async () => {
  const proposing = await started(prSetup());
  proposing.state.during = () => proposing.f.manager.startCall(2, { projectId: 'project-a' });
  const refused = await submit(proposing.f, move, { evidence: true });
  assert.deepEqual([refused.status, refused.text], [409, 'The call has ended.']);
  assert.deepEqual(proposing.f.manager.list().pending, []);

  const approving = await started(prSetup());
  const close = await submit(approving.f, move, { evidence: true });
  approving.state.during = () => { approving.f.clock.t += 60 * 60 * 1000; };
  assert.equal((await approve(approving.f, close.action)).status, 409);
  assert.deepEqual(approving.f.calls, []);
});

test('project note proposals use the default repository and keep the project approval checks', async () => {
  let repositoryId = 1;
  const f = setup({ rebind: async () => binding });
  const view = { ...projectView(f), getCard: async () => ({ card: f.card, repositoryId, inRepository: true }) };
  await f.manager.recover();
  await f.manager.startCall(1, { binding, view });
  const created = await submit(f, create, { quiet: true });
  assert.equal(created.status, 202);
  assert.equal(created.action.project_id, binding.projectId);
  assert.equal(created.action.repository_id, 1);
  assert.equal((await approve(f, created.action)).text, 'The new card changed and work started.');
  assert.equal(f.calls[0][1].repository_id, 1);

  const close = await submit(f, move, { evidence: true });
  assert.equal(close.status, 202);
  assert.ok(close.action.evidence);
  repositoryId = 2;
  assert.equal((await approve(f, close.action)).status, 409);
  assert.equal((await submit(f, move, { evidence: true })).status, 400);
  assert.equal(f.calls.length, 1);
});

test('submit enforces writes, a live generation, and call end during the card read', async () => {
  const off = setup({ writesEnabled: false });
  off.manager.startCall(1);
  assert.equal((await submit(off)).status, 403);
  const f = setup();
  assert.equal((await submit(f)).status, 409);
  f.manager.startCall(1);
  assert.equal((await f.manager.submit(move, 'Someone', { snapshotKeys: new Set(['FCT-9']) })).status, 409);
  await f.manager.endCall();
  f.manager.startCall(2);
  assert.equal((await submit(f)).status, 409);

  const gate = deferred();
  const waiting = setup({ getCard: () => gate.promise });
  waiting.manager.startCall(1);
  const result = submit(waiting);
  await waiting.manager.endCall();
  gate.resolve({ card: waiting.card, inRepository: true });
  assert.equal((await result).status, 409);
  assert.deepEqual(waiting.manager.list().pending, []);
});

test('submit shares the five pending action limit', async () => {
  const f = setup(); f.manager.startCall(1);
  for (let i = 0; i < 5; i++) assert.equal((await submit(f)).status, 202);
  assert.equal((await submit(f)).status, 409);
  assert.equal(f.manager.list().pending.length, 5);
});

test('close evidence is hashed, recorded and exposed on action views', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  f.card.stage_runs = { plan: { status: 'done' } };
  const withEvidence = await submit(f, move, { evidence: true });
  assert.equal(withEvidence.status, 202);
  const { hash, ...hashed } = withEvidence.action;
  const { evidence, ...withoutEvidence } = hashed;
  assert.equal(hashPayload(hashed), hash);
  assert.notEqual(hashPayload(withoutEvidence), hash); // the same action without its evidence
  assert.ok(evidence);
  assert.equal(withEvidence.action.evidence.verdict, 'no contradiction found');
  assert.deepEqual(f.entries.at(-1).evidence, withEvidence.action.evidence);
  assert.deepEqual(f.manager.list().pending.at(-1).evidence, withEvidence.action.evidence);
  assert.deepEqual(f.events.at(-1).action.evidence, withEvidence.action.evidence);
  assert.equal(f.manager.list().pending.at(-1).proposed_at, withEvidence.action.proposed_at);
  await approve(f, withEvidence.action);
  assert.deepEqual(f.manager.list().history.at(-1).evidence, withEvidence.action.evidence);
});

test('contradicted close needs the matching evidence hash before proposing', async () => {
  const f = setup(); f.manager.startCall(1);
  f.card.stage_runs = { test: { status: 'failed' } };
  const first = await submit(f, move, { evidence: true });
  assert.deepEqual([first.status, first.contradicted, first.evidence.verdict], [409, true, 'contradicted']);
  assert.equal((await submit(f, move, { evidence: true, confirm: 'other' })).status, 409);
  assert.equal(f.entries.length, 0);
  assert.equal(f.manager.list().pending.length, 0);
  const confirmed = await submit(f, move, { evidence: true, confirm: first.evidence_hash });
  assert.equal(confirmed.status, 202);
  assert.equal(f.entries.at(-1).evidence.verdict, 'contradicted');
});

test('evidence changing before approval expires the close; unchanged evidence succeeds', async () => {
  const f = setup(); await f.manager.recover(); f.manager.startCall(1);
  f.card.stage_runs = { plan: { status: 'done' } };
  const changed = (await submit(f, move, { evidence: true })).action;
  f.card.stage_runs.plan.status = 'failed';
  assert.equal((await approve(f, changed)).status, 409);
  assert.equal(f.entries.at(-1).state, 'expired');
  assert.equal(f.calls.length, 0);
  f.card.stage_runs.plan.status = 'done';
  const same = (await submit(f, move, { evidence: true })).action;
  assert.equal((await approve(f, same)).status, 200);
  assert.equal(f.calls.length, 1);
});

test('quiet create-card results never speak the note title in any final state', async () => {
  for (const outcome of ['done', 'done (started)', 'done, start failed', 'already done', 'failed', 'uncertain']) {
    const f = setup({ result: { outcome, detail: outcome === 'failed' ? 'Synthetic note item rejected' : 'Synthetic result', card: null } });
    await f.manager.recover(); f.manager.startCall(1);
    const action = (await submit(f, create, { snapshotKeys: new Set(), quiet: true })).action;
    assert.equal(action.quiet, undefined);
    const result = await approve(f, action);
    assert.equal(result.status, 200, outcome);
    assert.doesNotMatch(result.text, /Synthetic note item/, outcome);
    assert.match(result.text, /the new card/i, outcome);
    assert.equal(result.text[0], result.text[0].toUpperCase(), outcome);
  }
});

test('project id follows an action through list, events, record, and the unchanged hash', async () => {
  const { hashPayload } = require('@rfactory/core/src/actions/allowlist.js');
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { projectId: 'repo:2' });
  const p = await proposal(f);
  assert.equal(f.manager.list().pending[0].project_id, 'repo:2');
  assert.equal(f.events.find((e) => e.type === 'action-pending').action.project_id, 'repo:2');
  const { hash, state, project_id, ...payload } = f.entries[0];
  assert.equal(hashPayload(payload), hash);
  assert.equal(project_id, 'repo:2');
  await approve(f, p);
  assert.ok(f.entries.every((e) => e.project_id === 'repo:2'));
  assert.ok(f.manager.list().history.every((e) => e.project_id === 'repo:2'));
  const plain = setup(); await plain.manager.recover(); await plain.manager.startCall(2);
  await approve(plain, await proposal(plain));
  assert.ok(plain.entries.every((e) => !('project_id' in e)));
});

test('action recovery keeps the project of an executing line', async () => {
  const f = setup({ unfinished: [{ id: 'old', state: 'executing', project_id: 'repo:2' }] });
  await f.manager.recover();
  assert.equal(f.entries[0].project_id, 'repo:2');
  assert.equal(f.manager.list().history[0].project_id, 'repo:2');
});

test('request forwards captionsMode and multi-repository create_card without repository_id asks which repository', async () => {
  const seen = [];
  const f = setup({ propose: async (_snapshot, options) => {
    seen.push(options.captionsMode);
    return { action: 'create_card', args: { title: 'New' } };
  }, rebind: async () => binding });
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f) });
  for (const utterance of ['create New in unknown repo', 'create New in first or second']) {
    const response = await f.manager.request(utterance, 'Caller', { captionsMode: true });
    assert.equal(response.status, 400);
    assert.equal(response.text, 'Which repository: first or second? Say the request again with its name.');
    assert.deepEqual(f.manager.list().pending, []);
  }
  await f.manager.request('create New', 'Caller');
  assert.deepEqual(seen, [true, true, false]);
});

test('Jira note proposals share the pending limit and expire with the call or deadline', async () => {
  const email = 'owner@example.com';
  const clock = { time: 0, now() { return this.time; } };
  const destination = { cloud_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', project: 'RFT',
    issue_type_id: '1', transition_id: '2', destination_status_id: '3' };
  const record = { rows: [], append(row) { this.rows.push(row); }, unfinished: () => [] };
  const manager = createActionManager({ clock, record, enabled: true, scope: { writes_enabled: true, notes_enabled: true,
    source: { repository_id: 1 } }, roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: email, RFACTORY_APPROVERS: email }),
    redactor: makeRedactor([KEY]), displayName: () => 'Olivia', jiraFor: () => ({ destination }) });
  const target = { binding: { ...binding, writable: true } };
  await manager.recover();
  await manager.startCall(1, target);
  const note = { kind: 'action', id: 'note', text: 'Write the guide.' };
  const opts = { projectId: binding.projectId, setId: 'set', generation: 1, current: () => true };
  const propose = () => manager.submitJira('create', note, email, opts);
  assert.equal((await manager.submit({ action: 'jira_create', args: {} }, email, opts)).status, 400);
  for (let n = 0; n < 5; n++) assert.equal((await propose()).status, 202);
  assert.equal((await manager.submit({ action: 'create_card', args: { title: 'Task' } }, email, opts)).status, 409);
  const first = manager.list(false, email).pending[0];
  clock.time = Date.parse(first.expires_at);
  assert.equal((await manager.approve(first.id, email, first.hash)).status, 409);
  assert.equal((await propose()).status, 202);
  const last = manager.list(false, email).pending[0];
  await manager.endCall();
  assert.equal((await manager.approve(last.id, email, last.hash)).status, 409);
  assert.equal(record.rows.filter(row => row.state === 'expired').length, 6);
  assert.equal(record.rows.filter(row => row.state === 'executing').length, 0);
});

const elevationDetail = 'Needs elevation: active branch-write grant required.';
const owner = 'owner@example.com';
async function elevationFixture(action, options = {}) {
  const ctx = { sessionId: 'session', linkHash: 'hash', projectId: 'project', inCall: true, isLive: () => true };
  let grantTime = 1000;
  const grants = require('../grants.js').createGrantManager({ record: { append: async () => {} },
    roles: { has: () => true }, schedule: { match: () => ({ id: 'slot', ends_at: 10000 }) },
    clock: { now: () => grantTime } });
  const f = setup({ grants, elevated: true, propose: async () => ({ action, args: { card_key: 'FCT-9' } }), ...options });
  await f.manager.recover();
  await f.manager.startCall(1, { grantCtx: ctx });
  const grant = async (scope = 'branch-write') => {
    const { code } = await grants.requestCode(owner, { ...ctx, scope });
    const result = await grants.verifyCode(owner, { ...ctx, code });
    assert.equal(result.status, 200);
    return result.grant;
  };
  return { ...f, ctx, grants, grant, expire() { grantTime = 1000000; grants.status(ctx, owner); },
    request: () => f.manager.request('work', 'Caller') };
}

test('an elevated refusal after a replacement stays out of the new call\'s history', async () => {
  const reading = deferred(), card = deferred();
  let granted = true;
  const f = await elevationFixture('code_card', {
    grants: { subscribe() {}, check: () => granted ? { ok: true, grant: { grant_id: 'first' } } : { ok: false, reason: 'no-grant' } },
    getCard() { reading.resolve(); return card.promise; },
  });
  const request = f.request();
  await reading.promise;
  await f.manager.startCall(2);
  granted = false;
  card.resolve({ card: f.card, inRepository: true });
  const result = await request;
  assert.equal(result.status, 403);
  assert.equal(f.entries.at(-1).id, result.action.id);
  assert.equal(f.entries.at(-1).state, 'refused');
  assert.equal(f.manager.list().history.some(item => item.id === result.action.id), false);
});

function deferredWriter(t) {
  const fs = require('node:fs');
  const path = require('node:path');
  const { createCfactoryWriter } = require('@rfactory/core/src/sinks/cfactory-write.js');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'writer-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const writeKeyFile = path.join(dir, 'key');
  fs.writeFileSync(writeKeyFile, KEY, { mode: 0o600 });
  const connecting = deferred(), connected = deferred();
  const writer = createCfactoryWriter({ writeKeyFile, redactor: makeRedactor([]),
    connectClient() { connecting.resolve(); return connected.promise; } });
  return { writer, connecting, connected };
}

test('a stop expires while tool discovery is pending without sending', async t => {
  const { writer, connected } = deferredWriter(t);
  const discovery = deferred(), tools = deferred(), calls = [];
  connected.resolve({
    listTools() { discovery.resolve(); return tools.promise; },
    callTool(...args) { calls.push(args); },
  });
  const f = await stopFixture({ writer });
  const { action } = await submitStop(f);
  const approval = approve(f, action);
  await discovery.promise;
  f.clock.t = Date.parse(action.expires_at);
  tools.resolve({ tools: [{ name: 'cfactory_stop_card_stage' }] });
  const result = await approval;
  assert.equal(result.status, 409);
  assert.equal(result.text, 'This action has expired.');
  assert.equal(f.entries.at(-1).state, 'expired');
  assert.equal(Object.hasOwn(f.entries.at(-1), 'reason'), false);
  assert.deepEqual(calls, []);
  assertStopSpeech(f, 'This action has expired.');
});

test('a build with a chosen agent expires while tool discovery is pending without sending', async t => {
  for (const action of ['run_card', 'code_card']) {
    const { writer, connected } = deferredWriter(t);
    const discovery = deferred(), tools = deferred(), calls = [];
    connected.resolve({
      listTools() { discovery.resolve(); return tools.promise; },
      callTool(...args) { calls.push(args); },
    });
    const f = await agentFixture(action, { writer });
    const { action: item } = await f.request();
    const approval = approve(f, item);
    await discovery.promise;
    f.clock.t = Date.parse(item.expires_at);
    tools.resolve({ tools: [{ name: `cfactory_${action}`, inputSchema: { properties: { agent: { type: 'string' } } } }] });
    const result = await approval;
    assert.deepEqual([result.status, f.entries.at(-1).state], [409, 'expired']);
    assert.deepEqual(calls, []);
  }
});

test('a late stop result still belongs to the originating call generation', async () => {
  const sent = deferred(), response = deferred();
  const f = await stopFixture({ writer: { apply() { sent.resolve(); return response.promise; } } });
  const { action } = await submitStop(f);
  const approval = approve(f, action);
  await sent.promise;
  await f.manager.startCall(2);
  response.resolve({ outcome: 'stopped' });
  await approval;
  assertStopSpeech(f, "FCT-9's tests was stopped. Later stages are held.", 1);
  assert.equal(f.events.some(event => event.type === 'action-result' && event.generation === 2), false);
});

test('recovery marks an executing stop uncertain without sending it', async () => {
  const f = await stopFixture({ unfinished: [{ ...stopProposal, stop: stopRun, id: 'old-stop', state: 'executing' }] });
  assert.equal(f.entries[0].state, 'uncertain');
  assert.equal(f.entries[0].detail, 'The result could not be confirmed.');
  assert.deepEqual(f.calls, []);
});

test('start proposals and upstream refusal text respect the stage stop switch', async () => {
  const sentence = 'A stop is still in progress on that stage, or has only just finished. Try again shortly.';
  const result = { outcome: 'failed', reason: 'stage_stopping', detail: 'Upstream refusal.' };
  for (const stageStop of [undefined, false, true]) {
    for (const action of ['test_card', 'run_card']) {
      const f = await stopFixture({ stageStop, result, propose: async () => ({ action, args: { card_key: 'FCT-9' } }) });
      f.card.stage_runs.test.status = 'stopping';
      const proposalResult = await f.manager.request('start work', 'Caller');
      if (stageStop) assert.deepEqual(proposalResult, { status: 409, text: sentence });
      else assert.equal(proposalResult.status, 202);
      f.card.stage_runs.test.status = 'stopped';
      const approved = await approve(f, await proposal(f));
      const text = stageStop ? sentence : 'FCT-9 failed. Upstream refusal.';
      assert.equal(approved.status, 200);
      assert.equal(approved.text, text);
      assert.equal(f.entries.at(-1).detail, stageStop ? sentence : result.detail);
      assertStopSpeech(f, text);
    }
  }
});

test('starting a stopping or stopped build still checks elevation first', async () => {
  const f = await elevationFixture('code_card', { stageStop: true });
  f.card.stage_runs.code = { status: 'stopping' };
  assert.equal((await f.request()).text, elevationDetail);
  f.card.stage_runs.code.status = 'stopped';
  assert.equal((await f.request()).text, elevationDetail);
  await f.grant();
  const proposed = await f.request();
  assert.equal(proposed.status, 202);
  assert.equal(proposed.action.effects.startsWork, true);
});

test('an elevated action that loses its grant ends even when its expired row cannot be written', async () => {
  let failedAppends = 0;
  const f = await elevationFixture('code_card', { append({ state }) {
    if (state !== 'expired') return;
    failedAppends++;
    throw new Error('journal unavailable');
  } });
  const grant = await f.grant();
  const action = await proposal(f);
  await f.grants.revoke(owner, { grantId: grant.grant_id });
  assert.equal(failedAppends, 1);
  assert.deepEqual(f.manager.list(true).pending, []);
  assert.deepEqual(await approve(f, action), { status: 403, text: elevationDetail });
  assert.deepEqual(f.calls, []);
});

for (const action of ['code_card', 'run_card']) {
  test(action + ' refuses missing, insufficient and mismatched grants before card lookup', async () => {
    for (const mode of ['null', 'absent', 'read', 'tests', 'sessionId', 'linkHash', 'projectId', 'offline']) {
      let reads = 0;
      const f = await elevationFixture(action, { ...(mode === 'null' && { grants: null }),
        getCard: async () => { reads++; return { error: true }; } });
      if (!['absent', 'null'].includes(mode)) await f.grant(['read', 'tests'].includes(mode) ? mode : 'branch-write');
      if (['sessionId', 'linkHash', 'projectId'].includes(mode)) f.ctx[mode] += '-other';
      if (mode === 'offline') f.ctx.isLive = () => false;
      const result = await f.request();
      assert.equal(result.status, 403, mode);
      assert.equal(result.text, elevationDetail);
      assert.equal(result.action.detail, elevationDetail);
      assert.equal(f.entries.at(-1).state, 'refused');
      assert.equal(f.events.at(-1).type, 'action-updated');
      assert.deepEqual(f.manager.list().pending, []);
      assert.equal(reads, 0);
      assert.equal(f.calls.length, 0);
    }
  });

  for (const mode of ['revoked', 'expired', 'ended']) {
    test(action + ' immediately expires pending proposals when the grant is ' + mode, async () => {
      const f = await elevationFixture(action);
      const grant = await f.grant();
      const item = await proposal(f);
      assert.equal(item.grant_id, grant.grant_id);
      assert.equal(Object.hasOwn(item.args, 'grant_id'), false);
      const { hash, ...payload } = item;
      assert.equal(hashPayload(payload), hash);
      if (mode === 'revoked') await f.grants.revoke(owner, { grantId: grant.grant_id });
      if (mode === 'expired') f.expire();
      if (mode === 'ended') f.grants.endCall(f.ctx.sessionId, 'call-ended');
      assert.deepEqual(f.manager.list(true).pending, []);
      const response = await approve(f, item);
      assert.deepEqual(response, { status: 403, text: elevationDetail });
      assert.equal(f.entries.at(-1).detail, elevationDetail);
      assert.equal((await f.request()).status, 403);
      assert.equal(f.calls.length, 0);
    });
  }

  for (const phase of ['card read', 'proposal audit', 'approval audit', 'dispatch read']) {
    test(action + ' refuses revocation during ' + phase, async () => {
      let reads = 0, revoke;
      const f = await elevationFixture(action, {
        getCard: async () => {
          reads++;
          if ((reads === 1 && phase === 'card read') || (reads === 2 && phase === 'dispatch read')) await revoke();
          return { card: f.card, inRepository: true };
        },
        append: async ({ state }) => {
          if ((state === 'proposed' && phase === 'proposal audit') || (state === 'approved' && phase === 'approval audit')) await revoke();
        },
      });
      const grant = await f.grant();
      revoke = () => f.grants.revoke(owner, { grantId: grant.grant_id });
      let result = await f.request();
      if (['approval audit', 'dispatch read'].includes(phase)) {
        result = await approve(f, result.action);
        assert.equal(f.entries.at(-1).reason, 'no-grant');
      }
      assert.deepEqual([result.status, result.text], [403, elevationDetail]);
      assert.deepEqual(f.manager.list(true).pending, []);
      assert.equal(f.calls.length, 0);
    });
  }

  test(action + ' checks the exact grant after connecting and before callTool', async (t) => {
    const { writer, connecting, connected } = deferredWriter(t);
    const f = await elevationFixture(action, { writer });
    const grant = await f.grant();
    const approval = approve(f, await proposal(f));
    await connecting.promise;
    await f.grants.revoke(owner, { grantId: grant.grant_id });
    await f.grant();
    const callTool = t.mock.fn();
    connected.resolve({ callTool });
    const response = await approval;
    assert.equal(callTool.mock.callCount(), 0);
    assert.deepEqual(response, { status: 403, text: elevationDetail });
    assert.equal(f.entries.at(-1).reason, 'grant-changed');
  });

  test(action + ' refuses replacement grant IDs at approval', async () => {
    let id = 'first';
    const f = await elevationFixture(action, { grants: { subscribe() {}, check: () => ({ ok: true, grant: { grant_id: id } }) } });
    const item = await proposal(f);
    id = 'replacement';
    assert.deepEqual(await approve(f, item), { status: 403, text: elevationDetail });
    assert.equal(f.entries.at(-1).reason, 'grant-changed');
    assert.equal(f.calls.length, 0);
  });
}

function editFixture(action, args, options = {}) {
  return elevationFixture(action, { ...options, propose: async () => ({
    action, args: { ...(action !== 'create_card' && { card_key: 'FCT-9' }), ...args },
  }) });
}

function assertElevationDenial(f, result) {
  assert.deepEqual([result.status, result.text], [403, elevationDetail]);
  assert.deepEqual(f.manager.list().pending, []);
  assert.equal(f.calls.length, 0);
}

test('build-dispatching card edit denies an untiered backlog card’s tier write at proposal', async () => {
  const f = await editFixture('update_card', { tier: 'low' });
  f.card.tier = null;
  assertElevationDenial(f, await f.request());
});

for (const [action, args, status] of [['move_card', { status: 'ready' }, 'blocked'], ['update_card', { title: 'Edit' }, 'ready']]) {
  test('build-dispatching card edit denies resumed hard-tier code via ' + action, async () => {
    const f = await editFixture(action, args);
    Object.assign(f.card, { tier: 'hard', status, stage_runs: { plan: { status: 'failed' }, code: { status: 'queued' } } });
    assertElevationDenial(f, await f.request());
  });
}

for (const [plan, action, args] of [
  [{ status: 'stopped', stop_relay_at: '2020-01-01T00:00:00Z' }, 'update_card', { title: 'Edit' }],
  [{ status: 'queued' }, 'reprioritise_card', { priority: 1 }],
]) {
  test('hard-tier queued code requires elevation when the plan is ' + plan.status, async () => {
    const f = await editFixture(action, args);
    Object.assign(f.card, { tier: 'hard', status: 'ready', stage_runs: { plan, code: { status: 'queued' } } });
    assertElevationDenial(f, await f.request());
  });
}

for (const status of ['stopping', 'stopped', 'failed']) {
  test('hard-tier queued code leaves one planning slot when the test stage is ' + status, async () => {
    const f = await editFixture('update_card', { title: 'Edit' }, { elevated: false });
    Object.assign(f.card, { tier: 'hard', status: 'ready', stage_runs: {
      plan: { status: 'failed' }, code: { status: 'queued' }, test: { status },
    } });
    for (let slot = 0; slot < 10; slot++) {
      const item = await proposal(f);
      assert.deepEqual(item.effects.stages, ['plan']);
      assert.doesNotMatch(item.effects.text, /build/i);
      assert.equal((await approve(f, item)).status, 200);
    }
    assert.match((await approve(f, await proposal(f))).text, /work limit/);
    assert.equal(f.calls.length, 10);
  });
}

for (const phase of ['proposal', 'approval', 'connection']) {
  const modes = phase === 'connection' ? ['revoked', 'expired', 'replacement', 'active'] : ['revoked', 'expired'];
  for (const mode of modes) {
    test('build-dispatching card edit with grant ' + mode + ' at ' + phase, async (t) => {
      const { writer, connecting, connected } = deferredWriter(t);
      const f = await editFixture('update_card', { title: 'Edit' }, { writer });
      f.card.status = 'ready';
      const grant = await f.grant();
      const callTool = t.mock.fn(async () => ({ content: [{ text: JSON.stringify(f.card) }] }));
      if (phase !== 'connection') connected.resolve({ callTool });
      const item = phase === 'proposal' ? null : await proposal(f);
      assert.equal(callTool.mock.callCount(), 0);
      let approval;
      if (phase === 'connection') {
        approval = approve(f, item);
        await connecting.promise;
      }
      if (mode === 'expired') f.expire();
      if (mode === 'revoked' || mode === 'replacement') await f.grants.revoke(owner, { grantId: grant.grant_id });
      if (mode === 'replacement') await f.grant();
      if (phase === 'connection') connected.resolve({ callTool });
      const result = await (approval || (item ? approve(f, item) : f.request()));
      assert.equal(callTool.mock.callCount(), mode === 'active' ? 1 : 0);
      if (mode === 'active') {
        assert.equal(result.status, 200);
        assert.equal(item.grant_id, grant.grant_id);
        const { hash, ...payload } = item;
        assert.equal(hashPayload(payload), hash);
      } else {
        assertElevationDenial(f, result);
      }
    });
  }
}

test('build-dispatching card edit detected by fresh effects despite matching timestamp', async () => {
  const f = await editFixture('update_card', { title: 'Edit' });
  f.card.status = 'ready';
  f.card.stage_runs.code = { status: 'done' };
  const item = await proposal(f);
  delete f.card.stage_runs.code;
  const result = await approve(f, item);
  assert.equal(result.status, 409);
  assert.equal(f.entries.at(-1).state, 'refused');
  assert.equal(f.calls.length, 0);
});

test('ordinary approval covers planning-only metadata, stopping code and writes with elevation off', async () => {
  for (const [action, args, elevated, tier, code] of [
    ['code_card', {}, false], ['run_card', {}, false], ['plan_card', {}, true], ['test_card', {}, true],
    ['create_card', { title: 'New' }, false], ['move_card', { status: 'ready' }, false],
    ['update_card', { title: 'Edit' }, true, 'hard'], ['reprioritise_card', { priority: 1 }, true, 'low', 'stopping'],
  ]) {
    const f = await editFixture(action, args, { elevated, grants: null });
    if (tier) Object.assign(f.card, { tier, status: 'ready' });
    if (code) f.card.stage_runs.code = { status: code };
    const item = await proposal(f);
    assert.equal(Object.hasOwn(item, 'grant_id'), false);
    assert.equal((await approve(f, item)).status, 200);
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0][3], undefined);
  }
});

const newDescription = '  Proposed\n\treplacement  ';
async function descriptionFixture(options = {}) {
  const f = setup({ propose: async () => ({ action: 'update_card',
    args: { card_key: 'FCT-9', description: newDescription } }), ...options });
  Object.assign(f.card, { description: ' Prior\ntext ', issue_ref: 'owner/repo#9' });
  await f.manager.recover();
  await f.manager.startCall(1);
  return f;
}

test('description update rejects a changed preview', async () => {
  const f = await descriptionFixture();
  const action = await proposal(f);
  const [pending] = f.manager.list().pending;
  assert.equal(pending.args.description, newDescription);
  assert.equal(pending.prior_description, f.card.description);
  f.card.description += ' ';
  assert.equal((await approve(f, action)).status, 409);
  assert.equal(f.calls.length, 0);
});

test('description previews refuse missing, unsafe and wrong-card reads', async () => {
  for (const change of [{ card_key: 'FCT-8' }, { updated_at: '' }, { description: undefined },
    { description: 'copied [redacted]' }, { description: KEY }, { issue_ref: undefined }, { issue_ref: 4 }]) {
    const f = await descriptionFixture();
    Object.assign(f.card, change);
    assert.equal((await f.manager.request('update description', 'Caller')).status, 409);
    assert.deepEqual(f.manager.list().pending, []);
    assert.equal(f.calls.length, 0);
  }
});

test('a model proposal with a pre-redacted description is refused before enqueue', async () => {
  const f = await descriptionFixture({ propose: async () => ({ action: 'create_card',
    args: { title: 'New', description: 'Use [redacted] here.' } }) });
  assert.equal((await f.manager.request('Use [redacted] here.', 'Caller')).status, 400);
  assert.deepEqual(f.manager.list().pending, []);
  assert.deepEqual(f.entries, []);
  assert.deepEqual(f.calls, []);
});

test('description approval binds timestamp, issue reference and requested card independently', async () => {
  for (const change of [{ issue_ref: 'org/new#9' }, { card_key: 'FCT-8' }, { updated_at: '2026-11-18T00:00:00Z' }]) {
    const f = await descriptionFixture();
    const action = await proposal(f);
    Object.assign(f.card, change);
    const result = await approve(f, action);
    assert.equal(result.status, 409);
    assert.match(result.text, /fresh proposal/);
    assert.equal(f.entries.at(-1).state, 'expired');
    assert.deepEqual(f.calls, []);
  }
});

test('preview hash binds both exact texts and the issue reference', async () => {
  const f = await descriptionFixture();
  const action = await proposal(f);
  const { hash, ...payload } = action;
  assert.equal(hashPayload(payload), hash);
  for (const changes of [{ args: { ...payload.args, description: newDescription.trimEnd() } },
    { prior_description: payload.prior_description.trimEnd() }, { issue_ref: 'org/new#9' }]) {
    const result = await approve(f, action, 'owner@example.com', hashPayload({ ...payload, ...changes }));
    assert.equal(result.status, 409);
    assert.deepEqual(f.calls, []);
  }
});

test('description proposals share the page and spoken summary and send only approved arguments', async () => {
  for (const [action, args] of [['update_card', { card_key: 'FCT-9', description: newDescription }],
    ['create_card', { title: 'New card', description: newDescription }]]) {
    const f = await descriptionFixture({ propose: async () => ({ action, args }) });
    const response = await f.manager.request('Describe it', 'Caller');
    assert.equal(response.status, 202);
    assert.equal(response.text, f.manager.list().pending[0].description);
    assert.ok(response.text.includes(response.action.effects.text));
    assert.match(response.text, /description is included/);
    assert.ok(!response.text.includes(newDescription) && !response.text.includes(f.card.description));
    assert.equal(f.calls.length, 0);
    const result = await approve(f, response.action);
    assert.equal(result.status, 200);
    assert.ok(!result.text.includes(newDescription));
    assert.deepEqual(f.calls[0][1], action === 'create_card' ? { ...args, repository_id: 1 } : args);
    assert.equal(f.entries.at(-1).args.description, newDescription);
  }
});

test('conflict and unconfirmed results use fixed copy in history, response and speech', async () => {
  for (const [outcome, reason, status, expected] of [
    ['refused', 'description_conflict', 409, /card and any linked issue.*fresh proposal/],
    ['uncertain', undefined, 200, /description save is unconfirmed.*card and any linked issue/],
  ]) {
    const f = await descriptionFixture({ result: { outcome, reason, detail: newDescription } });
    const result = await approve(f, await proposal(f));
    assert.equal(result.status, status);
    assert.match(result.text, expected);
    assert.equal(result.action.state, outcome);
    assert.equal(f.entries.at(-1).detail, result.text);
    assert.equal(f.events.at(-1).action.text, result.text);
    assert.equal(f.calls.length, 1);
  }
});

function descriptionWriter(t, client) {
  const fs = require('node:fs');
  const path = require('node:path');
  const { createCfactoryWriter } = require('@rfactory/core/src/sinks/cfactory-write.js');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'description-writer-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const writeKeyFile = path.join(dir, 'key');
  fs.writeFileSync(writeKeyFile, KEY, { mode: 0o600 });
  return createCfactoryWriter({ writeKeyFile, redactor: makeRedactor([]), client });
}

for (const cause of ['ended', 'expired']) {
  test('review: description discovery finishes after the call ' + cause, async t => {
    const entered = deferred(), discovery = deferred();
    const calls = [];
    const writer = descriptionWriter(t, {
      listTools() { entered.resolve(); return discovery.promise; },
      callTool(req) { calls.push(req); return { isError: true }; },
    });
    const f = await descriptionFixture({ writer });
    const action = await proposal(f);
    const approving = approve(f, action);
    await entered.promise;
    if (cause === 'ended') await f.manager.endCall();
    else f.clock.t = Date.parse(action.expires_at);
    discovery.resolve({ tools: [{ name: 'cfactory_update_card', inputSchema: { properties: { description: { type: 'string' } } } }] });
    const result = await approving;
    assert.equal(calls.length, 0);
    assert.equal(result.status, 409);
    assert.equal(f.entries.at(-1).state, 'expired');
  });
}

for (const field of ['prior', 'proposed']) {
  test('review: wrapped configured secret in ' + field + ' description prevents enqueue', async () => {
    const secret = 'synthetic~credential~fixture';
    for (const lead of ['', 'A synthetic fixture for this test only: ']) {
      const wrapped = lead + secret.slice(0, 9) + '\n  ' + secret.slice(9);
      const f = await descriptionFixture({ secrets: [secret], propose: async () => ({ action: 'update_card', args: {
        card_key: 'FCT-9', description: field === 'proposed' ? wrapped : newDescription } }) });
      if (field === 'prior') f.card.description = wrapped;
      assert.ok((await f.manager.request('update description', 'Caller')).status >= 400);
      assert.deepEqual(f.entries, []);
      assert.deepEqual(f.calls, []);
    }
  });
}

test('review: conflicting nested GitLab issue path cannot be proposed in a bound project', async () => {
  const f = await descriptionFixture({ rebind: async () => binding });
  await f.manager.startCall(2, { binding, view: projectView(f) });
  f.card.issue_ref = 'owner/subgroup/first#9';
  const response = await f.manager.request('update description', 'Caller');
  assert.equal(response.status, 409);
  assert.deepEqual(f.entries, []);
  assert.deepEqual(f.calls, []);
});

test('review: padded criteria with a description are refused before preview', async () => {
  const f = await descriptionFixture({ propose: async () => ({ action: 'create_card', args: {
    title: 'New', status: 'ready', description: newDescription, acceptance_criteria: ['  verify it\t'] } }) });
  assert.equal((await f.manager.request('create card', 'Caller')).status, 400);
  assert.deepEqual(f.entries, []);
  assert.deepEqual(f.calls, []);
});

test('review: spoken description sync warning includes the work outcome', async () => {
  for (const [outcome, work] of [['done (started)', /work started/], ['done, start failed', /work did not start/]]) {
    const f = await descriptionFixture({ result: { outcome, card: { github_sync_error: 'provider error' },
      detail: 'The card description was saved. Issue sync reported an error. Check the linked issue.' } });
    f.card.status = 'ready';
    const result = await approve(f, await proposal(f));
    assert.match(result.text, work);
    assert.match(result.text, /card description was saved.*sync reported an error/);
    assert.equal(f.events.at(-1).action.text, result.text);
  }
});

test('re-review: approval rejects a renamed repository with the same numeric id', async () => {
  const f = setup({ rebind: async () => ({ ...binding, repositories: [{ id: 1, path: 'owner/renamed' }] }) });
  await f.manager.recover();
  await f.manager.startCall(1, { binding, view: projectView(f) });
  const result = await approve(f, await proposal(f));
  assert.equal(result.status, 409);
  assert.match(result.text, /fresh proposal/);
  assert.equal(f.calls.length, 0);
});

for (const action of ['create_card', 'update_card']) {
  test('re-review: ' + action + ' previews and binds the verified issue creation target', async t => {
    const args = action === 'create_card' ? { title: 'New', status: 'ready', repository_id: 1 } : { card_key: 'FCT-9' };
    const sent = [];
    const writer = descriptionWriter(t, {
      listTools: async () => ({ tools: [{ name: 'cfactory_' + action, inputSchema: { properties: { description: { type: 'string' } } } }] }),
      callTool: async request => {
        sent.push(request.arguments);
        return { content: [{ text: JSON.stringify({ card_key: 'FCT-9', issue_ref: 'owner/first#5',
          description: '_Planned on the CFactory board as `FCT-9`._\n\n' + newDescription }) }] };
      },
    });
    const f = await descriptionFixture({ writer, rebind: async () => binding,
      propose: async () => ({ action, args: { ...args, description: newDescription } }) });
    Object.assign(f.card, { issue_ref: null, status: 'backlog' }); // absent attempt is unknown
    const target = { project: 'owner/first', connection_id: 9, provider: 'gitlab', base_url: 'https://gitlab.example' };
    let current = { ...target, project: 'other/repo' };
    const view = { ...projectView(f), issueCreationTarget: async () => current };
    await f.manager.startCall(2, { binding, view });
    assert.equal((await f.manager.request('propose it', 'Caller')).status, 409);
    current = target;
    const proposed = await proposal(f);
    assert.deepEqual(proposed.issue_creation_target, target);
    assert.match(proposed.effects.text, /gitlab\.example.*owner\/first/);
    const { hash, ...payload } = proposed;
    assert.equal(hashPayload(payload), hash);
    assert.notEqual(hashPayload({ ...payload, issue_creation_target: { ...target, connection_id: 8 } }), hash);
    assert.equal(sent.length, 0);
    current = { ...target, connection_id: 8 };
    const result = await approve(f, proposed);
    assert.equal(result.status, 409);
    assert.match(result.text, /fresh proposal/);
    assert.equal(sent.length, 0);
    current = target;
    const confirmed = await approve(f, await proposal(f));
    assert.equal(confirmed.action.state, 'done');
    assert.deepEqual(sent, [proposed.args]);
  });
}

test('preview regression: existing card descriptions with short headings can be updated', async () => {
  const f = await descriptionFixture();
  f.card.description = 'Subsystems\nAuthentication\nConfiguration\nMonitoring';
  const action = await proposal(f);
  assert.equal(action.prior_description, f.card.description);
  assert.equal((await approve(f, action)).status, 200);
  assert.equal(f.calls.length, 1);
});


test('approved note rebinds after writer connection and checks access again after the read', async t => {
  const fs = require('node:fs');
  const dir = fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'agreed-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(dir + '/key', KEY, { mode: 0o600 });
  for (const change of ['path', 'removed', 'access', 'deadline']) {
    const connection = deferred(), connecting = deferred(), reading = deferred(), release = deferred();
    let fresh = { ...binding, writable: true }, access = true, sends = 0, reads = 0;
    const writer = require('@rfactory/core/src/sinks/cfactory-write.js').createCfactoryWriter({
      writeKeyFile: dir + '/key', redactor: makeRedactor([]), timeoutMs: change === 'deadline' ? 30 : 1000,
      connectClient: () => { connecting.resolve(); return connection.promise; },
    });
    const f = setup({ agreed: true, writer, rebind: async () => {
      if (++reads > 1) { reading.resolve(); await release.promise; }
      return fresh;
    } });
    await f.manager.recover();
    const result = await f.manager.submitAgreedCard({ kind: 'action', id: 'note', text: 'Exact title' }, 'owner@example.com', {
      projectId: binding.projectId, setId: 'set', sourceHash: 'a'.repeat(64), sourceExpiresAt: f.clock.now() + 20000,
      current: () => access,
    });
    assert.equal(result.status, 202);
    await f.manager.startCall(1); await f.manager.endCall();
    const approval = approve(f, result.action);
    await connecting.promise;
    assert.equal(reads, 1);
    if (change === 'path') fresh = { ...fresh, repositories: [{ id: 1, path: 'changed/path' }] };
    if (change === 'removed') fresh = { ...fresh, repositories: [] };
    connection.resolve({ callTool: () => { sends++; } });
    await reading.promise;
    if (change === 'access') access = false;
    if (change !== 'deadline') release.resolve();
    assert.equal((await approval).status, 409);
    release.resolve();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(sends, 0);
    assert.equal(f.entries.at(-1).state, 'refused');
  }
});

test('ordinary and agreed actions have independent caps and an audit error refuses before dispatch', async () => {
  const f = setup({ agreed: true, rebind: async () => ({ ...binding, writable: true }),
    append: async row => { if (row.state === 'executing') throw new Error('audit unavailable'); } });
  await f.manager.recover();
  await f.manager.startCall(1);
  const stage = () => f.manager.submitAgreedCard({ id: 'note', kind: 'action', text: 'Add test' }, 'owner@example.com', {
    projectId: binding.projectId, setId: 'set', sourceHash: 'b'.repeat(64), sourceExpiresAt: f.clock.now() + 60000, current: () => true,
  });
  for (let i = 0; i < 5; i++) {
    assert.equal((await stage()).status, 202);
    await proposal(f);
  }
  assert.equal((await stage()).status, 409);
  assert.equal((await f.manager.request('move FCT-9', 'Someone')).status, 409);
  await f.manager.endCall();
  const remaining = f.manager.list().pending;
  assert.equal(remaining.length, 5);
  const [first] = remaining;
  assert.equal(Date.parse(first.expires_at), f.clock.now() + 60000);
  assert.equal((await approve(f, first)).status, 500);
  assert.equal(f.entries.at(-1).state, 'refused');
  assert.equal(f.calls.length, 0);
  f.clock.t += 60000;
  assert.equal((await approve(f, remaining[1])).status, 409);
  assert.equal(f.calls.length, 0);
});

test('only the newest 100 approved-note results survive recovery and call rotation', async () => {
  const unfinished = Array.from({ length: 101 }, (_, i) => ({
    id: 'note-' + i, origin: 'approved_note', meeting_id: null, state: 'executing',
  }));
  const f = setup({ unfinished, agreed: true, rebind: async () => ({ ...binding, writable: true }) });
  await f.manager.recover();
  const expected = unfinished.slice(1).map(item => item.id);
  assert.deepEqual(f.manager.list().history.map(item => item.id), expected);
  await f.manager.startCall(1);
  assert.deepEqual(f.manager.list().history.map(item => item.id), expected);
  assert.equal(f.entries.length, 101);
  const { action } = await f.manager.submitAgreedCard({ id: 'fresh', kind: 'action', text: 'Fresh title' }, 'owner@example.com', {
    projectId: binding.projectId, setId: 'set', sourceHash: 'a'.repeat(64), sourceExpiresAt: f.clock.now() + 60000, current: () => true,
  });
  assert.equal((await f.manager.reject(action.id, 'owner@example.com', action.hash)).status, 200);
  assert.deepEqual(f.manager.list().pending, []);
  const rejected = f.entries.at(-1);
  assert.deepEqual([rejected.id, rejected.origin, rejected.state, rejected.rejected_by],
    [action.id, 'approved_note', 'rejected', 'owner@example.com']);
  assert.equal(f.manager.list().history.at(-1).state, 'rejected');
  assert.equal((await approve(f, action)).status, 409);
  assert.deepEqual(f.calls, []);
  assert.deepEqual(f.manager.list().history.map(item => item.id), [...expected.slice(1), action.id]);
});

for (const state of ['rejected', 'expired']) {
  test('an agreed note can be proposed again when journaling ' + state + ' fails', async () => {
    const owner = 'owner@example.com';
    let failures = 0;
    const f = setup({ agreed: true, rebind: async () => ({ ...binding, writable: true }),
      append: async row => {
        if (row.state === state && !failures) { failures++; throw new Error('journal unavailable'); }
      } });
    await f.manager.recover();
    let expire;
    f.clock.setTimeout = fn => { expire = fn; return { unref() {} }; };
    f.clock.clearTimeout = () => {};
    const notes = require('../notes.js').createNotesManager({ actions: f.manager, record: f.record, redactor: makeRedactor([]),
      roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: owner, RFACTORY_APPROVERS: owner }),
      clock: { now: () => f.clock.now(), setTimeout, clearTimeout } });
    const projectId = binding.projectId;
    notes.startCall(1, { project: { id: projectId, repositories: binding.repositories }, writable: true });
    notes.note({ kind: 'action', text: 'Check logs' }, { generation: 1 });
    notes.endCall();
    const list = () => notes.list(owner, projectId).sets[0];
    const set = list();
    assert.equal((await notes.approve(set.id, owner, set.hash, projectId)).status, 200);
    const propose = () => notes.propose(set.id, set.notes[0].id, owner, { what: 'agreed_card' }, projectId);
    assert.equal((await propose()).status, 202);
    const [first] = f.manager.list().pending;
    if (state === 'rejected') {
      assert.deepEqual(await f.manager.reject(first.id, owner, first.hash),
        { status: 500, text: 'The rejection could not be recorded.' });
    } else {
      f.clock.t = Date.parse(first.expires_at);
      expire();
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.equal(failures, 1);
    assert.equal(list().proposals[0].state, state);
    assert.equal(list().notes[0].can_propose_agreed_card, true);
    assert.equal((await approve(f, first)).status, 409);
    assert.equal((await propose()).status, 202);
    const [next] = f.manager.list().pending;
    assert.notEqual(next.id, first.id);
    assert.equal(f.entries.at(-1).id, next.id);
    assert.deepEqual(f.calls, []);
  });
}

test('agent proposals use the frozen project and repository view for create and existing cards', async () => {
  const f = setup();
  let live = false, views = 0, snapshots = 0;
  const view = { snapshot() { snapshots++; return { items: [{ id: 'FCT-9' }] }; },
    getCard: async () => ({ inRepository: true, card: f.card, repositoryId: 7 }) };
  const propose = (proposal, id = binding.projectId) => f.manager.submitAgent('writer', id, 1, proposal, frozen => {
    assert.equal(frozen, binding); views++; return view;
  });
  await f.manager.startCall(1, { binding, grantCtx: { isLive: () => live } });
  assert.equal((await propose(create)).status, 409);
  live = true;
  assert.equal((await propose(create, 'other-project-same-repositories')).status, 409);
  assert.equal(views, 0);
  assert.equal((await propose(create)).status, 400);
  for (const repository_id of [7, 2]) {
    const response = await propose({ action: 'create_card', args: { title: 'Create', repository_id } });
    assert.equal(response.status, repository_id === 2 ? 202 : 400);
  }
  assert.equal((await propose({ action: 'plan_card', args: { card_key: '../bad' } })).status, 400);
  assert.equal(snapshots, 0);
  for (const card_key of ['missing', 'FCT-9']) {
    assert.equal((await propose({ action: 'plan_card', args: { card_key } })).status, 400);
  }
  assert.equal(f.entries.length, 1);
});

for (const phase of ['snapshot', 'getCard', 'append']) {
  test('call replacement during agent ' + phase + ' prevents publication', async () => {
    const entered = deferred(), release = deferred();
    async function hold(at) { if (at === phase) { entered.resolve(); await release.promise; } }
    const f = setup({ append: async row => { if (row.state === 'proposed') await hold('append'); } });
    const view = { async snapshot() { await hold('snapshot'); return { items: [{ id: 'FCT-9' }] }; },
      async getCard() { await hold('getCard'); return { inRepository: true, repositoryId: 1, card: f.card }; } };
    const target = { binding, grantCtx: { isLive: () => true } };
    await f.manager.startCall(1, target);
    const result = f.manager.submitAgent('writer', binding.projectId, 1, move, () => view);
    await entered.promise;
    await f.manager.startCall(2, target);
    release.resolve();
    assert.equal((await result).status, 409);
    assert.deepEqual(f.manager.list(true).pending, []);
    assert.ok(!f.events.some(event => event.type === 'action-pending'));
    assert.deepEqual(f.entries.map(row => row.state), phase === 'append' ? ['proposed', 'expired'] : []);
    assert.deepEqual(f.calls, []);
  });
}

test('merge: an elevated description write keeps the elevation, lifetime and conflict outcomes apart', async () => {
  for (const [name, status, text] of [
    ['grant lost', 403, /Needs elevation/],
    ['lifetime over', 409, /card and any linked issue.*fresh proposal/],
    ['conflict', 409, /card and any linked issue.*fresh proposal/],
    ['sent', 200, /FCT-9/],
  ]) {
    let f;
    const writer = { apply: async (action, args, before, check, checkBinding, creation) => {
      assert.equal(typeof check, 'function');
      assert.ok(!checkBinding && !creation);
      if (name === 'grant lost') f.expire();
      if (name === 'lifetime over') f.clock.t += 11 * 60 * 1000;
      const grant = check();
      if (!grant.ok) return { outcome: 'refused', reason: grant.reason };
      return name === 'conflict' ? { outcome: 'refused', reason: 'description_conflict' } : { outcome: 'done', card: f.card };
    } };
    f = await elevationFixture('update_card', { writer,
      propose: async () => ({ action: 'update_card', args: { card_key: 'FCT-9', tier: 'medium', description: newDescription } }) });
    Object.assign(f.card, { description: 'Prior text', issue_ref: 'owner/repo#9' });
    await f.grant();
    const response = await f.request();
    assert.equal(response.status, 202, name);
    assert.ok(response.action.grant_id, name);
    const result = await approve(f, response.action);
    assert.equal(result.status, status, name + ' ' + result.text);
    assert.match(result.text, text, name);
    assert.equal(f.entries.at(-1).state, { 'grant lost': 'refused', 'lifetime over': 'expired', conflict: 'refused', sent: 'done' }[name], name);
  }
});

for (const change of ['mismatched text', 'linked issue', 'description conflict', 'binding drift', 'access lost',
  'expired during discovery', 'expired before discovery']) {
  test('approved note description dispatch with ' + change, async t => {
    const entered = deferred(), release = deferred(), sends = [];
    const owner = 'owner@example.com', projectId = binding.projectId;
    let repository = binding.repositories[0], access = true, expiresAt, discoveries = 0;
    const writer = descriptionWriter(t, {
      async listTools() {
        discoveries++;
        entered.resolve();
        await release.promise;
        return { tools: [{ name: 'cfactory_create_card', inputSchema: { properties: { description: { type: 'string' } } } }] };
      },
      callTool(request) {
        sends.push(request);
        const result = change === 'description conflict' ? { error: 'Conflict', reason: 'description_conflict' }
          : { card_key: 'FCT-7', issue_ref: change === 'linked issue' ? 'owner/first#7' : null,
              description: change === 'mismatched text' ? 'Other' : request.arguments.description };
        return { content: [{ text: JSON.stringify(result) }] };
      },
    });
    const f = setup({ agreed: true, agreedDetails: true, writer,
      rebind: async () => ({ projectId, writable: true, repositories: [repository] }),
      append: row => { if (row.state === 'executing' && change === 'expired before discovery') f.clock.t = expiresAt; } });
    await f.manager.recover();
    const notes = require('../notes.js').createNotesManager({ actions: f.manager, roles: { has: () => access },
      record: f.record, redactor: makeRedactor([]), clock: { now: () => f.clock.now(), setTimeout, clearTimeout } });
    notes.startCall(1, { project: { id: projectId, repositories: [repository] }, writable: true });
    notes.note({ kind: 'action', text: 'Check logs', owner: 'Ada' }, { generation: 1 });
    notes.endCall();
    const [set] = notes.list(owner, projectId).sets;
    assert.equal((await notes.approve(set.id, owner, set.hash, projectId)).status, 200);
    const propose = () => notes.propose(set.id, set.notes[0].id, owner, { what: 'agreed_card' }, projectId);
    assert.equal((await propose()).status, 202);
    const [action] = f.manager.list().pending;
    expiresAt = Date.parse(action.expires_at);
    const approving = approve(f, action);
    if (change !== 'expired before discovery') {
      await Promise.race([entered.promise, approving.then(() => assert.fail('expected capability discovery'))]);
      if (change === 'binding drift') repository = { ...repository, path: 'other/board' };
      if (change === 'access lost') access = false;
      if (change === 'expired during discovery') f.clock.t = expiresAt;
      release.resolve();
    }
    const result = await approving;
    assert.equal(discoveries, change === 'expired before discovery' ? 0 : 1);
    if (['mismatched text', 'linked issue', 'description conflict'].includes(change)) {
      assert.deepEqual(sends, [{ name: 'cfactory_create_card', arguments: action.args }]);
      assert.equal(result.action.state, 'uncertain');
      assert.equal((await propose()).status, 409);
    } else {
      assert.deepEqual(sends, []);
      assert.equal(result.status, 409);
      if (change.startsWith('expired')) {
        assert.equal(result.text, 'This action has expired.');
        assert.equal(f.entries.at(-1).state, 'expired');
      }
    }
  });
}

const RUN_IDS = { plan: '11111111-abcd-4abc-8abc-123456789abc', code: '22222222-abcd-4abc-8abc-123456789abc',
  test: '33333333-abcd-4abc-8abc-123456789abc' };
const NEW_RUN = '44444444-abcd-4abc-8abc-123456789abc';
const SERVICES = { plan: 'pfactory', code: 'aifactory', test: 'tfactory' };
const attempt = stage => ({ stage, run_id: RUN_IDS[stage], repository_id: 1 });
const startedBy = (...stages) => ({ card_key: 'FCT-9', runs: stages.map(attempt) });
const running = (stage, extra = {}) => ({ run_id: RUN_IDS[stage], revision: 5, repository_id: 1, status: 'dispatched',
  service: SERVICES[stage], ...extra });
const settled = async () => { for (let i = 0; i < 20; i++) await new Promise(resolve => setImmediate(resolve)); };
const notStopped = work => `Revoke could not stop FCT-9's ${work}. Check the board.`;
const couldNotTell = key => `Revoke could not tell whether work on ${key} is still running. Check the board.`;

// `write` answers the approved action, `stop` answers each stop_stage.
async function revokeFixture({ action = 'code_card', args = { card_key: 'FCT-9' }, stages = ['code'], write, stop, ...options } = {}) {
  const sent = [], writes = [];
  const writer = { apply: async (name, sentArgs) => {
    if (name === 'stop_stage') { sent.push(sentArgs); return stop ? stop(sentArgs, sent.length) : { outcome: 'stopped' }; }
    writes.push(name);
    return write ? write(writes.length) : { outcome: 'done (started)', detail: 'Work started.', card: null, started: startedBy(...stages) };
  } };
  const f = await elevationFixture(action, { stageStop: true, writer, propose: async () => ({ action, args }), ...options });
  const grant = await f.grant();
  const run = async () => {
    const response = await f.request();
    assert.equal(response.status, 202);
    return approve(f, response.action);
  };
  const runs = (values) => { f.card.stage_runs = values; };
  const revoke = async (grantId = grant.grant_id) => {
    assert.equal((await f.grants.revoke(owner, { grantId })).status, 200);
    await settled();
  };
  const stopRows = () => [...new Map(f.entries.filter(row => row.action === 'stop_stage').map(row => [row.id, row])).values()];
  const spoken = () => f.events.filter(event => event.type === 'action-result').map(event => event.action.text);
  return { ...f, sent, writes, grantRow: grant, run, runs, revoke, stopRows, spoken };
}
const allRunning = f => f.runs({ plan: running('plan'), code: running('code'), test: running('test') });

test('revoke stops the build the grant started', async () => {
  const f = await revokeFixture();
  assert.equal((await f.run()).status, 200);
  f.runs({ code: running('code') });
  await f.revoke();
  assert.deepEqual(f.sent, [{ card_key: 'FCT-9', stage: 'code', run_id: RUN_IDS.code, revision: 5, repository_id: 1 }]);
  const [row] = f.stopRows();
  assert.deepEqual([row.state, row.proposed_by, row.grant_id, row.detail],
    ['stopped', 'Revoke', f.grantRow.grant_id, "FCT-9's build was stopped. Later stages are held."]);
  assert.deepEqual(f.entries.filter(entry => entry.id === row.id).map(entry => entry.state), ['executing', 'stopped']);
  assert.equal(f.spoken().at(-1), row.detail);
  assert.equal(f.manager.list().history.some(item => item.id === row.id), true);
});

test('revoke stops several stages in order: test, code, then plan, one at a time', async () => {
  const first = deferred();
  const f = await revokeFixture({ action: 'run_card', stages: ['plan', 'code', 'test'],
    stop: (args, count) => count === 1 ? first.promise : { outcome: 'stopped' } });
  await f.run();
  allRunning(f);
  await f.revoke();
  assert.deepEqual(f.sent.map(args => args.stage), ['test']);
  first.resolve({ outcome: 'stopped' });
  await settled();
  assert.deepEqual(f.sent, ['test', 'code', 'plan'].map(stage => ({ card_key: 'FCT-9', stage, run_id: RUN_IDS[stage], revision: 5, repository_id: 1 })));
});

test('revoke before the reply stops the attempt once it is reported, even after a second grant', async () => {
  const reply = deferred(), writing = deferred();
  const f = await revokeFixture({ write: () => { writing.resolve(); return reply.promise; } });
  const approval = f.run();
  await writing.promise;
  f.runs({ code: running('code') });
  await f.revoke();
  assert.deepEqual(f.sent, []);
  await f.grant();
  reply.resolve({ outcome: 'done (started)', detail: 'Work started.', card: null, started: startedBy('code') });
  await approval;
  await settled();
  assert.equal(f.sent.length, 1);
  assert.equal(f.stopRows()[0].grant_id, f.grantRow.grant_id);
});

test('revoke says to check the board when a reply is unknown, before and after revoke', async () => {
  for (const [late, write] of [[false, () => ({ outcome: 'uncertain', card: null, started: null })],
    [true, () => ({ outcome: 'uncertain', card: null, started: null })], [false, () => { throw new Error('lost'); }]]) {
    const gate = deferred(), writing = deferred();
    const f = await revokeFixture({ write: async () => { writing.resolve(); if (late) await gate.promise; return write(); } });
    const approval = f.run();
    await writing.promise;
    if (late) await f.revoke();
    gate.resolve();
    await approval;
    if (!late) await f.revoke();
    await settled();
    assert.deepEqual(f.sent, []);
    const [row] = f.stopRows();
    assert.deepEqual([row.state, row.detail], ['uncertain', couldNotTell('FCT-9')]);
    assert.equal(f.spoken().includes(row.detail), true);
  }
  const f = await revokeFixture({ action: 'create_card', args: { title: 'New', tier: 'low', status: 'ready' },
    write: () => ({ outcome: 'uncertain', card: null, started: null }) });
  await f.run();
  await f.revoke();
  assert.equal(f.stopRows()[0].detail, couldNotTell('a new card'));
});

test('revoke uses the card key create_card returned', async () => {
  const f = await revokeFixture({ action: 'create_card', args: { title: 'New', tier: 'low', status: 'ready' } });
  await f.run();
  f.runs({ code: running('code') });
  await f.revoke();
  assert.equal(f.sent[0].card_key, 'FCT-9');
});

test('revoke leaves replaced, finished and stopping runs alone', async () => {
  for (const extra of [{ run_id: NEW_RUN }, { status: 'done' }, { status: 'failed' }, { status: 'stopped' }, { status: 'stopping' }]) {
    const f = await revokeFixture();
    await f.run();
    f.runs({ code: running('code', extra) });
    await f.revoke();
    assert.deepEqual([f.sent, f.stopRows()], [[], []], JSON.stringify(extra));
  }
});

test('revoke reports a run it cannot identify and sends nothing', async () => {
  const bad = [{ code: running('code', { repository_id: 2 }) }, { code: running('code', { repository_id: 2, status: 'done' }) },
    { code: running('code', { run_id: undefined }) }, { code: running('code', { service: 'tfactory' }) }, {}];
  for (const runs of bad) {
    const f = await revokeFixture();
    await f.run();
    f.runs(runs);
    await f.revoke();
    assert.deepEqual(f.sent, []);
    assert.deepEqual(f.stopRows().map(row => [row.state, row.detail]), [['uncertain', notStopped('build')]]);
  }
  let broken = false, card;
  const f = await revokeFixture({ getCard: async () => { if (broken) throw new Error('down'); return { card, inRepository: true }; } });
  card = f.card;
  await f.run();
  broken = true;
  await f.revoke();
  assert.deepEqual([f.sent, f.stopRows()[0].detail], [[], notStopped('build')]);
});

test('revoke retries a revision mismatch once and closes the row', async () => {
  const mismatch = { outcome: 'refused', reason: 'revision_mismatch' };
  for (const [change, sends, state, detail] of [
    [{ revision: 6 }, 2, 'stopped', "FCT-9's build was stopped. Later stages are held."],
    [{ run_id: NEW_RUN }, 1, 'refused', 'That run has changed or finished. Nothing was stopped.'],
    [{ run_id: undefined }, 1, 'uncertain', notStopped('build')],
  ]) {
    let f;
    f = await revokeFixture({ stop: (args, count) => {
      if (count > 1) return { outcome: 'stopped' };
      f.runs({ code: running('code', change) });
      return mismatch;
    } });
    await f.run();
    f.runs({ code: running('code') });
    await f.revoke();
    assert.equal(f.sent.length, sends);
    if (sends === 2) assert.equal(f.sent[1].revision, 6);
    assert.deepEqual(f.stopRows().map(row => [row.state, row.detail]), [[state, detail]]);
  }
  const f = await revokeFixture({ stop: () => mismatch });
  await f.run();
  f.runs({ code: running('code') });
  await f.revoke();
  assert.equal(f.sent.length, 2);
  assert.deepEqual(f.stopRows().map(row => [row.state, row.detail]), [['refused', notStopped('build')]]);
});

test('revoke reports failed, refused and uncertain stops and carries on', async () => {
  for (const [stop, state] of [[() => ({ outcome: 'failed' }), 'failed'],
    [() => ({ outcome: 'refused', reason: 'not_stoppable' }), 'refused'], [() => { throw new Error('lost'); }, 'uncertain']]) {
    const f = await revokeFixture({ action: 'run_card', stages: ['code', 'test'], stop });
    await f.run();
    allRunning(f);
    await f.revoke();
    assert.equal(f.sent.length, 2);
    assert.deepEqual(f.stopRows().map(row => [row.state, row.detail]), [[state, notStopped('tests')], [state, notStopped('build')]]);
  }
});

test('revoke confirms an accepted stop', async () => {
  const f = await revokeFixture({ stop: () => ({ outcome: 'stop accepted' }) });
  await f.run();
  f.runs({ code: running('code') });
  const timers = [];
  f.clock.setTimeout = fn => { timers.push(fn); return {}; };
  f.clock.clearTimeout = () => {};
  await f.revoke();
  assert.equal(f.stopRows()[0].state, 'stop accepted');
  f.runs({ code: running('code', { status: 'stopped' }) });
  timers.at(-1)();
  await settled();
  assert.equal(f.stopRows()[0].state, 'stopped');
});

test('revoke stops a duplicated attempt once, even when the record cannot be written', async () => {
  let failing = false;
  const f = await revokeFixture({ append: ({ action }) => { if (failing && action === 'stop_stage') throw new Error('disk'); } });
  await f.run();
  await f.run();
  assert.equal(f.writes.length, 2);
  f.runs({ code: running('code') });
  failing = true;
  await f.revoke();
  assert.equal(f.sent.length, 1);
  assert.equal(f.spoken().at(-1), "FCT-9's build was stopped. Later stages are held.");
});

test('revoke sends the stop but says nothing into a call that replaced or ended mid-stop', async () => {
  for (const change of [f => f.manager.startCall(2), f => f.manager.endCall()]) {
    const card = deferred(), reading = deferred();
    let hold = false, current;
    const f = await revokeFixture({ getCard: async () => {
      if (hold) { reading.resolve(); await card.promise; }
      return { card: current, inRepository: true };
    } });
    current = f.card;
    await f.run();
    f.runs({ code: running('code') });
    hold = true;
    await f.revoke();
    await reading.promise;
    await change(f);
    card.resolve();
    await settled();
    assert.equal(f.sent.length, 1);
    assert.equal(f.events.filter(event => event.type === 'action-result').at(-1).generation, 1);
  }
});

test('revoke only: expiry, call end, switches off, plan_card and another grant stop nothing', async () => {
  for (const [options, end] of [
    [{}, f => f.expire()],
    [{}, f => f.grants.endCall('session', 'call-ended')],
    [{ stageStop: false }, f => f.revoke()],
    [{ stageStop: undefined }, f => f.revoke()],
    [{ elevated: false }, f => f.revoke()],
    [{ action: 'plan_card', stages: ['plan'] }, f => f.revoke()],
  ]) {
    const f = await revokeFixture(options);
    await f.run();
    assert.equal(f.writes.length, 1);
    allRunning(f);
    await end(f);
    await settled();
    assert.deepEqual([f.sent, f.stopRows()], [[], []]);
  }
  const f = await revokeFixture();
  await f.run();
  f.grants.endCall('session', 'call-ended');
  const second = await f.grant();
  allRunning(f);
  await f.revoke(second.grant_id);
  assert.deepEqual([f.sent, f.stopRows()], [[], []]);
});

const deleteProposal = { action: 'delete_card', args: { card_key: 'FCT-9' } };
const deleted = { outcome: 'done', detail: 'Card deleted.', card: null };
const busyText = 'FCT-9 has a stage running or queued. Nothing was deleted.';
async function deleteFixture(options = {}) {
  const f = setup({ propose: async () => deleteProposal, result: deleted, ...options });
  await f.manager.recover();
  await f.manager.startCall(1);
  return { ...f, request: () => f.manager.request('delete FCT-9', 'Caller') };
}

test('a delete waits for approval, is sent once and says the card was deleted', async () => {
  const f = await deleteFixture();
  const { status, action } = await f.request();
  assert.equal(status, 202);
  assert.deepEqual(f.calls, []);
  assert.equal((await approve(f, action)).text, 'FCT-9 was deleted.');
  assert.equal((await approve(f, action)).status, 409);
  assert.equal(f.calls.length, 1);
  assert.deepEqual(f.calls[0].slice(0, 2), ['delete_card', { card_key: 'FCT-9' }]);
  assert.equal(f.entries.at(-1).state, 'done');
});

test('a delete for an unknown key or another project is refused and nothing is sent', async () => {
  for (const options of [
    { propose: async () => ({ action: 'delete_card', args: { card_key: 'FCT-8' } }) },
    { getCard: async () => ({ card: {}, inRepository: false }) },
  ]) {
    const f = await deleteFixture(options);
    assert.equal((await f.request()).status, 400);
    assert.deepEqual(f.manager.list().pending, []);
    assert.deepEqual(f.calls, []);
  }
});

test('a card gone or moved out of the project after the proposal is not deleted', async () => {
  for (const later of [() => ({ error: 'card not found' }), (card) => ({ card, inRepository: false }),
    () => { throw new Error('gone'); }]) {
    let gone = false;
    const card = { card_key: 'FCT-9', title: 'Card', updated_at: '2026-11-17T11:00:00Z', stage_runs: {} };
    const f = await deleteFixture({ getCard: async () => gone ? later(card) : { card, inRepository: true } });
    const { action } = await f.request();
    gone = true;
    assert.equal((await approve(f, action)).status, 409);
    assert.deepEqual(f.calls, []);
  }
});

test('a card with an unfinished stage is not proposed for delete, or deleted if one starts later', async () => {
  for (const status of ['queued', 'dispatched', 'stopping', 'starting', 'running']) {
    const f = await deleteFixture();
    f.card.stage_runs.code = { status };
    assert.deepEqual(await f.request(), { status: 409, text: busyText }, status);
    assert.deepEqual(f.manager.list().pending, []);
    delete f.card.stage_runs.code;
    const { action } = await f.request();
    f.card.stage_runs.code = { status };
    f.card.updated_at = '2026-11-17T11:10:00Z'; // the busy reason still wins over "expired"
    const approved = await approve(f, action);
    assert.deepEqual([approved.status, approved.text], [409, busyText], status);
    assert.equal(f.entries.at(-1).state, 'refused');
    assert.deepEqual(f.calls, []);
  }
  for (const stage_runs of [{ code: { status: 'done' } }, { code: { status: 'failed' } }, { test: { status: 'stopped' } }, undefined]) {
    const f = await deleteFixture();
    f.card.stage_runs = stage_runs;
    const { action } = await f.request();
    assert.equal((await approve(f, action)).status, 200);
    assert.equal(f.calls.length, 1);
  }
});

test('with elevated builds a delete needs a branch-write grant until it is sent', async () => {
  const f = await elevationFixture('delete_card', { result: deleted });
  assert.equal((await f.request()).status, 403);
  await f.grant();
  const { status, action } = await f.request();
  assert.equal(status, 202);
  f.expire();
  assert.equal((await approve(f, action)).status === 200, false);
  assert.deepEqual(f.calls, []);
  const off = await deleteFixture();
  assert.equal((await approve(off, (await off.request()).action)).status, 200);
});

test('an agent key may not propose a delete', async () => {
  const f = setup();
  await f.manager.recover();
  await f.manager.startCall(1, { binding, grantCtx: { isLive: () => true } });
  assert.deepEqual(await f.manager.submitAgent('agent', binding.projectId, 1, deleteProposal, () => projectView(f)),
    { status: 400, text: "I can't do that." });
  assert.deepEqual(f.manager.list().pending, []);
  assert.deepEqual(f.calls, []);
});

test('an uncertain delete under a grant leaves Revoke nothing to report', async () => {
  const stops = [];
  const f = await elevationFixture('delete_card', { stageStop: true, writer: { apply: async (action, ...rest) => {
    if (action !== 'delete_card') stops.push([action, ...rest]);
    return { outcome: 'uncertain', detail: 'The result could not be confirmed.', card: null, started: null };
  } } });
  const { grant_id } = await f.grant();
  const { action } = await f.request();
  assert.equal((await approve(f, action)).text, "I'm not sure FCT-9 went through; check the board.");
  assert.equal(f.entries.at(-1).state, 'uncertain');
  const before = f.entries.length;
  assert.equal((await f.grants.revoke(owner, { grantId: grant_id })).status, 200);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(f.entries.slice(before), []);
  assert.deepEqual(stops, []);
});

const agentNames = { claude: 'Claude', codex: 'Codex', antigravity: 'Antigravity (Gemini)' };
async function agentFixture(action, { args = { agent: 'codex' }, buildAgents = Object.keys(agentNames), elevated = true,
  granted = true, ...options } = {}) {
  const ctx = { sessionId: 'session', linkHash: 'hash', projectId: binding.projectId, inCall: true, isLive: () => true };
  const grants = require('../grants.js').createGrantManager({ record: { append: async () => {} },
    roles: { has: () => true }, schedule: { match: () => ({ id: 'slot', ends_at: 10000 }) }, clock: { now: () => 1000 } });
  const projects = { allow: [{ id: binding.projectId, ...(buildAgents && { build_agents: buildAgents }) }] };
  const f = setup({ grants, elevated, projects, rebind: async () => binding,
    propose: async () => ({ action, args: { card_key: 'FCT-9', ...args } }), ...options });
  await f.manager.recover();
  await f.manager.startCall(1, { binding, view: projectView(f), grantCtx: ctx });
  if (granted) {
    const { code } = await grants.requestCode(owner, { ...ctx, scope: 'branch-write' });
    assert.equal((await grants.verifyCode(owner, { ...ctx, code })).status, 200);
  }
  return { ...f, projects, request: () => f.manager.request('work', 'Caller') };
}
const nothingSent = (f) => { assert.deepEqual(f.manager.list().pending, []); assert.deepEqual(f.calls, []); };

test('a build or a run names the chosen agent on the card and approval sends it', async () => {
  for (const action of ['run_card', 'code_card']) {
    for (const [agent, name] of Object.entries(agentNames)) {
      const f = await agentFixture(action, { args: { agent } });
      const response = await f.request();
      assert.equal(response.status, 202, response.text);
      assert.ok(response.text.includes(action === 'run_card' ? `a build with ${name}, then tests.` : `a build in AIFactory with ${name}.`), response.text);
      const { hash, ...payload } = response.action;
      assert.equal(hashPayload(payload), hash);
      const other = agent === 'claude' ? 'codex' : 'claude';
      assert.notEqual(hashPayload({ ...payload, args: { ...payload.args, agent: other } }), hash);
      assert.equal((await approve(f, response.action)).status, 200);
      assert.deepEqual(f.calls[0].slice(0, 2), [action, { card_key: 'FCT-9', agent }]);
    }
  }
});

test('an agent that may not be chosen is refused with its reason and nothing is sent', async () => {
  const off = 'Choosing a coding agent is not turned on for this project.';
  for (const [options, reason, action = 'code_card'] of [
    [{ buildAgents: null }, off],
    [{ elevated: false }, off],
    [{ buildAgents: ['claude'] }, 'Codex is not available for this project.'],
    [{ args: { agent: 'gemini' } }, 'That coding agent is not available for this project.'],
    [{}, 'Only a build or a run can choose a coding agent.', 'plan_card'],
  ]) {
    const f = await agentFixture(action, options);
    const response = await f.request();
    assert.deepEqual([response.status, response.text], [400, reason]);
    nothingSent(f);
  }
  const ungranted = await agentFixture('code_card', { granted: false });
  assert.equal((await ungranted.request()).status, 403);
  nothingSent(ungranted);
});

test('a done or dispatched code stage takes no agent', async () => {
  for (const action of ['run_card', 'code_card']) {
    for (const status of ['done', 'dispatched']) {
      const f = await agentFixture(action);
      f.card.stage_runs = { code: { status } };
      const response = await f.request();
      assert.deepEqual([response.status, response.text], [409, 'There is no new build on FCT-9 to choose an agent for.'], `${action} ${status}`);
      nothingSent(f);
    }
  }
});

test('an agent removed before approval expires the action and nothing is sent', async () => {
  for (const action of ['run_card', 'code_card']) {
    const f = await agentFixture(action);
    const { action: pending } = await f.request();
    f.projects.allow[0].build_agents = ['claude'];
    const response = await approve(f, pending);
    assert.deepEqual([response.status, response.text], [409, 'This action has expired.']);
    assert.equal(f.entries.at(-1).state, 'expired');
    assert.deepEqual(f.calls, []);
  }
});

test('an unused or refused agent is said, never reported as work started', async () => {
  const unused = 'A build started, but CFactory did not confirm Codex. Check the board.';
  for (const action of ['run_card', 'code_card']) {
    for (const [result, text] of [
      [{ outcome: 'done (started)', detail: unused, agentUnused: true }, unused],
      [{ outcome: 'already done', detail: 'Nothing new was started, so Codex was not used.', agentUnused: true }, 'Nothing new was started, so Codex was not used.'],
      [{ outcome: 'failed', reason: 'agent-unsupported', detail: 'This CFactory cannot choose a coding agent. Nothing was sent.' },
        'FCT-9 failed. This CFactory cannot choose a coding agent. Nothing was sent.'],
      [{ outcome: 'failed', detail: 'codex has no login' }, 'FCT-9 failed. codex has no login'],
    ]) {
      const f = await agentFixture(action, { result });
      const response = await approve(f, (await f.request()).action);
      assert.equal(response.text, text);
      assert.ok(f.events.some(event => JSON.stringify(event).includes(JSON.stringify(text))), 'spoken');
      assert.equal(f.manager.list().history.at(-1).detail, result.detail);
      assert.doesNotMatch(response.text, /work started|starts/);
    }
  }
});

test('a request that names no agent is as before', async () => {
  const f = await agentFixture('code_card', { args: {}, buildAgents: null });
  const response = await f.request();
  assert.equal(response.status, 202);
  assert.doesNotMatch(response.text, / with /);
  assert.equal((await approve(f, response.action)).text, 'FCT-9 changed and work started.');
  assert.deepEqual(f.calls[0].slice(0, 2), ['code_card', { card_key: 'FCT-9' }]);
});

function sourceSetup(options = {}) {
  const clock = { t: Date.parse('2026-11-17T12:00:00Z'), now() { return this.t; } };
  const entries = [], applied = [], reads = [];
  const redactor = makeRedactor([KEY]);
  const record = { append: async (entry) => { if (options.append) await options.append(entry); entries.push(redactor.logSafe(entry)); },
    unfinished: () => options.unfinished || [] };
  const sourceWriter = {
    read: options.read || (async (number) => { reads.push(number); return { number, title: 'Old\u202etitle', state: 'open', updated_at: 'T1', ...options.issue }; }),
    apply: async (...args) => { applied.push(args); return options.result || { outcome: 'done', detail: 'Confirmed.' }; },
  };
  const scope = { writes_enabled: true, source: { kind: 'github', owner: 'demo', repo: 'repo', write_identities: { 'owner@example.com': 'octo' } } };
  const roles = { ...loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com,other@example.com,member@example.com',
    RFACTORY_APPROVERS: 'owner@example.com,other@example.com' }) };
  const manager = createActionManager({ sourceWriter, record, redactor, clock, scope, enabled: true, roles });
  return { manager, clock, entries, applied, reads, roles };
}
const comment = { action: 'issue_comment', args: { number: 5, body: ' hello ' } };
async function sourceProposal(f, input = comment) {
  await f.manager.recover();
  const response = await f.manager.submitSource(input, 'owner@example.com');
  assert.equal(response.status, 202, response.text);
  return response.action;
}

test('a source proposal is frozen with safe text and approval sends it once', async () => {
  const f = sourceSetup();
  const a = await sourceProposal(f);
  assert.deepEqual(a.args, { number: 5, body: 'hello' });
  assert.equal(a.issue_title, 'Old\ufffdtitle');
  assert.equal(a.repository_path, 'demo/repo');
  assert.equal(a.origin, 'page');
  assert.ok(!('kind' in a) && !('operation' in a));
  const listed = f.manager.list(false, 'owner@example.com').pending[0];
  assert.equal(listed.description, a.effects.text);
  assert.deepEqual(a.effects.stages, []);
  const approved = await f.manager.approve(a.id, 'Owner@example.com', a.hash);
  assert.equal(approved.status, 200, approved.text);
  assert.equal(approved.action.state, 'done');
  assert.equal((await f.manager.approve(a.id, 'owner@example.com', a.hash)).status, 409);
  assert.equal(f.applied.length, 1);
  const [action, args, context, isLive] = f.applied[0];
  assert.deepEqual([action, args, context], ['issue_comment', { number: 5, body: 'hello' }, { updated_at: 'T1', identity: 'octo' }]);
  assert.equal(isLive(), true);
  assert.deepEqual(f.entries.map((e) => e.state), ['proposed', 'approved', 'executing', 'done']);
  assert.equal(f.manager.list().history[0].state, 'done');
});

test('a source proposal needs an approver, a valid operation and a matching issue state', async () => {
  const f = sourceSetup();
  await f.manager.recover();
  assert.equal((await f.manager.submitSource(comment, 'member@example.com')).status, 403);
  assert.equal((await f.manager.submitSource({ action: 'issue_delete', args: { number: 5 } }, 'owner@example.com')).status, 400);
  assert.equal(f.reads.length, 0);
  assert.equal((await f.manager.submitSource({ action: 'issue_reopen', args: { number: 5 } }, 'owner@example.com')).status, 409);
  const closed = sourceSetup({ issue: { state: 'closed' } });
  assert.equal((await closed.manager.submitSource({ action: 'issue_close', args: { number: 5 } }, 'owner@example.com')).status, 409);
  const create = await sourceProposal(sourceSetup(), { action: 'issue_create', args: { title: 't', body: '' } });
  assert.equal(create.issue_title, null);
});

test('a wrong hash, non-approver, unmapped approver, expiry or failed record sends nothing', async () => {
  const f = sourceSetup();
  const a = await sourceProposal(f);
  assert.equal((await f.manager.approve(a.id, 'owner@example.com', 'wrong')).status, 409);
  assert.equal((await f.manager.approve(a.id, 'member@example.com', a.hash)).status, 403);
  assert.equal((await f.manager.approve(a.id, 'other@example.com', a.hash)).status, 403);
  assert.equal(f.manager.list().pending.length, 1);
  f.clock.t += 11 * 60 * 1000;
  assert.equal((await f.manager.approve(a.id, 'owner@example.com', a.hash)).status, 409);
  let fail = false;
  const g = sourceSetup({ append: async () => { if (fail) throw new Error('disk'); } });
  const b = await sourceProposal(g);
  fail = true;
  assert.equal((await g.manager.approve(b.id, 'owner@example.com', b.hash)).status, 500);
  assert.equal(f.applied.length + g.applied.length, 0);
});

test('a source approval stops being live on expiry or a revoked approver, and keeps the URL', async () => {
  const url = 'https://github.com/demo/repo/issues/5';
  const f = sourceSetup({ result: { outcome: 'done', detail: 'Confirmed.', url } });
  const a = await sourceProposal(f);
  assert.equal((await f.manager.approve(a.id, 'owner@example.com', a.hash)).action.url, url);
  assert.equal(f.manager.list().history[0].url, url);
  const isLive = f.applied[0][3];
  assert.equal(isLive(), true);
  f.clock.t += 11 * 60 * 1000;
  assert.equal(isLive(), false);
  f.clock.t -= 11 * 60 * 1000;
  f.roles.has = () => false;
  assert.equal(isLive(), false);
});

test('an unreadable issue answers 409 and leaves nothing pending', async () => {
  const f = sourceSetup({ read: async () => { throw new Error('source-write-not-issue'); } });
  await f.manager.recover();
  const response = await f.manager.submitSource(comment, 'owner@example.com');
  assert.deepEqual([response.status, response.text], [409, 'That issue could not be read.']);
  assert.equal(f.manager.list().pending.length, 0);
});

test('a source refusal answers 409 and an unknown outcome is uncertain', async () => {
  for (const [outcome, state, status] of [['refused', 'refused', 409], ['expired', 'expired', 409], ['failed', 'failed', 200], ['odd', 'uncertain', 200]]) {
    const f = sourceSetup({ result: { outcome, detail: 'Fixed text.' } });
    const a = await sourceProposal(f);
    const response = await f.manager.approve(a.id, 'owner@example.com', a.hash);
    assert.deepEqual([response.status, response.action.state], [status, state]);
  }
});

test('recovery marks an executing source row uncertain', async () => {
  const f = sourceSetup({ unfinished: [{ id: 'x', action: 'issue_close', source_kind: 'github', state: 'executing', args: { number: 1 } }] });
  await f.manager.recover();
  assert.equal(f.manager.list().history[0].state, 'uncertain');
});

const commentBody = 'The build is red.\nPlease look.';
const unsureText = 'The comment may have been posted. Check the issue before asking again.';
const commentResult = { outcome: 'done', detail: 'Comment added.', card: null, started: null };
async function commentFixture(options = {}, target) {
  const f = setup({ result: commentResult, rebind: async () => binding, ...options });
  Object.assign(f.card, { issue_ref: 'owner/first#5' });
  await f.manager.recover();
  await f.manager.startCall(1, target && target(f));
  const submit = (extra = { comment: true }) => f.manager.submit({ action: 'comment_card', args: { card_key: 'FCT-9', body: commentBody } },
    'Caller', { generation: 1, snapshotKeys: new Set(['FCT-9']), defaultRepositoryOnly: false, ...extra });
  return { ...f, submit };
}
const inProject = f => ({ binding, view: projectView(f) });

test('a comment waits for approval and is sent once with the issue it showed', async () => {
  for (const target of [undefined, inProject]) {
    const f = await commentFixture({}, target);
    const { status, action } = await f.submit();
    assert.equal(status, 202);
    assert.equal(action.args.body, commentBody);
    assert.equal(action.issue_ref, 'owner/first#5');
    assert.equal(action.effects.text, "Add a comment to FCT-9, 'Card', on its linked issue owner/first#5.");
    assert.deepEqual(f.calls, []);
    const [a, b] = await Promise.all([approve(f, action), approve(f, action)]);
    assert.deepEqual([a.status, a.text, b.status], [200, 'Comment added to FCT-9.', 409]);
    assert.equal(f.calls.length, 1);
    assert.deepEqual(f.calls[0].slice(0, 2), ['comment_card', { repository_id: 1, card_key: 'FCT-9', issue_ref: 'owner/first#5', body: commentBody }]);
  }
});

test('a comment is refused or expired without a send', async () => {
  const rejected = await commentFixture();
  const first = (await rejected.submit()).action;
  assert.equal((await rejected.manager.reject(first.id, 'owner@example.com', first.hash)).status, 200);
  const unlinked = await commentFixture();
  delete unlinked.card.issue_ref;
  assert.deepEqual(await unlinked.submit(), { status: 409, text: 'FCT-9 has no linked issue, so there is nowhere to comment.' });
  const foreign = await commentFixture({}, inProject);
  foreign.card.issue_ref = 'owner/second#5';
  assert.equal((await foreign.submit()).status, 400);
  const relinked = await commentFixture({}, inProject);
  const second = (await relinked.submit()).action;
  relinked.card.issue_ref = 'owner/first#6';
  assert.equal((await approve(relinked, second)).status, 409);
  assert.equal(relinked.entries.at(-1).state, 'expired');
  // without project bindings the issue_ref is the only destination check
  for (const issue_ref of ['nonsense', 'owner/abcdefgh12345678#5']) {
    const bad = await commentFixture({ secrets: ['abcdefgh12345678'] });
    bad.card.issue_ref = issue_ref;
    assert.equal((await bad.submit()).status, 400, issue_ref);
    assert.deepEqual([bad.calls, bad.manager.list().pending], [[], []]);
  }
  const unflagged = await commentFixture({ propose: async () => ({ action: 'comment_card', args: { card_key: 'FCT-9', body: commentBody } }) });
  assert.equal((await unflagged.submit({})).status, 400);
  assert.equal((await unflagged.manager.request('comment on FCT-9', 'Caller')).status, 400);
  const agent = await commentFixture({}, f => ({ binding, grantCtx: { isLive: () => true } }));
  assert.equal((await agent.manager.submitAgent('agent', binding.projectId, 1,
    { action: 'comment_card', args: { card_key: 'FCT-9', body: commentBody } }, () => projectView(agent))).status, 400);
  for (const f of [rejected, unlinked, foreign, relinked, unflagged, agent]) {
    assert.deepEqual(f.calls, []);
    assert.deepEqual(f.manager.list().pending, []);
  }
});

test('a comment whose lifetime ends during discovery is not sent', async () => {
  let sent = 0, f;
  f = await commentFixture({ writer: { apply: async (action, args, before, check) => {
    f.clock.t += 3600000;
    const grant = check();
    if (!grant.ok) return { outcome: 'refused', reason: grant.reason };
    sent++; return commentResult;
  } } });
  const result = await approve(f, (await f.submit()).action);
  assert.deepEqual([result.status, result.text, sent], [409, 'This action has expired.', 0]);
  assert.equal(f.entries.at(-1).state, 'expired');
});

test('an unconfirmed comment says it may have been posted and is never resent', async () => {
  for (const apply of [async () => ({ outcome: 'uncertain', detail: unsureText }), async () => { throw new Error('gone'); }]) {
    let sends = 0;
    const f = await commentFixture({ writer: { apply: (...args) => { sends++; return apply(...args); } } });
    const { action } = await f.submit();
    assert.equal((await approve(f, action)).text, unsureText);
    assert.equal((await approve(f, action)).status, 409);
    assert.deepEqual([f.entries.at(-1).state, f.entries.at(-1).detail, sends], ['uncertain', unsureText, 1]);
  }
  const recovered = setup({ unfinished: [{ id: 'x', action: 'comment_card', args: { card_key: 'FCT-9', body: 'b' }, state: 'executing' }] });
  await recovered.manager.recover();
  assert.deepEqual([recovered.entries[0].state, recovered.entries[0].detail], ['uncertain', unsureText]);
  assert.deepEqual(recovered.calls, []);
});

test('withdraw expires a pending comment and refuses once it is handled', async () => {
  const f = await commentFixture();
  const first = (await f.submit()).action;
  assert.equal(await f.manager.withdraw(first.id), true);
  assert.deepEqual([f.manager.list().pending, f.entries.at(-1).state], [[], 'expired']);
  const second = (await f.submit()).action;
  await approve(f, second);
  assert.equal(await f.manager.withdraw(second.id), false);
  const other = await proposal(f);
  assert.equal(await f.manager.withdraw(other.id), false);
  assert.equal(f.manager.list().pending.length, 1);
});

// #218: change a waiting plan by voice
const planRun = { run_id: '12345678-abcd-4abc-8abc-123456789abc', revision: 3, repository_id: 1, status: 'dispatched', service: 'pfactory' };
const change = 'add a rollback step';
const newText = `Card text\n\nRequested plan change: ${change}`;
const planOk = "The plan for FCT-9 was changed and made again. It waits for approval.";
const planGone = 'The plan or the card changed, or could not be read. Nothing was sent. Please ask again.';
const planUnsure = "I'm not sure the plan was changed. Read the plan again before asking once more.";
const never = () => { throw new Error('must not be called'); };
async function planFixture(options = {}, target) {
  const f = setup({ result: { outcome: 'done', card: null, started: null }, rebind: async () => binding, ...options });
  Object.assign(f.card, { description: 'Card text', issue_ref: null, stage_runs: { plan: { ...planRun } } });
  f.plan = { repository_id: 1, card_key: 'FCT-9', run_id: planRun.run_id, revision: 3, stage_status: 'dispatched',
    plan: { status: 'processed', title: 'Card', description: 'Plan text', criteria: [] }, card_description: 'Card text', version: 'v1', revisable: true, reason: null };
  f.asked = [];
  f.readSource.cardPlan = async (ask) => { f.asked.push(ask); if (f.plan instanceof Error) throw f.plan; return f.plan; };
  await f.manager.recover();
  await f.manager.startCall(1, target && target(f));
  const submit = (extra = { planChange: true }, words = change) => f.manager.submit({ action: 'revise_plan', args: { card_key: 'FCT-9', change: words } },
    'Caller', { generation: 1, snapshotKeys: new Set(['FCT-9']), defaultRepositoryOnly: false, ...extra });
  return { ...f, f, submit };
}
const planProject = (f) => ({ binding, view: { ...projectView(f), cardPlan: f.readSource.cardPlan } });
const planSent = { repository_id: 1, card_key: 'FCT-9', run_id: planRun.run_id, expected_revision: 3, expected_version: 'v1', description: newText };

test('#218: a plan change shows both texts, waits for approval and is sent once as shown', async () => {
  for (const target of [undefined, planProject]) {
    const f = await planFixture({}, target);
    const { status, action, text } = await f.submit();
    assert.equal(status, 202);
    assert.deepEqual(action.args, { card_key: 'FCT-9', change });
    assert.deepEqual(action.plan, { repository_id: 1, run_id: planRun.run_id, revision: 3, version: 'v1', status: 'processed', text: 'Plan text',
      card_description: 'Card text', issue_ref: null, description: newText });
    assert.ok(!text.includes(change) && text.includes('The new plan needs its own approval.'), text);
    assert.deepEqual(f.asked, [{ repository_id: 1, card_key: 'FCT-9', run_id: planRun.run_id }]);
    assert.deepEqual(f.calls, []);
    f.card.updated_at = '2026-11-17T11:30:00Z'; // any other change of the card does not matter
    const [a, b] = await Promise.all([approve(f, action), approve(f, action)]);
    assert.deepEqual([a.status, a.text, b.status], [200, planOk, 409]);
    assert.equal(f.calls.length, 1);
    assert.deepEqual(f.calls[0].slice(0, 2), ['revise_plan', planSent]);
    assert.deepEqual([f.entries.at(-1).state, f.entries.at(-1).detail], ['done', planOk]);
    assert.equal(f.events.filter((e) => e.type === 'action-result').at(-1).action.text, planOk);
  }
});

test('#218: a plan change is refused with a reason and proposes nothing', async () => {
  const cases = [
    [(f) => { f.card.stage_runs = {}; }, 'There is no plan waiting for approval on FCT-9.'],
    [(f) => { f.card.stage_runs.plan.status = 'done'; }, 'There is no plan waiting for approval on FCT-9.'],
    [(f) => { f.plan = { unsupported: true }; }, 'CFactory cannot change a plan here.'],
    [(f) => { delete f.readSource.cardPlan; }, 'CFactory cannot change a plan here.'],
    [(f) => { f.plan = new Error('source-error'); }, 'The plan of FCT-9 could not be read.'],
    [(f) => { f.plan.revision = 4; }, 'The plan or the card has changed. Please ask again.'],
    [(f) => { f.plan.card_description = 'Other'; }, 'The plan or the card has changed. Please ask again.'],
    [(f) => { f.card.description = 'x'.repeat(4060).replace(/x{9}x/g, 'word word '); f.plan.card_description = f.card.description; }, 'The text of FCT-9 would be longer than 4096 characters. Shorten it first.'],
    [(f) => { f.card.description = 'a\r\nb'; f.plan.card_description = 'a\r\nb'; }, 'The text of FCT-9 or its plan has characters that cannot be shown safely, so it cannot be changed by voice.'],
    [(f) => { f.card.description = f.plan.card_description = '\r'; }, 'The text of FCT-9 or its plan has characters that cannot be shown safely, so it cannot be changed by voice.'],
    [(f) => { f.plan.plan.description = 'bell \x07'; }, 'The text of FCT-9 or its plan has characters that cannot be shown safely, so it cannot be changed by voice.'],
    [(f) => { f.plan.plan.description = 'word '.repeat(4001); }, 'The text of FCT-9 or its plan has characters that cannot be shown safely, so it cannot be changed by voice.'],
    [(f) => { f.card.issue_ref = 'nonsense'; }, "I can't do that."],
  ];
  for (const [reason, sentence] of Object.entries({
    not_waiting: 'There is no plan waiting for approval on FCT-9.', already_terminal: 'There is no plan waiting for approval on FCT-9.',
    run_not_found: 'The plan or the card has changed. Please ask again.', revision_mismatch: 'The plan or the card has changed. Please ask again.',
    stop_in_progress: 'The planning of FCT-9 is being stopped.', revise_in_progress: 'Another change to the plan of FCT-9 is running. Try again shortly.',
    no_upstream_id: 'CFactory does not know which PFactory plan belongs to FCT-9.', plan_unreadable: 'CFactory could not read the plan of FCT-9 from PFactory.',
    pfactory_too_old: 'This PFactory cannot change a plan safely. It needs an update.', 'provider text': 'The plan of FCT-9 cannot be changed.' }))
    cases.push([(f) => { Object.assign(f.plan, { revisable: false, reason }); }, sentence]);
  for (const [prepare, sentence] of cases) {
    const f = await planFixture();
    prepare(f.f);
    const result = await f.submit();
    assert.equal(result.text, sentence);
    assert.ok(result.status >= 400);
    assert.deepEqual([f.calls, f.manager.list().pending], [[], []]);
  }
  const foreign = await planFixture({}, planProject);
  foreign.card.issue_ref = 'owner/second#5';
  assert.equal((await foreign.submit()).status, 400);
  const other = await planFixture({}, (f) => ({ binding: { ...binding, repositories: [binding.repositories[1]] }, view: { ...projectView(f), cardPlan: never } }));
  assert.equal((await other.submit()).status, 400);
});

test('#218: words are limited only by the whole text', async () => {
  const words = 'word '.repeat(500) + 'end';
  const f = await planFixture();
  assert.equal((await f.submit(undefined, words)).action.plan.description, `Card text\n\nRequested plan change: ${words}`);
  const empty = await planFixture();
  empty.card.description = null; empty.f.plan.card_description = null;
  assert.equal((await empty.submit()).action.plan.description, `Requested plan change: ${change}`);
});

test('#218: only call speech can propose a plan change', async () => {
  const input = { action: 'revise_plan', args: { card_key: 'FCT-9', change } };
  const f = await planFixture({ propose: async () => input });
  for (const extra of [{}, { comment: true }]) assert.equal((await f.submit(extra)).status, 400);
  assert.equal((await f.manager.request('change the plan', 'Caller')).status, 400);
  const agent = await planFixture({}, () => ({ binding, grantCtx: { isLive: () => true } }));
  assert.equal((await agent.manager.submitAgent('agent', binding.projectId, 1, input, () => planProject(agent.f).view)).status, 400);
  for (const g of [f, agent]) assert.deepEqual([g.calls, g.manager.list().pending], [[], []]);
});

test('#218: a plan or card that changed before the approval expires it', async () => {
  for (const [name, move] of Object.entries({
    version: (f) => { f.plan.version = 'v2'; }, revision: (f) => { f.plan.revision = 4; f.card.stage_runs.plan.revision = 4; },
    run: (f) => { f.plan.run_id = f.card.stage_runs.plan.run_id = '22345678-abcd-4abc-8abc-123456789abc'; },
    issue: (f) => { f.card.issue_ref = 'owner/first#6'; }, description: (f) => { f.card.description = f.plan.card_description = 'Theirs'; },
    plan: (f) => { f.plan.plan.description = 'Edited'; }, approved: (f) => { Object.assign(f.plan, { revisable: false, reason: 'not_waiting' }); },
    finished: (f) => { f.card.stage_runs.plan.status = 'done'; }, unreadable: (f) => { f.plan = new Error('source-error'); },
  })) {
    const f = await planFixture({}, planProject);
    const { action } = await f.submit();
    move(f.f);
    const result = await approve(f, action);
    assert.deepEqual([result.status, result.text], [409, planGone], name);
    assert.deepEqual([f.entries.at(-1).state, f.entries.at(-1).detail, f.calls], ['expired', planGone, []], name);
  }
  const rejected = await planFixture();
  const { action } = await rejected.submit();
  assert.equal((await rejected.manager.reject(action.id, 'owner@example.com', action.hash)).status, 200);
  assert.deepEqual(rejected.calls, []);
});

test('#218: a plan change whose lifetime ends before the send is not sent', async () => {
  let sent = 0, f;
  f = await planFixture({ writer: { apply: async (action, args, before, check) => {
    f.clock.t += 3600000;
    const grant = check();
    if (!grant.ok) return { outcome: 'refused', reason: grant.reason };
    sent++; return { outcome: 'done' };
  } } });
  const result = await approve(f, (await f.submit()).action);
  assert.deepEqual([result.status, result.text, sent, f.entries.at(-1).state], [409, 'This action has expired.', 0, 'expired']);
});

test('#218: each result of a plan change is told as it is, and never sent again', async () => {
  const left = "FCT-9 has the new text, but its plan was approved or changed meanwhile and was left as it is. A build gets the card's new text.";
  for (const [result, status, state, text] of [
    [{ outcome: 'card only' }, 200, 'done', left],
    [{ outcome: 'refused', reason: 'version_mismatch' }, 409, 'refused', 'Nothing was changed. The plan or the card has changed. Please ask again.'],
    [{ outcome: 'refused', reason: 'description_conflict' }, 409, 'refused', 'Nothing was changed. The plan or the card has changed. Please ask again.'],
    [{ outcome: 'refused', reason: 'blank_description' }, 409, 'refused', 'Nothing was changed. The new text of FCT-9 would be empty.'],
    [{ outcome: 'refused' }, 409, 'refused', 'Nothing was changed. The plan of FCT-9 cannot be changed.'],
    [{ outcome: 'failed', detail: 'CFactory cannot change a plan here. Nothing was sent.' }, 200, 'failed', 'CFactory cannot change a plan here. Nothing was sent.'],
    [{ outcome: 'uncertain', detail: `${planUnsure} The card has the new text.` }, 200, 'uncertain', `${planUnsure} The card has the new text.`],
    [{ outcome: 'odd' }, 200, 'uncertain', planUnsure], [undefined, 200, 'uncertain', planUnsure], [new Error('gone'), 200, 'uncertain', planUnsure],
  ]) {
    let sends = 0;
    const f = await planFixture({ writer: { apply: async () => { sends++; if (result instanceof Error) throw result; return result; } } });
    const { action } = await f.submit();
    const answer = await approve(f, action);
    assert.deepEqual([answer.status, answer.text, f.entries.at(-1).state, f.entries.at(-1).detail], [status, text, state, text]);
    assert.equal((await approve(f, action)).status, 409);
    assert.equal(sends, 1);
  }
  const recovered = setup({ unfinished: [{ id: 'x', action: 'revise_plan', args: { card_key: 'FCT-9', change }, state: 'executing' }] });
  await recovered.manager.recover();
  assert.deepEqual([recovered.entries[0].state, recovered.entries[0].detail, recovered.calls], ['uncertain', planUnsure, []]);
});

test('#218: on a card with an issue the saved text is read once and a difference is told', async () => {
  for (const [saved, extra] of [
    [newText, ''], ['Something else', ' The saved text is not exactly what was approved. Check the card.'], [null, ' The saved text could not be checked.'],
  ]) {
    let sends = 0, f;
    f = await planFixture({ writer: { apply: async () => {
      sends++;
      if (saved === null) f.readSource.getCard = never; else f.card.description = saved;
      return { outcome: 'done' };
    } } });
    f.card.issue_ref = 'owner/first#5';
    const { action } = await f.submit();
    assert.match(action.effects.text, /linked issue owner\/first#5 if GitHub or GitLab sync is enabled/);
    const answer = await approve(f, action);
    assert.deepEqual([answer.text, f.entries.at(-1).state, sends], [planOk + extra, 'done', 1]);
  }
});

test('#218: a plan change that ends after the call is still recorded once', async () => {
  let finish;
  const f = await planFixture({ writer: { apply: () => new Promise((resolve) => { finish = resolve; }) } });
  const { action } = await f.submit();
  const running = approve(f, action);
  while (!finish) await new Promise(setImmediate);
  await f.manager.endCall();
  finish({ outcome: 'done' });
  assert.equal((await running).text, planOk);
  assert.equal(f.entries.filter((e) => e.id === action.id && e.state === 'done').length, 1);
});

test('#218: withdraw takes back a pending plan change', async () => {
  const f = await planFixture();
  const { action } = await f.submit();
  assert.equal(await f.manager.withdraw(action.id), true);
  assert.deepEqual([f.manager.list().pending, f.entries.at(-1).state], [[], 'expired']);
});

test('#218: the real writer gets the approved text and none of the update_card rules', async (t) => {
  const { createCfactoryWriter } = require('@rfactory/core/src/sinks/cfactory-write.js');
  const dir = require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'rfactory-plan-'));
  t.after(() => require('node:fs').rmSync(dir, { recursive: true, force: true }));
  const file = require('node:path').join(dir, 'key');
  require('node:fs').writeFileSync(file, `cfk_${'A'.repeat(24)}`, { mode: 0o600 });
  const calls = [];
  const client = { listTools: async () => ({ tools: [{ name: 'cfactory_revise_plan' }] }), callTool: async (request) => {
    calls.push(request);
    const { repository_id, card_key, run_id } = request.arguments;
    return { content: [{ type: 'text', text: JSON.stringify({ repository_id, card_key, run_id, stage: 'plan', outcome: 'revised', card_updated: true }) }] };
  } };
  const writer = createCfactoryWriter({ mcpUrl: 'https://example.test/mcp', writeKeyFile: file, redactor: makeRedactor([]), client });
  const f = await planFixture({ writer });
  f.card.status = 'ready'; // update_card would look for an issue destination here
  assert.equal((await approve(f, (await f.submit()).action)).text, planOk);
  assert.deepEqual(calls, [{ name: 'cfactory_revise_plan', arguments: planSent }]);
});
