'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRedactor } = require('@rfactory/core/src/redact.js');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { createInvestigationManager } = require('../investigations.js');
const { createRecord } = require('../actions-record.js');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const tick = () => new Promise((resolve) => setImmediate(resolve));
async function until(fn) { for (let n = 0; n < 60 && !fn(); n++) await tick(); assert.ok(fn(), 'condition was not reached'); }
const SHA = 'a'.repeat(40);

function setup(options = {}) {
  const timers = new Map();
  const clock = { t: Date.parse('2026-11-17T12:00:00Z'), next: 0, now() { return this.t; },
    setTimeout(fn, ms) { const id = ++this.next; timers.set(id, { fn, at: this.t + ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    advance(ms) { this.t += ms; for (const [id, timer] of [...timers]) if (timer.at <= this.t) { timers.delete(id); timer.fn(); } } };
  const calls = [], entries = [], events = [];
  const context = { repository_id: 7, repo: 'owner/notes-api', default_branch: 'main', sha: SHA, test_command: 'npm test' };
  const readSource = { investigateAvailable: async () => options.available ?? true, investigationContext: async () => options.context ? options.context() : context,
    investigationState: async (...args) => { calls.push(['state', ...args]); return options.state ? options.state(...args) : { state: 'running', pods_gone: false, tests: [] }; },
    investigationLogs: async (...args) => { calls.push(['logs', ...args]); return { entries: [], cursor: 0 }; },
    investigationRecord: async (...args) => { calls.push(['record', ...args]); return options.recoverRecord ? options.recoverRecord(...args) : {}; } };
  const send = (method, fallback) => async (...args) => {
    if (options[`${method}Gate`]) await options[`${method}Gate`](clock);
    const check = args[2];
    try {
      if (check !== undefined && check() !== true) return { error: 'not-sent' };
    } catch { return { error: 'not-sent' }; }
    calls.push([method, ...args]);
    return options[method] ? options[method](...args) : fallback;
  };
  const writer = { createInvestigationCard: send('card', { card_key: 'FCT-1' }),
    investigate: send('investigate', { run_id: 'run-1' }),
    renewLease: async (...args) => { calls.push(['lease', ...args]); return options.lease ? options.lease(...args) : {}; },
    stopInvestigation: async (...args) => { calls.push(['stop', ...args]); return options.stop ? options.stop(...args) : {}; } };
  const redactor = options.redactor || makeRedactor([]);
  const record = options.record || { append: async (entry) => { if (options.append) await options.append(entry); entries.push(entry); }, unfinishedInvestigations: () => options.unfinished || [] };
  const shares = { list: () => ({ running: options.running || null }), openFor: async (...args) => { calls.push(['share', ...args]); if (options.openFor) return options.openFor(...args); return { status: 200, share: { id: 'share-1' } }; },
    close: async (...args) => { calls.push(['close-share', ...args]); } };
  const brain = { summarize: async (...args) => { calls.push(['brain', ...args]); return options.brain ? options.brain(...args) : { text: 'A summary.' }; } };
  const manager = createInvestigationManager({ readSource, writer, brain, shares, record, redactor, clock, log: options.log || (() => {}),
    scope: { investigations_enabled: options.scopeEnabled ?? true, elevated_commands_enabled: options.elevated, source: { kind: 'cfactory', repository_id: 7 } },
    roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com,member@example.com', RFACTORY_APPROVERS: 'owner@example.com' }),
    enabled: options.enabled ?? true, rebind: options.rebind, grants: options.grants });
  manager.subscribe((event) => events.push(event));
  return { manager, clock, context, calls, entries, events, readSource };
}
async function ready(f) { await f.manager.recover(); await f.manager.startCall(1); const result = await f.manager.request('why tests fail', 'Caller'); assert.equal(result.status, 202); return result.investigation; }
const approve = (f, p) => f.manager.approve(p.id, 'owner@example.com', p.hash);
const stop = (f, p) => f.manager.stop('member@example.com', p.id);

test('targeted pending investigation stop records the member and interface', async () => {
  const f = setup(); const p = await ready(f);
  assert.equal((await f.manager.stop(' MEMBER@example.com ', p.id, 'cli')).status, 200);
  const row = f.entries.at(-1);
  assert.deepEqual([row.stopped_by, row.source, row.decision, row.state, row.id, row.hash],
    ['member@example.com', 'cli', 'stop', 'expired', p.id, p.hash]);
  assert.equal(f.calls.length, 0);
});

test('investigation rejection checks the deadline while the proposal append is delayed', async () => {
  const gate = deferred();
  const f = setup({ append: (row) => row.state === 'proposed' && gate.promise });
  await f.manager.recover();
  await f.manager.startCall(1);
  const request = f.manager.request('why tests fail', 'Caller');
  await until(() => f.manager.list().pending.length === 1);
  const [proposal] = f.manager.list().pending;
  f.clock.advance(Date.parse(proposal.expires_at) - f.clock.now());
  const rejection = f.manager.reject(proposal.id, 'owner@example.com', proposal.hash, 'cli');
  gate.resolve();
  await request;
  assert.equal((await rejection).status, 409);
  assert.ok(f.entries.some((row) => row.id === proposal.id && row.state === 'expired'));
  assert.ok(!f.entries.some((row) => row.state === 'rejected'));
});

test('a rejected investigation waits for the decision append and reports a failed write', async () => {
  const gate = deferred(); let row;
  const f = setup({ append: (item) => { if (item.state === 'rejected') { row = item; return gate.promise; } } });
  const p = await ready(f);
  const rejection = f.manager.reject(p.id, ' OWNER@example.com ', p.hash, 'cli');
  assert.equal((await approve(f, p)).status, 409);
  assert.deepEqual([row.decision, row.source, row.rejected_by], ['reject', 'cli', 'owner@example.com']);
  gate.reject(new Error('disk full'));
  assert.equal((await rejection).status, 500);
  assert.equal(f.calls.length, 0);
});

test('investigation approval audit failure dispatches nothing', async () => {
  const f = setup({ append: (row) => { if (row.decision === 'approve') throw new Error('disk full'); } });
  const p = await ready(f);
  assert.equal((await f.manager.approve(p.id, 'owner@example.com', p.hash, 'cli')).status, 500);
  assert.equal((await approve(f, p)).status, 409);
  assert.equal(f.calls.length, 0);
  assert.equal(f.manager.list().running, null);
});

const binding = { projectId: 'project-a', name: 'Project A', repositories: [
  { id: 1, path: 'owner/aifactory-demo' }, { id: 2, path: 'owner/demo' },
] };
const projectView = (f, calls, context = (id) => ({ ...f.context, repository_id: id,
  repo: binding.repositories.find((repo) => repo.id === id)?.path })) => ({
  investigateAvailable: f.readSource.investigateAvailable,
  investigationContext: async (id) => { calls.push(id); return context(id); },
});

test('project investigation names the only repository, a short name, or a full path', async () => {
  for (const [repositories, request, expected] of [
    [binding.repositories.slice(0, 1), 'why tests fail', 1],
    [binding.repositories, 'Why in AI factory demo?', 1],
    [binding.repositories, 'Investigate owner demo', 2],
    [binding.repositories, 'Investigate AI factory demo', 1],
  ]) {
    const f = setup({ rebind: async () => ({ ...binding, repositories }) });
    const reads = [];
    await f.manager.recover(); await f.manager.startCall(1, { binding: { ...binding, repositories }, view: projectView(f, reads) });
    const response = await f.manager.request(request, 'Caller');
    assert.equal(response.status, 202, request);
    assert.deepEqual(reads, [expected]);
    assert.equal(response.investigation.repository_id, expected);
    assert.equal(response.investigation.project_id, 'project-a');
  }
});

test('project investigation asks when unnamed or multiply named, and ignores words inside larger words', async () => {
  for (const request of ['why tests fail', 'investigate demonstrate', 'investigate aifactory-demo and demo']) {
    const f = setup(); const reads = [];
    await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f, reads) });
    assert.equal((await f.manager.request(request, 'Caller')).text, 'Which repository: aifactory-demo or demo?');
    assert.deepEqual(reads, []);
    assert.deepEqual(f.manager.list().pending, []);
  }
});

test('caption repository matching prefers the longest span, then the exact name on that span', async () => {
  const exact = { id: 3, path: 'owner/a-factory-demo' };
  for (const [repositories, captionsMode, expected] of [
    [binding.repositories, true, 1],
    [binding.repositories, false, 2],
    [[...binding.repositories, exact], true, 3],
  ]) {
    const f = setup(); const reads = [];
    await f.manager.recover();
    await f.manager.startCall(1, { binding: { ...binding, repositories }, view: projectView(f, reads, (id) => ({
      ...f.context, repository_id: id, repo: repositories.find((repo) => repo.id === id).path,
    })) });
    const response = await f.manager.request('Investigate tests in a factory demo', 'Caller', false, { captionsMode });
    assert.equal(response.status, 202);
    assert.equal(response.investigation.repository_id, expected);
    assert.deepEqual(reads, [expected]);
  }
});

test('caption repository matching asks when two repositories tie or are separately named', async () => {
  const alias = { id: 3, path: 'other/ai-factory-demo' };
  for (const [repositories, request, clarification] of [
    [[binding.repositories[0], alias], 'Investigate tests in a factory demo', 'aifactory-demo or ai-factory-demo'],
    [binding.repositories, 'Investigate a factory demo and demo', 'aifactory-demo or demo'],
  ]) {
    const f = setup(); const reads = [];
    await f.manager.recover();
    await f.manager.startCall(1, { binding: { ...binding, repositories }, view: projectView(f, reads) });
    const response = await f.manager.request(request, 'Caller', false, { captionsMode: true });
    assert.equal(response.status, 400);
    assert.equal(response.text, `Which repository: ${clarification}?`);
    assert.deepEqual(reads, []);
    assert.deepEqual(f.manager.list().pending, []);
  }
});

test('project investigation refuses a context for another repository', async () => {
  const f = setup(); const reads = [];
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f, reads,
    () => ({ ...f.context, repository_id: 2 })) });
  assert.equal((await f.manager.request('investigate aifactory demo', 'Caller')).status, 503);
  assert.deepEqual(reads, [1]);
  assert.deepEqual(f.manager.list().pending, []);
});

test('project start rejects a context that switches repositories after approval', async () => {
  const f = setup({ rebind: async () => binding }); const reads = [];
  let count = 0;
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f, reads,
    (id) => ({ ...f.context, repository_id: ++count === 1 ? id : 2, repo: 'owner/aifactory-demo' })) });
  const p = (await f.manager.request('investigate aifactory demo', 'Caller')).investigation;
  assert.equal((await approve(f, p)).status, 200);
  await until(() => f.entries.at(-1)?.state === 'rejected');
  assert.deepEqual(reads, [1, 1]);
  assert.equal(f.entries.at(-1).reason, 'context changed');
  assert.ok(!f.calls.some((call) => call[0] === 'card'));
});

test('project investigation rebind refusal sends no card and keeps ids on record', async () => {
  for (const rebind of [async () => { throw new Error('not allowed'); }, async () => ({ ...binding, repositories: binding.repositories.slice(1) })]) {
    const f = setup({ rebind }); const reads = [];
    await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f, reads) });
    const p = (await f.manager.request('investigate aifactory demo', 'Caller')).investigation;
    assert.equal((await approve(f, p)).status, 200);
    await until(() => f.entries.at(-1)?.state === 'rejected');
    assert.equal(f.entries.at(-1).reason, 'context changed');
    assert.ok(f.entries.every((entry) => entry.project_id === 'project-a' && entry.repository_id === 1));
    assert.ok(!f.calls.some((call) => call[0] === 'card'));
  }
});

test('project start uses its stored repository, card id, and log share target', async () => {
  const f = setup({ rebind: async () => binding }); const reads = [];
  await f.manager.recover(); await f.manager.startCall(1, { binding, view: projectView(f, reads) });
  const p = (await f.manager.request('investigate owner demo', 'Caller', true)).investigation;
  assert.equal((await approve(f, p)).status, 200);
  await until(() => f.manager.list().running?.state === 'running');
  assert.deepEqual(reads, [2, 2]);
  const card = f.calls.find((call) => call[0] === 'card');
  assert.deepEqual(card, ['card', 'investigate owner demo', 2, card[3]]);
  assert.equal(typeof card[3], 'function');
  await until(() => f.calls.some((call) => call[0] === 'share'));
  const share = f.calls.find((call) => call[0] === 'share')[2];
  assert.equal(share.generation, 1);
  assert.deepEqual(share.target, { project_id: 'project-a', repository_id: 2 });
  assert.ok(f.entries.every((entry) => entry.project_id === 'project-a' && entry.repository_id === 2));
});

test('recovery keeps a removed project target while stopping its recorded run', async () => {
  const old = { id: 'old', kind: 'investigate', repo: 'owner/aifactory-demo', sha: SHA, request: 'why',
    card_key: 'FCT-old', run_id: 'run-old', state: 'running', project_id: 'removed', repository_id: 1 };
  const f = setup({ unfinished: [old], rebind: async () => { throw new Error('removed'); },
    state: () => ({ state: 'stopped', pods_gone: true, tests: [] }) });
  await f.manager.recover();
  assert.deepEqual(f.calls.filter((call) => ['stop', 'state'].includes(call[0])),
    [['stop', 'FCT-old', 'run-old'], ['state', 'FCT-old', 'run-old']]);
  assert.equal(f.entries.at(-1).state, 'stopped');
  assert.equal(f.entries.at(-1).project_id, 'removed');
  assert.equal(f.entries.at(-1).repository_id, 1);
});

test('approval is hashed, role gated and claims the only dispatch slot synchronously', async () => {
  const gate = deferred(); const f = setup({ investigate: () => gate.promise }); const p = await ready(f);
  assert.match(p.approval_text, /30 minutes, 2 M tokens and 200 turns/);
  assert.equal((await f.manager.approve(p.id, 'member@example.com', p.hash)).status, 403);
  assert.equal((await f.manager.approve(p.id, 'owner@example.com', 'wrong')).status, 409);
  const first = f.manager.approve(p.id, ' OWNER@example.com ', p.hash, 'cli'), second = approve(f, p);
  assert.equal((await second).status, 409);
  assert.equal((await first).status, 200);
  const row = f.entries.find((e) => e.state === 'approved');
  assert.deepEqual([row.source, row.decision, row.approved_by], ['cli', 'approve', 'owner@example.com']);
  await until(() => f.calls.some((c) => c[0] === 'investigate'));
  assert.equal((await f.manager.request('another', 'Caller')).status, 409);
  assert.equal(f.calls.filter((c) => c[0] === 'investigate').length, 1);
  gate.resolve({ run_id: 'run-1' }); await until(() => f.manager.list().running?.state === 'running');
});

test('log consent must be a boolean', async () => {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1);
  assert.equal((await f.manager.request('why', 'Caller', 'false')).status, 400);
  assert.equal(f.entries.length, 0);
});

for (const [stage, option] of [['context', 'context'], ['card', 'card'], ['investigate', 'investigate']]) {
  for (const ending of ['stop', 'expiry', 'call end']) {
    test(`${ending} during ${stage} does not publish running; a late run is stopped once`, async () => {
      const gate = deferred(); let count = 0;
      const f = setup({ [option]: (...args) => {
        if (stage === 'context' && ++count === 1) return f.context;
        return gate.promise;
      }, state: () => ({ state: 'stopped', pods_gone: false, tests: [] }) });
      const p = await ready(f); await approve(f, p);
      await until(() => stage === 'context' ? count === 2 : f.calls.some((c) => c[0] === stage));
      if (ending === 'stop') await stop(f, p);
      if (ending === 'expiry') {
        f.clock.advance(30 * 60 * 1000); // after approval it is the 30-minute limit that ends it
        await until(() => f.entries.some((e) => e.state === 'stopping'));
      }
      if (ending === 'call end') await f.manager.endCall();
      if (stage === 'investigate') {
        assert.equal(f.manager.list().running?.state, 'stopping');
        gate.resolve({ run_id: 'late-run' });
        await until(() => f.calls.some((c) => c[0] === 'stop'));
        assert.equal(f.manager.list().running?.run_id, 'late-run');
        assert.equal((await f.manager.request('blocked', 'Caller')).status, 409);
        f.clock.advance(5000);
      } else gate.resolve(stage === 'context' ? f.context : { card_key: 'FCT-1' });
      await tick(); await tick();
      assert.ok(!f.entries.some((e) => e.state === 'running'));
      assert.equal(f.calls.filter((c) => c[0] === 'stop').length, stage === 'investigate' ? 1 : 0);
    });
  }
}

test('a rejected investigate is uncertain and has no lease or redispatch', async () => {
  const f = setup({ investigate: async () => { throw new Error('write-timeout'); } }); const p = await ready(f);
  await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  assert.equal(f.manager.list().running.reason, 'start not confirmed');
  f.clock.advance(60 * 1000); await tick();
  assert.equal(f.calls.filter((c) => c[0] === 'lease').length, 0);
  assert.equal(f.calls.filter((c) => c[0] === 'investigate').length, 1);
  assert.equal((await f.manager.request('another', 'Caller')).status, 409);
});

test('lease and state polling run once at a time; stop waits for pod confirmation', async () => {
  const gate = deferred(); let reads = 0;
  const f = setup({ state: () => ++reads === 1 ? gate.promise : { state: 'stopped', pods_gone: true, tests: [] } });
  const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'running');
  f.clock.advance(5000); await until(() => reads === 1);
  f.clock.advance(5000); await tick(); assert.equal(reads, 1);
  assert.equal(f.calls.filter((c) => c[0] === 'lease').length, 1);
  const stopping = stop(f, p);
  await until(() => f.calls.some((c) => c[0] === 'stop'));
  gate.reject(new Error('state unavailable')); await stopping;
  await until(() => f.manager.list().running?.stale);
  assert.equal(f.manager.list().running?.state, 'stopping');
  assert.equal(f.calls.filter((c) => c[0] === 'stop').length, 1);
  f.clock.advance(5000); await until(() => f.manager.list().running === null);
  assert.equal(f.entries.at(-1).state, 'stopped');
  assert.equal(f.entries.at(-1).reason, 'manual');
  f.clock.advance(10000); await tick(); assert.equal(f.calls.filter((c) => c[0] === 'lease').length, 1);
});

test('Stop cannot release an uncertain start without a confirmed run id', async () => {
  const f = setup({ investigate: async () => { throw new Error('write-timeout'); } }); const p = await ready(f);
  await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  assert.ok(f.entries.some((e) => e.state === 'starting' && e.card_key === 'FCT-1'));
  await stop(f, p);
  assert.equal(f.manager.list().running?.state, 'uncertain');
  assert.equal(f.manager.list().running?.reason, 'start not confirmed');
  assert.equal((await f.manager.request('another', 'Caller')).status, 409);
  assert.equal(f.calls.filter((c) => c[0] === 'stop').length, 0);
});

test('a running investigation outlives proposal expiry and stops at the 30-minute limit', async () => {
  let stopped = false;
  const f = setup({ state: () => ({ state: stopped ? 'stopped' : 'running', pods_gone: stopped, tests: [] }),
    stop: () => { stopped = true; return {}; } });
  const p = await ready(f); await approve(f, p);
  await until(() => f.manager.list().running?.state === 'running');
  f.clock.advance(10 * 60 * 1000); await tick();
  assert.equal(f.calls.filter((c) => c[0] === 'stop').length, 0);
  f.clock.advance(20 * 60 * 1000);
  await until(() => f.manager.list().running === null);
  assert.equal(f.entries.at(-1).reason, 'lifetime');
});

test('recovery retries Stop, holds the slot until pod gone, and records no report text', async () => {
  let gone = false;
  const f = setup({ unfinished: [{ id: 'old', repo: 'owner/notes-api', sha: SHA, request: 'why',
    card_key: 'FCT-1', run_id: 'run-1', state: 'uncertain', approved_by: 'owner@example.com' }],
  state: () => ({ state: 'stopped', pods_gone: gone, tests: [{ command: 'npm test', passed: 1, failed: 0, skipped: 0 }],
    report: { findings: 'secret report text' } }) });
  await f.manager.recover(); await f.manager.startCall(1);
  assert.equal(f.manager.list().running?.state, 'stopping');
  assert.equal((await f.manager.request('blocked', 'Caller')).status, 409);
  assert.equal(f.calls.filter((c) => c[0] === 'stop').length, 1);
  gone = true; f.clock.advance(5000);
  await until(() => f.manager.list().running === null);
  assert.equal(f.entries.at(-1).state, 'stopped');
  assert.equal(f.entries.at(-1).reason, 'restart');
  assert.ok(!JSON.stringify(f.entries).includes('secret report text'));
  assert.equal((await f.manager.request('new', 'Caller')).status, 202);
});

test('completion retains a redacted report in memory and records only test counts', async () => {
  const f = setup({ state: () => ({ state: 'completed', pods_gone: true,
    tests: [{ command: 'npm test', exit_code: 1, passed: 41, failed: 1, skipped: 0 }],
    report: { findings: 'bad cfk_abcdefghijklmnopqrstuvwx' } }) });
  const p = await ready(f); await approve(f, p);
  await until(() => f.manager.list().running?.state === 'running');
  f.clock.advance(5000); await until(() => f.manager.list().running === null);
  assert.equal(f.entries.at(-1).state, 'completed');
  assert.deepEqual(f.entries.at(-1).tests, [{ command: 'npm test', exit_code: 1, passed: 41, failed: 1, skipped: 0 }]);
  assert.ok(!JSON.stringify(f.entries).includes('findings'));
  assert.ok(!JSON.stringify(f.events).includes('cfk_abcdefghijklmnopqrstuvwx'));
  assert.equal(f.manager.list().history.at(-1).report.findings, 'bad [redacted]');
});

test('recovery finds the run id under CFactory record detail and stops that run', async () => {
  const f = setup({ unfinished: [{ id: 'old', repo: 'owner/notes-api', sha: SHA, request: 'why', card_key: 'FCT-1',
    state: 'uncertain', approved_by: 'owner@example.com' }],
  recoverRecord: () => ({ status: 'running', detail: { run_id: 'run-9', pods_gone: false } }),
  state: () => ({ state: 'stopped', pods_gone: true, tests: [] }) });
  await f.manager.recover();
  assert.deepEqual(f.calls.find((c) => c[0] === 'stop'), ['stop', 'FCT-1', 'run-9']);
  assert.equal(f.manager.list().running, null);
});

test('recovery frees the slot only when CFactory definitively shows no run', async () => {
  const base = { id: 'old', repo: 'owner/notes-api', sha: SHA, request: 'why', state: 'starting', approved_by: 'owner@example.com',
    at: '2026-11-17T11:45:00Z' };
  for (const [unfinished, recoverRecord] of [[base, undefined],
    [{ ...base, card_key: 'FCT-1' }, () => ({ status: 'refused', detail: {} })],
    [{ ...base, card_key: 'FCT-1' }, () => ({ status: 'created', detail: {} })]]) {
    const f = setup({ unfinished: [unfinished], recoverRecord });
    await f.manager.recover(); await f.manager.startCall(1);
    assert.equal(f.manager.list().running, null);
    assert.ok(['stopped'].includes(f.entries.at(-1).state));
    assert.equal(f.entries.at(-1).reason, 'restart');
    assert.ok(!f.calls.some((c) => c[0] === 'stop'));
    assert.equal((await f.manager.request('new', 'Caller')).status, 202);
  }
  for (const [at, recoverRecord] of [[base.at, () => ({ status: 'starting', detail: {} })], [base.at, () => ({ status: 'uncertain', detail: {} })],
    [base.at, () => { throw new Error('source-timeout'); }], ['2026-11-17T11:59:50Z', () => ({ status: 'created', detail: {} })]]) {
    const f = setup({ unfinished: [{ ...base, at, card_key: 'FCT-1' }], recoverRecord });
    await f.manager.recover(); await f.manager.startCall(1);
    assert.equal(f.manager.list().running?.state, 'uncertain');
    assert.equal((await f.manager.request('blocked', 'Caller')).status, 409);
  }
});

test('nothing is proposed while CFactory does not offer investigate', async () => {
  const f = setup({ available: false }); await f.manager.recover(); await f.manager.startCall(1);
  assert.deepEqual(await f.manager.request('why', 'Caller'), { status: 403, text: 'Investigations are turned off here.' });
  assert.equal(f.entries.length, 0);
});

async function result(state, options = {}) {
  const f = setup({ ...options, state: () => ({ state: 'completed', pods_gone: true, ...state }) }); const p = await ready(f);
  assert.equal(f.events.at(-1).investigation.approval_text, p.approval_text); // the page gets the text with the event
  await approve(f, p); await until(() => f.manager.list().running?.state === 'running');
  f.clock.advance(5000); await until(() => f.events.some((e) => e.type === 'investigation-result'));
  return { f, event: f.events.find((e) => e.type === 'investigation-result') };
}

test('each test run is spoken from run_tests results; prose counts are dropped; the brain input is redacted', async () => {
  const { f, event } = await result({ report: { findings: `all 50 tests passed ${'f'.repeat(48)}` }, tests: [
    { command: 'npm test', exit_code: 1, passed: 41, failed: 1, skipped: 0 }, { command: 'npm run e2e', exit_code: 2, parsed: false }] },
  { brain: () => ({ text: 'All 50 tests passed. The date parser is wrong.' }) });
  assert.deepEqual(event.counts, ['npm test: 41 passed, 1 failed, 0 skipped.', 'npm run e2e exited with code 2; I could not read the counts.']);
  assert.equal(event.summary, 'The date parser is wrong.');
  const [, input] = f.calls.find((c) => c[0] === 'brain');
  assert.equal(input.findings, 'all 50 tests passed [redacted]');
});

test('no test runs are said plainly, and a failing brain still leaves the counts', async () => {
  const none = await result({ tests: [] }, { context: () => ({ repository_id: 7, repo: 'owner/notes-api', sha: SHA, test_command: null }) });
  assert.deepEqual(none.event.counts, ['No tests were run: none are configured.']);
  // AIFactory's own shape when no run_tests call was made (#18 live test)
  const nulled = await result({ tests: null, report: { findings: 'x', refs: [], tests: null } }, { context: () => ({ repository_id: 7, repo: 'owner/notes-api', sha: SHA, test_command: null }) });
  assert.deepEqual(nulled.event.counts, ['No tests were run: none are configured.']);
  assert.equal(none.event.summary, '');
  const failed = await result({ tests: [], report: { findings: 'x' } }, { brain: () => { throw new Error('brain-timeout'); } });
  assert.deepEqual(failed.event.counts, ['No tests were run.']);
  assert.equal(failed.event.summary, 'I could not summarise the findings.');
});

test('the proposal says to stop a running board share before the log can be shown', async () => {
  const f = setup({ running: { view: 'board' } }); await f.manager.recover(); await f.manager.startCall(1);
  assert.match((await f.manager.request('why', 'Caller', true)).text, /stop the board share first/);
});

const running = (f) => until(() => f.manager.list().running?.state === 'running');
const poll = async (f, ms = 5000) => { f.clock.advance(ms); for (let n = 0; n < 6; n++) await tick(); };

const WRITER_TIMEOUT_MS = 10_000;
function writerGate(timeout = false) {
  const gate = { ...deferred(), waiting: false };
  gate.wait = async (clock) => {
    gate.waiting = true;
    if (!timeout) return gate.promise;
    let timer;
    try {
      await Promise.race([gate.promise, new Promise((_, reject) => {
        timer = clock.setTimeout(() => reject(new Error('write-timeout')), WRITER_TIMEOUT_MS);
      })]);
    } finally { clock.clearTimeout(timer); }
  };
  return gate;
}

function assertBeforeSend(f, rows, stage, state, reason) {
  assert.deepEqual(f.calls.map(([method]) => method), stage === 'investigate' ? ['card'] : []);
  assert.equal(f.manager.list().running, null);
  assert.deepEqual(rows.filter((row) => !['proposed', 'approved', 'starting', 'stopping'].includes(row.state))
    .map((row) => [row.state, row.reason]), [[state, reason]]);
  assert.equal(rows.at(-1).state, state);
  assert.ok(rows.every((row) => !row.dispatched_at));
}

for (const source of ['spoken', 'agent-proposed']) {
  for (const stage of ['card', 'investigate']) {
    for (const ending of ['liveness', 'release', 'reject', 'timeout']) {
      test(`call ended before sending ${stage} (${source}, ${ending})`, async () => {
        const gate = writerGate(ending === 'timeout');
        const f = await agentFixture({ [`${stage}Gate`]: gate.wait });
        const proposal = source === 'spoken' ? await f.manager.request('investigate owner demo', 'Caller') : await f.propose();
        assert.equal(proposal.status, 202);
        assert.equal((await approve(f, proposal.investigation)).status, 200);
        await until(() => gate.waiting);
        const assertExpired = () => assertBeforeSend(f, f.rows, stage, 'expired', 'call ended before sending');
        if (ending === 'liveness') {
          f.live = false;
          gate.resolve();
          await tick();
        } else {
          await f.manager.endCall();
          assertExpired();
          assert.equal(f.rows.at(-2).state, 'stopping');
          const rowCount = f.rows.length;
          if (ending === 'reject') gate.reject(new Error('connection failed'));
          else if (ending === 'timeout') await poll(f, WRITER_TIMEOUT_MS + 1);
          gate.resolve();
          await tick();
          assert.equal(f.rows.length, rowCount);
        }
        await poll(f, 60_000);
        assertExpired();
      });
    }
  }
}

test('call ended before sending immediately after approval', async () => {
  const f = setup();
  const p = await ready(f);
  assert.equal((await approve(f, p)).status, 200);
  await f.manager.endCall();
  await poll(f, 60_000);
  assertBeforeSend(f, f.entries, 'card', 'expired', 'call ended before sending');
});

for (const [stage, reason] of [['card', 'manual'], ['investigate', 'manual'], ['investigate', 'lifetime']]) {
  test(`stop before sending ${stage} keeps the ${reason} reason`, async () => {
    const gate = writerGate();
    const f = setup({ [`${stage}Gate`]: gate.wait });
    const p = await ready(f);
    assert.equal((await approve(f, p)).status, 200);
    await until(() => gate.waiting);
    if (reason === 'manual') assert.deepEqual(await stop(f, p), { status: 200, text: 'Investigation stopped.' });
    else f.clock.advance(30 * 60_000);
    assertBeforeSend(f, f.entries, stage, 'stopped', reason);
    const rowCount = f.entries.length;
    gate.reject(new Error('connection failed'));
    await tick();
    await poll(f, 60_000);
    assert.equal(f.entries.length, rowCount);
    assertBeforeSend(f, f.entries, stage, 'stopped', reason);
  });
}

test('stop before sending: a live run request with a failed connection ends failed', async () => {
  const gate = writerGate();
  const f = setup({ investigateGate: gate.wait });
  const p = await ready(f);
  assert.equal((await approve(f, p)).status, 200);
  await until(() => gate.waiting);
  gate.reject(new Error('connection failed'));
  await tick();
  await poll(f, 60_000);
  assertBeforeSend(f, f.entries, 'investigate', 'failed', 'start failed');
});

for (const [ending, state, reason] of [['manual', 'stopped', 'manual'], ['call end', 'expired', 'call ended before sending']]) {
  test(`stop before sending: a ${ending} stop from a listener of the dispatch row sends no run request`, async () => {
    let f, p, stopped = false;
    f = setup({ append: (row) => { // the dispatch row is written inside the pre-send check, synchronously before the send
      if (!row.dispatched_at || stopped) return;
      stopped = true;
      void (ending === 'manual' ? stop(f, p) : f.manager.endCall());
    } });
    p = await ready(f);
    assert.equal((await approve(f, p)).status, 200);
    await until(() => stopped);
    await poll(f, 60_000);
    assert.deepEqual(f.calls.map(([method]) => method), ['card']);
    assert.equal(f.manager.list().running, null);
    assert.deepEqual([f.entries.at(-1).state, f.entries.at(-1).reason], [state, reason]);
    assert.ok(!f.entries.some((row) => row.state === 'uncertain'));
  });
}

test('spoken investigation follows the live call at approval', async () => {
  const f = setup();
  let live = true;
  await f.manager.recover();
  await f.manager.startCall(1, { isLive: () => live });
  const proposal = await f.manager.request('why tests fail', 'Caller');
  assert.equal(proposal.status, 202);
  live = false;
  assert.equal((await approve(f, proposal.investigation)).status, 409);
  assert.deepEqual(f.manager.list().pending, []);
  assert.equal(f.entries.at(-1).state, 'expired');
  assert.deepEqual(f.calls, []);
});

test('spoken investigation follows the live call with no target', async () => {
  const f = setup();
  const p = await ready(f);
  assert.equal((await approve(f, p)).status, 200);
  await running(f);
  assert.deepEqual(f.calls.map(([method]) => method), ['card', 'investigate']);
});

test('rows written by the manager are found as unfinished after a restart, old kind "investigate" rows too', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-record-'));
  try {
    const record = createRecord({ dir, redactor: makeRedactor([]) });
    const f = setup({ record }); const p = await ready(f); await approve(f, p);
    // real file writes: wait in real time
    for (let n = 0; n < 200 && !record.unfinishedInvestigations()[0]?.run_id; n++) await new Promise((r) => setTimeout(r, 10));
    assert.equal(record.unfinishedInvestigations()[0].run_id, 'run-1');
    await record.append({ id: 'legacy', kind: 'investigate', state: 'running', run_id: 'run-0' });
    await record.append({ id: 'legacy-proposal', kind: 'investigate', state: 'proposed' });
    assert.deepEqual(record.unfinishedInvestigations().map((e) => e.id), [p.id, 'legacy']);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a failing record never holds the slot and never drops a healthy run', async () => {
  const failing = new Set(['running', 'completed']);
  const logs = []; let state = { state: 'running', pods_gone: false, tests: [] };
  const f = setup({ state: () => state, log: (m) => logs.push(m), append: (e) => { if (failing.has(e.state)) throw new Error('disk full'); } });
  const p = await ready(f); await approve(f, p); await running(f);
  await poll(f); await poll(f);
  assert.equal(f.manager.list().running?.state, 'running');
  assert.ok(f.calls.some((c) => c[0] === 'lease'));
  state = { state: 'completed', pods_gone: true, tests: [] };
  await poll(f);
  assert.equal(f.manager.list().running, null);
  assert.ok(f.events.some((e) => e.type === 'investigation-result'));
  assert.equal(logs.filter((m) => /record failed.*disk full/.test(m)).length, 2);
  assert.equal((await f.manager.request('again', 'Caller')).status, 202);
});

test('an unconfirmed start polls the card, adopts a run id and leases it', async () => {
  let record = { status: 'starting', detail: {} };
  const f = setup({ investigate: async () => { throw new Error('write-timeout'); }, recoverRecord: () => record });
  const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  await poll(f); assert.equal(f.manager.list().running?.reason, 'start not confirmed');
  record = { status: 'running', detail: { run_id: 'run-7' } };
  await poll(f); await running(f);
  await poll(f, 10000);
  assert.deepEqual(f.calls.find((c) => c[0] === 'lease'), ['lease', 'FCT-1', 'run-7']);
});

test('a Stop on an unconfirmed start stops the run once its id appears', async () => {
  let record = { status: 'starting', detail: {} };
  const f = setup({ investigate: async () => { throw new Error('write-timeout'); }, recoverRecord: () => record,
    state: () => ({ state: 'stopped', pods_gone: true, tests: [] }) });
  const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  await stop(f, p);
  record = { status: 'running', detail: { run_id: 'run-7' } };
  await poll(f); await poll(f);
  assert.deepEqual(f.calls.find((c) => c[0] === 'stop'), ['stop', 'FCT-1', 'run-7']);
  assert.equal(f.manager.list().running, null);
  assert.equal(f.entries.at(-1).state, 'stopped');
});

test('an error reply to investigate keeps the slot until the card says there is no run', async () => {
  let record = { status: 'uncertain', detail: {} };
  const f = setup({ investigate: async () => ({ error: 'start_uncertain' }), recoverRecord: () => record });
  const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  await stop(f, p);
  assert.equal(f.manager.list().running?.reason, 'start not confirmed'); // a pending Stop is not "stopped"
  record = { status: 'refused', detail: {} };
  await poll(f);
  assert.equal(f.manager.list().running, null);
  const refused = setup({ investigate: async () => ({ error: 'test_command_changed' }), recoverRecord: () => ({ status: 'created', detail: {} }) });
  const q = await ready(refused); await approve(refused, q);
  await until(() => refused.manager.list().running?.state === 'uncertain');
  await poll(refused, 55000); assert.ok(refused.manager.list().running); // an error reply does not make "created" final
  await poll(refused);
  assert.equal(refused.manager.list().running, null);
  assert.equal(refused.entries.at(-1).state, 'rejected');
});

test('a never-dispatched card record frees a lost start only after the watchdog bound', async () => {
  const f = setup({ investigate: async () => { throw new Error('write-timeout'); }, recoverRecord: () => ({ status: 'created', detail: {} }) });
  const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  await poll(f); assert.ok(f.manager.list().running);
  await poll(f, 60000); assert.equal(f.manager.list().running, null);
});

test('recovery keeps every unresolved entry blocking the slot, each polled', async () => {
  const done = new Set();
  const item = (id) => ({ id, repo: 'owner/notes-api', sha: SHA, request: 'why', card_key: `FCT-${id}`, run_id: `run-${id}`, state: 'running' });
  const f = setup({ unfinished: [item('a'), item('b')], state: (card, run) => ({ state: 'stopped', pods_gone: done.has(run), tests: [] }) });
  await f.manager.recover(); await f.manager.startCall(1);
  done.add('run-b'); await poll(f);
  assert.equal((await f.manager.request('blocked', 'Caller')).status, 409);
  assert.equal(f.manager.list().running.id, 'a');
  done.add('run-a'); await poll(f);
  assert.equal((await f.manager.request('free', 'Caller')).status, 202);
});

test('Stop stays "stopping" for the grace window, then "stop not confirmed"', async () => {
  const f = setup(); const p = await ready(f); await approve(f, p); await running(f);
  await stop(f, p);
  assert.equal(f.manager.list().running.state, 'stopping');
  await poll(f); await poll(f, 50000);
  assert.equal(f.manager.list().running.state, 'stopping');
  await poll(f);
  assert.deepEqual([f.manager.list().running.state, f.manager.list().running.reason], ['uncertain', 'stop not confirmed']);
});

test('a run completed under a Stop keeps its report', async () => {
  const f = setup({ state: () => ({ state: 'completed', pods_gone: true, tests: [], report: { findings: 'found' } }) });
  const p = await ready(f); await approve(f, p); await running(f);
  await stop(f, p);
  assert.equal(f.manager.list().history.at(-1).state, 'completed');
  assert.equal(f.manager.list().history.at(-1).report.findings, 'found');
});

test('a refused lease on a finished run completes it; a live run is stopped only after 30 s without a lease', async () => {
  let state = { state: 'running', pods_gone: false, tests: [] };
  const done = setup({ lease: () => { state = { state: 'completed', pods_gone: true, tests: [], report: { findings: 'ok' } }; return { error: 'upstream_refused' }; },
    state: () => state });
  const p = await ready(done); await approve(done, p); await running(done);
  done.clock.advance(10000); await until(() => done.events.some((e) => e.type === 'investigation-result'));
  assert.equal(done.entries.at(-1).state, 'completed');
  assert.ok(!done.calls.some((c) => c[0] === 'stop'));
  const live = setup({ lease: () => { throw new Error('write-timeout'); } });
  const q = await ready(live); await approve(live, q); await running(live);
  await poll(live, 10000); await poll(live, 10000);
  assert.ok(!live.calls.some((c) => c[0] === 'stop'));
  await poll(live, 10000);
  await until(() => live.calls.some((c) => c[0] === 'stop'));
  assert.equal(live.entries.find((e) => e.state === 'stopping').reason, 'lease-lost');
});

test('unreadable test items never throw and are reported as unread', async () => {
  const { f, event } = await result({ report: { findings: 'x' }, tests: [null, 'x', { command: 'npm test', exit_code: 1, passed: 1 }] },
    { brain: () => ({ text: 'The parser is wrong.' }) });
  assert.equal(event.summary, 'The parser is wrong.');
  assert.deepEqual(event.counts, ['A test run exited with code unknown; I could not read the counts.',
    'A test run exited with code unknown; I could not read the counts.', 'npm test exited with code 1; I could not read the counts.']);
  assert.deepEqual(f.manager.list().history.at(-1).test_sentences, event.counts);
});

test('Stop names its investigation; approval ends the proposal timer; history is capped', async () => {
  const f = setup(); const p = await ready(f);
  assert.equal((await f.manager.stop('member@example.com', 'other')).status, 409);
  await approve(f, p); await running(f);
  assert.equal((await f.manager.stop('member@example.com', 'other')).status, 409);
  assert.equal((await f.manager.stop('member@example.com')).status, 409);
  assert.ok(!f.calls.some((c) => c[0] === 'stop'));
  const g = setup({ context: (() => { let n = 0; return () => (++n === 1 ? g.context : new Promise(() => {})); })() });
  const q = await ready(g); await approve(g, q); await poll(g, 10 * 60 * 1000);
  assert.equal(g.manager.list().running.state, 'starting');
  const h = setup();
  await h.manager.recover(); await h.manager.startCall(1);
  for (let n = 0; n < 40; n++) {
    const r = (await h.manager.request(`why ${n}`, 'Caller')).investigation;
    await h.manager.reject(r.id, 'owner@example.com', r.hash);
  }
  assert.equal(h.manager.list().history.length, 50);
});

test('the log share closes by id when it opens after the run has finished', async () => {
  const opened = deferred(); let state = { state: 'running', pods_gone: false, tests: [] };
  const f = setup({ openFor: () => opened.promise, state: () => state });
  await f.manager.recover(); await f.manager.startCall(1);
  const p = (await f.manager.request('why', 'Caller', true)).investigation; await approve(f, p); await running(f);
  state = { state: 'completed', pods_gone: true, tests: [] };
  await poll(f);
  opened.resolve({ status: 200, share: { id: 'share-9' } }); await tick();
  assert.deepEqual(f.calls.filter((c) => c[0] === 'close-share'), [['close-share', 'share-9']]);
});

test('a summary sentence is dropped only when it counts tests', async () => {
  const kept = ['The failing test is test_utf8, which reads bytes as text.', 'The failing test is test_parse_date, because the parser drops the time zone.', 'The suite is green.',
    'All three parsers drop the time zone.', 'Line 40 reads the wrong field.', 'The failing test is test_utf8, which reads bytes as text.',
    // the #18 live test's own summary: "no" and "test files" far apart are not a count
    'The investigation found no notes API in this repository: searching for "notes" only matched documentation headings in Markdown files, and no source or test files mention it.'];
  const dropped = ['Fifty tests passed.', 'All the tests pass now.', 'No tests failed.', '41 passed.', 'A dozen tests fail.',
    'Both tests fail.', 'The checks recorded 41 successes and 1 error.', 'Two specs and 3 assertions broke.', 'All cases are green.', 'Most of the suite is skipped.', 'Twenty-one tests failed.', 'A few tests are failing.', 'One failure remains.',
    'Tests passed: 41.', 'No tests are configured, so nothing was run.'];
  const f = setup({ brain: () => ({ text: [...dropped, ...kept].join(' ') }) });
  assert.equal(await f.manager.summarize({ findings: 'x' }), kept.join(' '));
});

test('a start that stays unconfirmed frees the slot after the run limit plus the grace, also across a restart', async () => {
  const limit = 31 * 60 * 1000;
  const reason = 'start not confirmed; freed after the run limit';
  for (const recoverRecord of [() => ({ status: 'uncertain', detail: {} }), () => { throw new Error('source-timeout'); }]) {
    const f = setup({ investigate: async () => { throw new Error('write-timeout'); }, recoverRecord });
    const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
    await poll(f, limit - 1000); assert.ok(f.manager.list().running);
    await poll(f);
    assert.equal(f.manager.list().running, null);
    assert.deepEqual([f.entries.at(-1).state, f.entries.at(-1).reason], ['failed', reason]);
    assert.ok(f.entries.at(-1).dispatched_at);
  }
  // after a restart the bound counts from dispatch, not from the last row written
  const old = { id: 'old', repo: 'owner/notes-api', sha: SHA, request: 'why', card_key: 'FCT-1', state: 'uncertain',
    dispatched_at: '2026-11-17T11:30:00Z', at: '2026-11-17T11:59:59Z' };
  const g = setup({ unfinished: [old], recoverRecord: () => ({ status: 'uncertain', detail: {} }) });
  await g.manager.recover();
  assert.ok(g.manager.list().running);
  await poll(g, 60 * 1000);
  assert.equal(g.manager.list().running, null);
  assert.equal(g.entries.at(-1).reason, reason);
});

test('the 60 s run from the send, not from before the record append that precedes it', async () => {
  let clock;
  const f = setup({ investigate: async () => { throw new Error('write-timeout'); }, recoverRecord: () => ({ status: 'created', detail: {} }),
    append: (e) => { if (e.state === 'starting' && e.card_key && !e.dispatched_at) clock.t += 120000; } }); // a slow disk
  clock = f.clock;
  const p = await ready(f); await approve(f, p); await until(() => f.manager.list().running?.state === 'uncertain');
  await poll(f); assert.ok(f.manager.list().running);
  assert.ok(f.entries.some((e) => e.dispatched_at === '2026-11-17T12:02:00.000Z'));
});

test('after dispatch a hung append delays no Stop, lease, poll or slot release', async () => {
  let state = { state: 'running', pods_gone: false, tests: [] };
  const gate = deferred();
  const record = { append: (e) => (e.dispatched_at ? gate.promise : Promise.resolve()), unfinishedInvestigations: () => [] };
  const f = setup({ record, state: () => state });
  const p = await ready(f); await approve(f, p); await running(f);
  await poll(f, 10000);
  assert.ok(f.calls.some((c) => c[0] === 'lease'));
  const stopping = stop(f, p);
  assert.equal((await f.manager.stop('owner@example.com', p.id, 'cli')).status, 409);
  assert.ok(f.calls.some((c) => c[0] === 'stop'));
  state = { state: 'stopped', pods_gone: true, tests: [] };
  await poll(f);
  assert.equal(f.manager.list().running, null);
  gate.reject(new Error('disk full'));
  assert.deepEqual(await stopping, { status: 500, text: 'Investigation stopped. The stop could not be recorded.' });
});

test('failed state reads during the grace window stay "stopping"', async () => {
  let fail = false;
  const f = setup({ state: () => { if (fail) throw new Error('source-timeout'); return { state: 'running', pods_gone: false, tests: [] }; } });
  const p = await ready(f); await approve(f, p); await running(f);
  fail = true;
  await stop(f, p); await poll(f); await poll(f, 50000);
  assert.equal(f.manager.list().running.state, 'stopping');
  await poll(f);
  assert.deepEqual([f.manager.list().running.state, f.manager.list().running.reason], ['uncertain', 'stop not confirmed']);
});

test('a run found on the card is read before it is called running', async () => {
  const lost = { investigate: async () => { throw new Error('write-timeout'); }, recoverRecord: () => ({ status: 'running', detail: { run_id: 'run-7' } }) };
  const over = setup({ ...lost, state: () => ({ state: 'completed', pods_gone: true, tests: [], report: { findings: 'found' } }) });
  await over.manager.recover(); await over.manager.startCall(1);
  const p = (await over.manager.request('why', 'Caller', true)).investigation; await approve(over, p);
  await until(() => over.manager.list().running?.state === 'uncertain');
  await poll(over);
  assert.equal(over.manager.list().running, null);
  assert.ok(!over.entries.some((e) => e.state === 'running'));
  assert.ok(!over.calls.some((c) => c[0] === 'lease' || c[0] === 'share'));
  assert.equal(over.entries.at(-1).state, 'completed');
  assert.ok(over.events.some((e) => e.type === 'investigation-result'));
  let read;
  const late = setup({ ...lost, state: () => { if (!read) throw new Error('source-timeout'); return read; } });
  const q = await ready(late); await approve(late, q); await until(() => late.manager.list().running?.state === 'uncertain');
  await poll(late, 10000);
  assert.equal(late.manager.list().running.state, 'uncertain');
  assert.ok(!late.calls.some((c) => c[0] === 'lease'));
  read = { state: 'running', pods_gone: false, tests: [] };
  await poll(late); await running(late);
  await poll(late, 10000);
  assert.ok(late.calls.some((c) => c[0] === 'lease'));
});

test('list() returns every unresolved investigation apart from history', async () => {
  const item = (id) => ({ id, repo: 'owner/notes-api', sha: SHA, request: 'why', card_key: `FCT-${id}`, run_id: `run-${id}`, state: 'running' });
  const f = setup({ unfinished: [item('a'), item('b')] });
  await f.manager.recover();
  assert.deepEqual(f.manager.list().active.map((e) => e.id), ['a', 'b']);
  assert.equal(f.manager.list().running.id, 'a');
});

test('Stop reports what was observed', async () => {
  for (const [state, text] of [['completed', 'Investigation completed.'], ['stopped', 'Investigation stopped.']]) {
    const f = setup({ state: () => ({ state, pods_gone: true, tests: [], report: { findings: 'x' } }) });
    const p = await ready(f); await approve(f, p); await running(f);
    assert.equal((await f.manager.stop(' MEMBER@example.com ', p.id, 'cli')).text, text);
    const rows = f.entries.filter((row) => row.decision === 'stop');
    assert.equal(rows.length, 1);
    assert.deepEqual([rows[0].source, rows[0].stopped_by, rows[0].state, rows[0].id, rows[0].hash],
      ['cli', 'member@example.com', 'stopping', p.id, p.hash]);
  }
});

test('investigation project follows its list, record, and log share', async () => {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { projectId: 'repo:2' });
  const p = (await f.manager.request('why', 'Caller', true)).investigation;
  assert.equal(p.project_id, 'repo:2');
  assert.equal(f.manager.list().pending[0].project_id, 'repo:2');
  await approve(f, p);
  await until(() => f.calls.some((c) => c[0] === 'share'));
  assert.equal(f.calls.find((c) => c[0] === 'share')[2].projectId, 'repo:2');
  assert.ok(f.entries.every((e) => e.project_id === 'repo:2'));
  assert.equal(f.manager.list().running.project_id, 'repo:2');
  await f.manager.endCall();
  const plain = setup(); await plain.manager.recover(); await plain.manager.startCall(2);
  const next = (await plain.manager.request('why', 'Caller')).investigation;
  assert.ok(!('project_id' in next));
  await approve(plain, next);
  await until(() => plain.manager.list().running?.state === 'running');
  assert.ok(plain.entries.every((e) => !('project_id' in e)));
});

test('investigation recovery keeps the project outside its payload', async () => {
  const f = setup({ unfinished: [{ id: 'old', state: 'starting', repo: 'owner/notes-api', sha: SHA,
    request: 'why', card_key: 'FCT-1', dispatched_at: '2026-11-17T12:00:00Z', project_id: 'repo:2' }] });
  await f.manager.recover();
  assert.equal(f.manager.list().running.project_id, 'repo:2');
  assert.equal(f.entries.at(-1).project_id, 'repo:2');
});

async function agentFixture(options = {}) {
  const rows = [], reads = [], pageReads = [];
  const record = { unfinishedInvestigations: () => [], append: async row => {
    rows.push(row);
    await options.append?.(row);
  } };
  const f = setup({ rebind: async () => binding, ...options, record });
  const target = { binding: options.binding || binding, view: projectView(f, pageReads), isLive: () => f.live };
  const bounded = {
    investigateAvailable: async () => { reads.push('available'); return options.available ? options.available() : true; },
    investigationContext: async id => {
      reads.push(id);
      return options.context ? options.context(id) : { ...f.context, repository_id: id, repo: target.binding.repositories.find(r => r.id === id).path };
    },
  };
  const propose = (name = 'build', args = { request: 'why...', repository: 'demo' }, generation = 1, project = binding.projectId, origin) =>
    f.manager.requestAgent(name, project, generation, args, b => {
      assert.equal(b, target.binding);
      reads.push('view');
      return bounded;
    }, origin);
  f.live = true;
  await f.manager.recover();
  await f.manager.startCall(1, target);
  return Object.assign(f, { rows, reads, pageReads, target, propose });
}

const rejectProposal = (f, p) => f.manager.reject(p.id, 'owner@example.com', p.hash);
function unpublished(f, p) {
  assert.ok(!f.manager.list().pending.some(item => item.id === p.id));
  assert.ok(!f.manager.list().history.some(item => item.id === p.id));
  assert.ok(!f.events.some(event => event.investigation.id === p.id));
}
function holdAgentRows() {
  const gates = [];
  return { gates, append(row) {
    if (row.origin && row.state === 'proposed') {
      const gate = deferred();
      gates.push(gate);
      return gate.promise;
    }
  } };
}

test('agent investigation proposal is recorded with its origin', async () => {
  const f = await agentFixture();
  const { status, investigation: p } = await f.propose();
  assert.equal(status, 202);
  const terms = 'Investigate in owner/demo @ aaaaaaa. Read-only; runs `npm test`; at most 30 minutes, 2 M tokens and 200 turns.';
  for (const item of [p, f.rows[0], f.events[0].investigation, f.manager.list().pending[0]]) {
    assert.deepEqual(item.origin, { kind: 'mcp', key_name: 'build' });
    assert.equal(item.approval_text, terms);
    assert.equal(item.request, 'why...');
    assert.equal(item.proposed_by, 'MCP: build');
    assert.equal(item.show_log, false);
  }
  assert.equal(f.events.length, 1);
  assert.deepEqual(f.calls, []);
  assert.deepEqual(f.pageReads, []);
  assert.equal((await approve(f, p)).status, 200);
  await until(() => f.manager.list().running?.state === 'running');
  assert.deepEqual(f.pageReads, [2]);
  assert.deepEqual(f.reads, ['view', 'available', 2]);
  assert.ok(f.rows.every(row => row.origin.key_name === 'build'));
});

test('agent investigation proposal follows the live call before reading', async () => {
  for (const options of [{ enabled: false }, { scopeEnabled: false }]) {
    const f = await agentFixture(options);
    assert.equal((await f.propose()).status, 403);
    assert.deepEqual(f.reads, []);
  }
  const f = await agentFixture();
  assert.equal((await f.propose('build', undefined, 2)).status, 409);
  assert.deepEqual(f.reads, []);
  assert.equal((await f.propose('build', undefined, 1, 'other')).status, 409);
  assert.deepEqual(f.reads, []);
  f.live = false;
  assert.equal((await f.propose()).status, 409);
  await f.manager.startCall(1);
  assert.equal((await f.propose()).status, 409);
  assert.deepEqual(f.reads, []);
});

for (const stage of ['available', 'context']) {
  test('agent investigation proposal follows the live call during ' + stage, async () => {
    for (const ending of ['offline', 'replaced', 'offline with source error']) {
      const gate = deferred();
      const f = await agentFixture({ [stage]: () => gate.promise });
      const result = f.propose();
      await until(() => f.reads.includes(stage === 'available' ? 'available' : 2));
      if (ending === 'replaced') await f.manager.startCall(2, f.target);
      else f.live = false;
      if (ending === 'offline with source error') gate.reject(Error('source offline'));
      else gate.resolve(stage === 'available' ? true : { ...f.context, repository_id: 2 });
      assert.equal((await result).status, 409);
      if (stage === 'available') assert.deepEqual(f.reads, ['view', 'available']);
      assert.deepEqual(f.rows, []);
      assert.deepEqual(f.calls, []);
      assert.deepEqual(f.manager.list().pending, []);
    }
  });
}

test('agent investigation proposal follows the live call at approval', async () => {
  const f = await agentFixture();
  const p = (await f.propose()).investigation;
  f.live = false;
  assert.equal((await approve(f, p)).status, 409);
  assert.equal(f.rows.at(-1).state, 'expired');
  assert.deepEqual(f.calls, []);
});

test('agent investigation proposal refuses unsafe or redaction-changing text', async () => {
  const f = await agentFixture();
  for (const request of ['', '   ', false, null, 'a'.repeat(2001), 'a\u202eb', 'a\nb', 'a\u2028b', 'a\u2029b', 'password=synthetic']) {
    assert.equal((await f.propose('build', { request, repository: 'demo' })).status, 400);
    assert.deepEqual(f.reads, []);
    assert.deepEqual(f.rows, []);
  }
  for (const method of ['logSafe', 'toModel']) {
    const redactor = { ...makeRedactor([]), [method]: value => value === 'marker' ? '[redacted]' : value };
    const f = await agentFixture({ redactor });
    assert.equal((await f.propose('build', { request: 'marker', repository: 'demo' })).status, 400);
    assert.deepEqual(f.reads, []);
    assert.deepEqual(f.rows, []);
  }
});

test('agent investigation proposal checks the bounded source and context', async () => {
  for (const [options, status] of [
    [{ available: () => false }, 403], [{ available: () => { throw Error(); } }, 503],
    [{ context: () => { throw Error(); } }, 503], [{ context: () => ({ error: true, repository_id: 2 }) }, 503],
    [{ context: () => ({ repository_id: 1 }) }, 503],
    ...['repo', 'test_command'].map(field => [{ context: id => ({ repository_id: id, repo: 'owner/demo', sha: SHA,
      test_command: null, [field]: 'unsafe\u2028here' }) }, 400]),
    [{ context: id => ({ repository_id: id, repo: {}, sha: SHA, test_command: null }) }, 400],
    [{ context: id => ({ repository_id: id, repo: 'owner/demo', sha: 'invalid', test_command: null }) }, 400],
  ]) {
    const f = await agentFixture(options);
    assert.equal((await f.propose()).status, status);
    if (options.available) assert.deepEqual(f.reads, ['view', 'available']);
    assert.deepEqual(f.rows, []);
  }
});

test('agent investigation proposal names one repository of the binding', async () => {
  for (const repository of [undefined, 'Demo', 'owner', 'demo', 'owner/demo', 'aifactory-demo']) {
    const f = await agentFixture({ binding: { ...binding, repositories: [...binding.repositories, { id: 3, path: 'other/demo' }] } });
    const { status, investigation } = await f.propose('build', { request: 'why', repository });
    const id = { 'owner/demo': 2, 'aifactory-demo': 1 }[repository];
    assert.equal(status, id ? 202 : 400);
    if (id) assert.equal(investigation.repository_id, id);
    else assert.deepEqual(f.reads, []);
  }
  const f = await agentFixture({ binding: { ...binding, repositories: binding.repositories.slice(0, 1) } });
  assert.equal((await f.propose('build', { request: 'why' })).investigation.repository_id, 1);
});

test('a CLI proposal keeps its origin and terms-only text, holds its slot and survives a restart', async () => {
  const f = await agentFixture();
  const email = 'owner@example.com';
  const made = await f.propose(email, { request: 'why tests fail', repository: 'demo' }, 1, undefined, { kind: 'cli', email });
  assert.equal(made.status, 202);
  const entry = f.manager.list().pending[0];
  assert.deepEqual([entry.origin, entry.proposed_by], [{ kind: 'cli', email }, 'CLI: ' + email]);
  assert.doesNotMatch(entry.approval_text, /why tests fail/);
  assert.ok(!f.calls.some((call) => call[0] === 'card')); // proposing writes nothing
  assert.equal((await f.manager.request('why demo', 'Caller')).status, 409); // a person's proposal is not replaced
  assert.equal(f.manager.list().pending[0].id, made.investigation.id);
  const restarted = setup({ record: { unfinishedInvestigations: () => [{ ...f.rows[0], state: 'starting', card_key: 'RF-1' }],
    append: async () => {} } });
  await restarted.manager.recover();
  const { active, history } = restarted.manager.list();
  assert.deepEqual([...active, ...history].map(i => i.origin)[0], { kind: 'cli', email });
});

test('agent investigation proposal yields to a spoken request at its claim point', async () => {
  const f = await agentFixture();
  const p = (await f.propose()).investigation;
  assert.equal((await f.manager.request('why', 'Caller')).status, 400);
  const context = f.target.view.investigationContext;
  f.target.view.investigationContext = () => ({ error: true });
  assert.equal((await f.manager.request('why demo', 'Caller')).status, 503);
  assert.equal(f.manager.list().pending[0].id, p.id);
  f.target.view.investigationContext = context;
  assert.equal((await f.manager.request('why demo', 'Caller')).status, 202);
  for (const item of [f.rows[1], f.events[1].investigation]) {
    assert.equal(item.id, p.id);
    assert.equal(item.state, 'expired');
    assert.equal(item.reason, 'replaced by a spoken request');
  }
  assert.equal((await approve(f, p)).status, 409);
});

test('agent investigation proposal keeps the slot when approval wins a spoken race', async () => {
  const f = await agentFixture();
  const p = (await f.propose()).investigation;
  const gate = deferred();
  f.target.view.investigationContext = () => gate.promise;
  const spoken = f.manager.request('why demo', 'Caller');
  await tick();
  assert.equal((await approve(f, p)).status, 200);
  gate.resolve({ ...f.context, repository_id: 2, repo: 'owner/demo' });
  assert.equal((await spoken).status, 409);
  const before = f.reads.length;
  assert.equal((await f.propose()).status, 409);
  assert.equal(f.reads.length, before);
});

test('agent investigation proposal is capped per call', async () => {
  const f = await agentFixture();
  for (const key of ['build', 'other']) {
    const p = (await f.propose(key)).investigation;
    const before = f.reads.length;
    assert.equal((await f.propose()).status, 409);
    assert.equal(f.reads.length, before);
    assert.equal((await rejectProposal(f, p)).status, 200);
  }
  const before = f.reads.length;
  assert.equal((await f.propose()).status, 409);
  assert.equal(f.reads.length, before);
  await f.manager.startCall(2, f.target);
  assert.equal((await f.propose('build', undefined, 2)).status, 202);
});

test('agent investigation proposal rechecks capacity after the context read', async () => {
  for (const blocker of ['pending', 'running', 'allowances']) {
    const gate = deferred();
    let first = true;
    const f = await agentFixture({ context: async id => {
      if (first) { first = false; await gate.promise; }
      return { ...f.context, repository_id: id, repo: 'owner/demo' };
    } });
    const delayed = f.propose();
    await until(() => !first);
    const p = (await f.propose('second')).investigation;
    if (blocker === 'running') await approve(f, p);
    if (blocker === 'allowances') {
      await rejectProposal(f, p);
      await rejectProposal(f, (await f.propose('third')).investigation);
    }
    gate.resolve();
    assert.equal((await delayed).status, 409);
    assert.equal(f.rows.filter(r => r.state === 'proposed').length, blocker === 'allowances' ? 2 : 1);
  }
});

test('agent investigation proposal keeps its origin after a restart', async () => {
  const f = await agentFixture();
  await f.propose();
  const restarted = setup({ unfinished: f.rows });
  await restarted.manager.recover();
  assert.deepEqual(restarted.entries[0].origin, { kind: 'mcp', key_name: 'build' });
  assert.deepEqual(restarted.events[0].investigation.origin, restarted.entries[0].origin);
});

test('agent investigation proposal stays private during a held or failed append', async () => {
  const held = holdAgentRows(), f = await agentFixture(held);
  for (let i = 0; i < 2; i++) {
    const result = f.propose();
    await until(() => held.gates.length > i);
    const row = f.rows[i];
    unpublished(f, row);
    assert.equal((await approve(f, row)).status, 409);
    assert.equal((await rejectProposal(f, row)).status, 409);
    assert.equal((await stop(f, row)).status, 409);
    held.gates[i].reject(Error('record unavailable'));
    assert.equal((await result).status, 500);
    unpublished(f, row);
  }
  assert.equal((await f.propose()).status, 409);
  assert.deepEqual(f.rows.map(r => r.state), ['proposed', 'proposed']);
});

test('agent investigation proposal follows the live call during append', async () => {
  for (const ending of ['offline', 'replaced', 'failed after replacement']) {
    const held = holdAgentRows(), f = await agentFixture(held);
    const result = f.propose();
    await until(() => held.gates.length === 1);
    const old = f.rows[0];
    let next;
    if (ending === 'offline') f.live = false;
    else {
      await f.manager.startCall(2, f.target);
      const proposed = f.propose('next', undefined, 2);
      await until(() => held.gates.length === 2);
      held.gates[1].resolve();
      next = (await proposed).investigation;
    }
    const failed = ending === 'failed after replacement';
    if (failed) held.gates[0].reject(Error('record unavailable'));
    else held.gates[0].resolve();
    assert.equal((await result).status, failed ? 500 : 409);
    unpublished(f, old);
    assert.equal((await approve(f, old)).status, 409);
    assert.deepEqual(f.rows.filter(r => r.id === old.id).map(r => r.state), failed ? ['proposed'] : ['proposed', 'expired']);
    if (next) {
      assert.equal(f.manager.list().pending[0].id, next.id);
      await rejectProposal(f, next);
      const second = f.propose('next', undefined, 2);
      await until(() => held.gates.length === 3);
      held.gates[2].resolve();
      assert.equal((await second).status, 202);
    }
  }
});

test('agent investigation proposal yields when spoken work owns the slot after append', async () => {
  for (const approved of [false, true]) {
    const held = holdAgentRows(), f = await agentFixture(held);
    const result = f.propose();
    await until(() => held.gates.length === 1);
    const spoken = await f.manager.request('why demo', 'Caller');
    assert.equal(spoken.status, 202);
    if (approved) await approve(f, spoken.investigation);
    held.gates[0].resolve();
    assert.equal((await result).status, 409);
    unpublished(f, f.rows[0]);
    assert.deepEqual(f.rows.filter(r => r.origin).map(r => r.state), ['proposed', 'expired']);
  }
});

test('agent investigation proposal may still become pending after a spoken proposal that claimed the slot was rejected', async () => {
  const held = holdAgentRows(), f = await agentFixture(held);
  const result = f.propose();
  await until(() => held.gates.length === 1);
  const spoken = await f.manager.request('why demo', 'Caller');
  assert.equal((await rejectProposal(f, spoken.investigation)).status, 200);
  held.gates[0].resolve();
  const { status, investigation: p } = await result;
  assert.equal(status, 202);
  assert.deepEqual(f.calls, []);
  assert.equal((await f.manager.approve(p.id, 'member@example.com', p.hash)).status, 403);
  assert.equal((await approve(f, p)).status, 200);
});

test('agent investigation proposal lets a second agent use the second allowance while the first append is in flight', async () => {
  for (const rejectFirst of [true, false]) {
    const held = holdAgentRows(), f = await agentFixture(held);
    const a = f.propose('a');
    await until(() => held.gates.length === 1);
    const b = f.propose('b');
    await until(() => held.gates.length === 2);
    assert.equal((await f.propose('c')).status, 409);
    held.gates[0].resolve();
    const first = await a;
    assert.equal(first.status, 202);
    if (rejectFirst) await rejectProposal(f, first.investigation);
    held.gates[1].resolve();
    const second = await b;
    assert.equal(second.status, rejectFirst ? 202 : 409);
    if (rejectFirst) await rejectProposal(f, second.investigation);
    else {
      unpublished(f, f.rows[1]);
      assert.deepEqual(f.rows.filter(r => r.origin.key_name === 'b').map(r => r.state), ['proposed', 'expired']);
      await rejectProposal(f, first.investigation);
    }
    assert.equal((await f.propose('c')).status, 409);
    assert.equal(f.rows.filter(r => r.state === 'proposed').length, 2);
  }
});

test('agent investigation proposal checks expiry after append and uses the remaining time', async () => {
  for (const remaining of [0, 1]) {
    const held = holdAgentRows(), f = await agentFixture(held);
    const result = f.propose();
    await until(() => held.gates.length === 1);
    const row = f.rows[0];
    f.clock.advance(Date.parse(row.expires_at) - f.clock.now() - remaining);
    held.gates[0].resolve();
    assert.equal((await result).status, remaining ? 202 : 409);
    if (remaining) {
      assert.equal(f.manager.list().pending[0].id, row.id);
      f.clock.advance(1);
      assert.deepEqual(f.manager.list().pending, []);
    } else unpublished(f, row);
    assert.deepEqual(f.rows.map(r => r.state), ['proposed', 'expired']);
  }
});

// #216: command runs
function fakeGrants() {
  const listeners = new Set();
  const g = { grant: { grant_id: 'g1', scope: 'tests' },
    check(ctx) { return g.grant && ctx.scope === 'tests' && g.grant.scope !== 'read' ? { ok: true, grant: g.grant } : { ok: false, reason: 'no-grant' }; },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit(state) { const { grant_id } = g.grant; g.grant = null; for (const fn of listeners) fn({ type: 'grant-updated', state, grant_id }, 's1'); } };
  return g;
}
const BINDING = { projectId: 'repo:7', repositories: [{ id: 7, path: 'owner/notes-api' }] };
async function commandCall(options = {}) {
  const grants = fakeGrants();
  const f = setup({ grants, elevated: true, rebind: async () => BINDING, ...options });
  await f.manager.recover();
  await f.manager.startCall(1, { binding: BINDING, isLive: () => true, view: f.readSource,
    grantCtx: { sessionId: 's1', linkHash: 'h1', projectId: 'repo:7' } });
  return { ...f, grants };
}
const propose = (f, over = {}, email = 'owner@example.com') => f.manager.requestCommand(email, { generation: 1, repository_id: 7, ...over });
async function proposed(f) { const result = await propose(f); assert.equal(result.status, 202, result.text); return result.investigation; }
async function runningCommand(f) { const p = await proposed(f); assert.equal((await approve(f, p)).status, 200); await until(() => f.manager.list().running?.state === 'running'); return p; }
const sent = (f) => f.calls.filter(([name]) => name === 'card' || name === 'investigate');
const done = (extra) => ({ state: 'done', pods_gone: true, report: { findings: 'QUOTED' }, usage: { run_tests: 1 }, ...extra });
const testRun = (tail) => [{ command: 'npm test', exit_code: 1, counts: { passed: 2, failed: 1, skipped: 0 }, ...(tail === undefined ? {} : { tail }) }];
const nextPoll = async (f) => { f.clock.advance(5000); for (let n = 0; n < 20; n++) await tick(); };

test('a command run is proposed, approved on the page and sent with one test call', async () => {
  const f = await commandCall();
  assert.deepEqual(f.manager.commandTargets(), [{ repository_id: 7, label: 'notes-api' }]);
  const p = await proposed(f);
  assert.equal(p.grant_id, 'g1');
  assert.equal(p.proposed_by, 'owner@example.com');
  assert.match(p.approval_text, /^Run `npm test` once in owner\/notes-api @ aaaaaaa, in a sandbox, under elevated access/);
  assert.equal((await approve(f, p)).status, 200);
  await until(() => f.calls.some(([name]) => name === 'investigate'));
  const body = f.calls.find(([name]) => name === 'investigate')[2];
  assert.equal(body.limits.test_calls, 1);
  assert.equal(body.test_command, 'npm test');
  assert.match(body.request, /Run the configured test command once/);
});

test('a command run is refused without the switch, grant, role, repository, command or capacity', async () => {
  const off = await commandCall({ elevated: false });
  assert.deepEqual(off.manager.commandTargets(), []);
  assert.equal((await propose(off)).status, 403);
  assert.deepEqual((await commandCall({ grants: null })).manager.commandTargets(), []);
  const f = await commandCall();
  assert.equal((await propose(f, {}, 'member@example.com')).status, 403);
  assert.equal((await propose(f, { generation: 2 })).status, 409);
  assert.equal((await propose(f, { repository_id: 8 })).status, 400);
  assert.equal((await propose(f, { repository_id: '7' })).status, 400);
  for (const grant of [null, { grant_id: 'g1', scope: 'read' }]) {
    f.grants.grant = grant;
    assert.deepEqual(await propose(f), { status: 409, text: 'Needs elevation' });
  }
  f.grants.grant = { grant_id: 'g1', scope: 'tests' };
  const p = await proposed(f);
  assert.equal((await propose(f)).status, 409);
  assert.equal(f.manager.list().pending[0].id, p.id, 'a pending proposal is never replaced');
  assert.equal((await f.manager.approve(p.id, 'owner@example.com', p.hash, 'cli')).status, 403);
  f.grants.grant = { grant_id: 'g2', scope: 'tests' };
  assert.equal((await approve(f, p)).status, 409, 'another grant id');
  assert.deepEqual(sent(f), []);
  assert.equal((await propose(await commandCall({ available: false }))).status, 403);
  const none = await commandCall({ context: () => ({ repository_id: 7, repo: 'owner/notes-api', sha: SHA, test_command: null }) });
  assert.deepEqual(await propose(none), { status: 409, text: 'No test command is configured for this repository.' });
  const unsafe = await commandCall({ context: () => ({ repository_id: 7, repo: 'owner/notes-api', sha: SHA, test_command: 'npm test\u202e' }) });
  assert.equal((await propose(unsafe)).status, 400);
  const wrong = await commandCall({ context: () => ({ repository_id: 9, repo: 'owner/notes-api', sha: SHA, test_command: 'npm test' }) });
  assert.equal((await propose(wrong)).status, 503);
  const unbound = setup({ grants: fakeGrants(), elevated: true });
  await unbound.manager.recover();
  await unbound.manager.startCall(1, { isLive: () => true });
  assert.deepEqual(unbound.manager.commandTargets(), []);
  assert.equal((await propose(unbound)).status, 400);
});

test('a grant that stops matching with no event refuses approval and the send', async () => {
  const f = await commandCall();
  const p = await proposed(f);
  f.grants.grant = null;
  assert.equal((await approve(f, p)).status, 409);
  assert.equal(f.manager.list().active.length, 0);
  assert.deepEqual(sent(f), []);
  const gate = deferred();
  const g = await commandCall({ investigateGate: () => gate.promise });
  await approve(g, await proposed(g));
  await until(() => g.calls.some(([name]) => name === 'card'));
  g.grants.grant = null;
  gate.resolve();
  await until(() => !g.manager.list().running);
  assert.equal(g.calls.some(([name]) => name === 'investigate'), false);
});

for (const state of ['revoked', 'expired', 'ended']) {
  test(`a grant ${state} ends the pending, sending and running command run`, async () => {
    const f = await commandCall();
    const p = await proposed(f);
    f.grants.emit(state);
    assert.equal(f.manager.list().pending.length, 0);
    assert.equal(f.entries.at(-1).reason, `grant-${state}`);
    assert.equal((await approve(f, p)).status, 409);
    const gate = deferred();
    const g = await commandCall({ investigateGate: () => gate.promise });
    await approve(g, await proposed(g));
    await until(() => g.calls.some(([name]) => name === 'card'));
    g.grants.emit(state);
    gate.resolve();
    for (let n = 0; n < 20; n++) await tick();
    assert.equal(g.calls.some(([name]) => name === 'investigate'), false);
    assert.equal(g.manager.list().running, null);
    assert.equal(g.entries.at(-1).reason, `grant-${state}`);
    const r = await commandCall();
    await runningCommand(r);
    r.grants.emit(state);
    await until(() => r.calls.some(([name]) => name === 'stop'));
  });
}

test('a grant revoke or call end during a proposal wait leaves no pending command', async () => {
  for (const wait of ['context', 'append']) {
    for (const lose of [(f) => f.grants.emit('revoked'), (f) => f.manager.endCall()]) {
      const gate = deferred(); let reached = false;
      const hold = async (value) => { reached = true; await gate.promise; return value; };
      const f = await commandCall(wait === 'context'
        ? { context: () => hold({ repository_id: 7, repo: 'owner/notes-api', sha: SHA, test_command: 'npm test' }) }
        : { append: (row) => row.state === 'proposed' ? hold() : undefined });
      const result = propose(f);
      await until(() => reached);
      lose(f);
      gate.resolve();
      assert.equal((await result).status, 409, wait);
      assert.deepEqual(f.manager.list().pending, [], wait);
    }
  }
  // the same after investigateAvailable() and when the context read fails
  for (const over of ['available', 'context']) {
    let f;
    const lose = () => f.grants.emit('revoked');
    f = await commandCall(over === 'context' ? { context: () => { lose(); throw new Error('read failed'); } } : {});
    if (over === 'available') f.readSource.investigateAvailable = async () => { lose(); return false; };
    assert.deepEqual(await propose(f), { status: 409, text: 'Needs elevation' }, over);
  }
});

test('a grant revoke leaves a spoken investigation alone, pending or running', async () => {
  const spoken = async () => {
    const grants = fakeGrants(), f = setup({ grants, elevated: true });
    return { ...f, grants, p: await ready(f) };
  };
  const waiting = await spoken();
  waiting.grants.emit('revoked');
  assert.equal(waiting.manager.list().pending[0].id, waiting.p.id);
  const f = await spoken();
  await approve(f, f.p);
  await until(() => f.manager.list().running?.state === 'running');
  f.grants.emit('revoked');
  for (let n = 0; n < 20; n++) await tick();
  assert.equal(f.manager.list().running.state, 'running');
  assert.equal(f.calls.some(([name]) => name === 'stop'), false);
});

test('news that a grant was given ends nothing', async () => {
  const f = await commandCall(), p = await proposed(f), { grant } = f.grants;
  f.grants.emit('granted');
  f.grants.grant = grant;
  assert.equal(f.manager.list().pending[0].id, p.id);
});

test('a command is not proposed on a dead call or beside a running one', async () => {
  const grants = fakeGrants(), dead = setup({ grants, elevated: true });
  await dead.manager.recover();
  await dead.manager.startCall(1, { binding: BINDING, isLive: () => false, view: dead.readSource,
    grantCtx: { sessionId: 's1', linkHash: 'h1', projectId: 'repo:7' } });
  assert.deepEqual(await propose(dead), { status: 409, text: 'The call has ended.' });
  const f = await commandCall();
  await runningCommand(f);
  assert.deepEqual(await propose(f), { status: 409, text: 'An investigation is already pending or in progress.' });
});

test('command_started stays true, and a cut tail with no newline is dropped whole', async () => {
  let current = { state: 'running', pods_gone: false, tests: null, usage: { run_tests: 1 } };
  const f = await commandCall({ state: () => current });
  await runningCommand(f);
  await nextPoll(f);
  current = done({ tests: testRun('y'.repeat(200001)), usage: { run_tests: 0 } });
  await nextPoll(f);
  assert.equal(f.entries.at(-1).command_started, true);
  const item = f.manager.list().history.at(-1);
  assert.equal(item.state, 'completed');
  assert.equal('output' in item, false);
});

test('the command output is redacted before it is capped', async () => {
  let current = { state: 'running', pods_gone: false, tests: null };
  const f = await commandCall({ state: () => current });
  await runningCommand(f);
  const value = 'SyntheticSecretValue', end = `${'z '.repeat(49)}z\n`.repeat(199);
  // the last 20,000 characters start in the middle of the value
  const tail = `${'a\n'.repeat(100)}password=${value}\n${'b '.repeat(50).slice(0, 20000 - end.length - 12)}\n${end}`;
  assert.ok(tail.slice(-20000).startsWith(value.slice(-10)));
  current = done({ tests: testRun(tail) });
  await nextPoll(f);
  const { output } = f.manager.list().history.at(-1);
  assert.equal(output.length, 20000);
  assert.doesNotMatch(output, /SecretValue|Value\n/);
});

test('record rows carry the grant and exit code, never the output; the newest output is redacted and capped', async () => {
  let current = { state: 'running', pods_gone: false, tests: null };
  const f = await commandCall({ state: () => current });
  await runningCommand(f);
  current = done({ tests: testRun(`${'x'.repeat(3_000_000)}\nTAILTEXT password=hunter2\nlast line`) });
  await nextPoll(f);
  const item = f.manager.list().history.at(-1);
  assert.equal(item.state, 'completed');
  assert.ok(item.output.length <= 20000);
  assert.match(item.output, /TAILTEXT[\s\S]*last line$/);
  assert.doesNotMatch(item.output, /hunter2|xxxx/);
  assert.equal(f.events.filter((e) => e.type === 'investigation-updated').at(-1).investigation.output, item.output);
  assert.deepEqual(item.test_sentences, ['npm test: 2 passed, 1 failed, 0 skipped.']);
  const last = f.entries.at(-1);
  assert.equal(last.grant_id, 'g1');
  assert.equal(last.approved_by, 'owner@example.com');
  assert.equal(last.tests[0].exit_code, 1);
  assert.doesNotMatch(JSON.stringify(f.entries), /TAILTEXT|last line|"output"/);
  assert.equal(f.calls.some(([name]) => name === 'brain'), false);
  current = { state: 'running', pods_gone: false, tests: null };
  await runningCommand(f);
  current = done({ tests: testRun('second') });
  await nextPoll(f);
  assert.deepEqual(f.manager.list().history.filter((entry) => entry.output).map((entry) => entry.output), ['second']);
});

test('a command run result without a tail completes', async () => {
  let current = { state: 'running', pods_gone: false, tests: null };
  const f = await commandCall({ state: () => current });
  await runningCommand(f);
  current = done({ tests: testRun() });
  await nextPoll(f);
  const item = f.manager.list().history.at(-1);
  assert.equal(item.state, 'completed');
  assert.equal('output' in item, false);
});

for (const [calls, started, sentence] of [[1, true, 'The command was started; no result was captured.'],
  [0, false, 'No tests were run.'], [undefined, undefined, 'I could not tell whether the command ran.']]) {
  test(`revoke with run_tests ${calls} and no result says so`, async () => {
    let gone = false;
    const f = await commandCall({ state: () => ({ state: gone ? 'stopped' : 'running', pods_gone: gone, tests: null,
      ...(calls === undefined ? {} : { usage: { run_tests: calls } }) }), stop: () => { gone = true; return {}; } });
    await runningCommand(f);
    f.grants.emit('revoked');
    await until(() => !f.manager.list().running);
    const last = f.entries.at(-1);
    assert.equal(last.state, 'stopped');
    assert.equal(last.command_started, started);
    assert.deepEqual(f.manager.list().history.at(-1).test_sentences, [sentence]);
  });
}

test('recovery keeps grant_id on the stopping and final rows', async () => {
  const first = await commandCall();
  await runningCommand(first);
  const item = first.entries.at(-1);
  const f = setup({ unfinished: [item], state: () => ({ state: 'stopped', pods_gone: true, tests: null }) });
  await f.manager.recover();
  assert.deepEqual(f.entries.map((entry) => [entry.state, entry.grant_id]), [['stopping', 'g1'], ['stopped', 'g1']]);
});

test('nested counts are read for any run, and a spoken run gets no grant or output', async () => {
  let current = { state: 'running', pods_gone: false, tests: null };
  const f = setup({ state: () => current });
  const p = await ready(f);
  await approve(f, p);
  await until(() => f.manager.list().running?.state === 'running');
  current = done({ tests: testRun('TAILTEXT') });
  await nextPoll(f);
  const item = f.manager.list().history.at(-1);
  assert.deepEqual(item.test_sentences, ['npm test: 2 passed, 1 failed, 0 skipped.']);
  for (const key of ['grant_id', 'output', 'command_started']) assert.equal(key in item, false, key);
  await until(() => f.calls.some(([name]) => name === 'brain'));
});
