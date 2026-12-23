'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRedactor } = require('@rfactory/core/src/redact.js');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { createShareManager } = require('../shares.js');

const KEY = 'cfk_abcdefghijklmnopqrstuvwx';
const BOARD_MARKER = 'board-only-marker';
const deferred = () => { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };
const tick = () => new Promise((resolve) => setImmediate(resolve));
async function until(fn) { for (let i = 0; i < 30 && !fn(); i++) await tick(); assert.ok(fn(), 'condition was not reached'); }

function setup(options = {}) {
  const timers = new Map();
  let nextTimer = 0;
  const clock = { t: Date.parse('2026-11-17T12:00:00Z'), now() { return this.t; },
    setTimeout(fn, ms) { const id = ++nextTimer; timers.set(id, { fn, at: this.t + ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    advance(ms) { this.t += ms; for (const [id, timer] of [...timers]) if (timer.at <= this.t) { timers.delete(id); timer.fn(); } } };
  const calls = [], entries = [], events = [];
  let event;
  const desktop = { onEvent(fn) { event = fn; return () => { event = undefined; }; },
    openView: async (...args) => { calls.push(['openView', ...args]); if (options.openView) await options.openView(...args); },
    startShare: async (...args) => { calls.push(['startShare', ...args]); if (options.startShare) await options.startShare(...args); },
    updateView: async (...args) => { calls.push(['updateView', ...args]); },
    stopShare: async (...args) => { calls.push(['stopShare', ...args]); if (options.stopShare) await options.stopShare(...args); },
    closeView: async (...args) => { calls.push(['closeView', ...args]); return options.closeView ? options.closeView(...args) : 'closed'; },
    destroy: async (...args) => { calls.push(['destroy', ...args]); } };
  const redactor = makeRedactor([KEY]);
  const record = { append: async (item) => { await options.append?.(item); entries.push(redactor.logSafe(item)); }, unfinishedShares: () => options.unfinishedShares || [] };
  const board = options.board || (async () => ({ project: 'Factory', at: new Date(clock.now()).toISOString(), cards: [{ title: BOARD_MARKER }] }));
  const manager = createShareManager({ board, record, redactor, clock, scope: { shares_enabled: true, name: 'Factory', ...options.scope }, source: options.source, rebind: options.rebind,
    approvers: loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com,member@example.com', RFACTORY_APPROVERS: 'owner@example.com' }), enabled: true });
  manager.subscribe((value) => events.push(value));
  return { manager, clock, desktop, calls, entries, events, emit: (...args) => event?.(...args) };
}
async function proposed(f) { const result = await f.manager.request('show board', 'Caller'); assert.equal(result.status, 202); return result.share; }
async function ready(f) { await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop }); return proposed(f); }
const approve = (f, p, email = 'owner@example.com', hash = p.hash) => f.manager.approve(p.id, email, hash);

test('owner and hash gate approval; allowlisted member can Stop; consent text is exact', async () => {
  const f = setup(); const p = await ready(f);
  assert.equal(f.manager.list().pending[0].approval_text, 'Share the live CFactory board of Factory, refreshed every 30 seconds.');
  assert.equal((await approve(f, p, 'member@example.com')).status, 403);
  assert.equal((await approve(f, p, 'owner@example.com', 'bad')).status, 409);
  assert.equal((await f.manager.reject(p.id, 'member@example.com', p.hash)).status, 403);
  const approval = await approve(f, p);
  assert.equal(approval.status, 200);
  assert.match(approval.text, /approved|starting/i);
  await until(() => f.entries.some((x) => x.state === 'running'));
  assert.equal((await f.manager.stop(' MEMBER@example.com ', p.id, 'cli')).status, 200);
  assert.equal(f.entries.at(-1).state, 'stopped');
  const row = f.entries.at(-1);
  assert.deepEqual([row.stopped_by, row.source, row.decision, row.id, row.hash],
    ['member@example.com', 'cli', 'stop', p.id, p.hash]);
  assert.equal((await f.manager.stop('outsider@example.com')).status, 403);
  assert.equal(f.calls.filter((c) => c[0] === 'openView').length, 1);
  assert.ok(!JSON.stringify(f.entries).includes(KEY));
  assert.ok(!JSON.stringify(f.events).includes(KEY));
  assert.ok(!JSON.stringify(f.entries).includes(BOARD_MARKER));
  assert.ok(!JSON.stringify(f.events).includes(BOARD_MARKER));
});

test('proposal expires at ten minutes; a running share stops at thirty minutes', async () => {
  const f = setup(); const p = await ready(f);
  f.clock.advance(10 * 60 * 1000); await tick();
  assert.equal(f.entries.at(-1).state, 'expired');
  assert.equal((await approve(f, p)).status, 409);
  const next = await proposed(f); await approve(f, next);
  await until(() => f.entries.some((x) => x.id === next.id && x.state === 'running'));
  f.clock.advance(30 * 60 * 1000);
  await until(() => f.entries.at(-1).state === 'stopped');
  assert.equal(f.entries.at(-1).reason, 'lifetime');
  assert.equal(f.entries.at(-1).decision, undefined);
});

test('legacy stop closes the live share while pending stop audit is blocked', async () => {
  const gate = deferred();
  const f = setup({ append: async (row) => {
    if (row.state === 'expired') { await gate.promise; throw new Error('disk full'); }
  } });
  const p = await ready(f);
  await f.manager.approve(p.id, ' OWNER@example.com ', p.hash, 'cli');
  const approval = f.entries.find((row) => row.state === 'approved');
  assert.deepEqual([approval.decision, approval.source, approval.approved_by], ['approve', 'cli', 'owner@example.com']);
  await until(() => f.entries.at(-1).state === 'running');
  await proposed(f);
  const stopping = f.manager.stop('member@example.com', undefined, 'page');
  await until(() => f.calls.some(([effect]) => effect === 'closeView'));
  gate.resolve();
  assert.deepEqual(await stopping, { status: 500, text: 'Stopped sharing. The stop could not be recorded.' });
  assert.equal(f.calls.filter(([effect]) => effect === 'stopShare').length, 1);
});

test('legacy page stop expires the replacement while the active viewer is already closing', async () => {
  const gate = deferred();
  const f = setup({ closeView: () => gate.promise });
  const active = await ready(f);
  await approve(f, active);
  await until(() => f.entries.at(-1).state === 'running');
  const replacement = await proposed(f);
  const closing = f.manager.close(active.id);
  await until(() => f.calls.some(([effect]) => effect === 'closeView'));
  const stopping = f.manager.stop('member@example.com');
  gate.resolve('closed');
  await closing;
  assert.equal((await stopping).status, 200);
  assert.deepEqual(f.manager.list(true).pending, []);
  const row = f.entries.find((r) => r.id === replacement.id && r.state === 'expired');
  assert.deepEqual([row.decision, row.source, row.stopped_by], ['stop', 'page', 'member@example.com']);
  assert.equal(f.calls.filter(([effect]) => effect === 'closeView').length, 1);
});

test('a proposal still being recorded is hidden from the page list but visible to the decision guard', async () => {
  const gate = deferred();
  const f = setup({ append: (row) => row.state === 'proposed' && gate.promise });
  await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop, projectId: 'project-a' });
  const request = f.manager.request('show board', 'Caller');
  await until(() => f.manager.list(true).pending.length === 1);
  assert.deepEqual(f.manager.list().pending, []);
  assert.equal(f.manager.list(true).pending[0].project_id, 'project-a'); // a Stop from another project is refused
  gate.resolve();
  assert.equal((await request).status, 202);
});

// A proposal is decidable only once its row is recorded (#112), so the deadline is checked on a recorded one.
test('share rejection checks the deadline before the expiry timer has fired', async () => {
  const f = setup(); const proposal = await ready(f);
  f.clock.t = Date.parse(proposal.expires_at); // past the deadline; the timer has not run
  const rejection = f.manager.reject(proposal.id, 'owner@example.com', proposal.hash, 'cli');
  assert.deepEqual(await rejection, { status: 409, text: 'This share has expired.' });
  assert.ok(f.entries.some((row) => row.id === proposal.id && row.state === 'expired'));
  assert.ok(!f.entries.some((row) => row.state === 'rejected'));
});

test('share rejection records the source and claims the proposal during append', async () => {
  const gate = deferred();
  const f = setup({ append: (row) => row.state === 'rejected' && gate.promise });
  const p = await ready(f);
  const rejection = f.manager.reject(p.id, ' OWNER@example.com ', p.hash, 'cli');
  assert.equal((await approve(f, p)).status, 409);
  gate.resolve();
  assert.equal((await rejection).status, 200);
  const row = f.entries.at(-1);
  assert.deepEqual([row.decision, row.source, row.rejected_by], ['reject', 'cli', 'owner@example.com']);
  assert.equal(f.calls.length, 0);
});

test('blocked replacement approval keeps both targets visible and the original share stoppable', async () => {
  const gate = deferred();
  let replacement;
  const f = setup({ append: async (row) => {
    if (row.id === replacement?.id && row.state === 'approved') { await gate.promise; throw new Error('disk full'); }
  } });
  await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop, projectId: 'project-a' });
  const old = await proposed(f); await approve(f, old);
  await until(() => f.entries.at(-1).state === 'running');
  replacement = await proposed(f);
  const approving = f.manager.approve(replacement.id, 'owner@example.com', replacement.hash, 'cli');
  assert.deepEqual(f.manager.list(true).active.map((e) => [e.id, e.project_id]), [[replacement.id, 'project-a']]); // the successor (#112) keeps its project for the decision guard
  assert.equal(f.manager.list(true).running.id, old.id);
  assert.equal((await f.manager.stop('member@example.com', old.id, 'cli')).status, 200);
  gate.resolve();
  assert.equal((await approving).status, 500);
  assert.equal(f.calls.filter(([effect]) => effect === 'openView').length, 1);
  assert.equal(f.calls.filter(([effect]) => effect === 'stopShare').length, 1);
});

test('a failed running share stop append reports the physical close outcome', async () => {
  const gate = deferred();
  const f = setup({ append: async (row) => {
    if (row.decision === 'stop') { await gate.promise; throw new Error('disk full'); }
  } });
  const p = await ready(f); await approve(f, p);
  await until(() => f.entries.at(-1).state === 'running');
  const stopping = f.manager.stop('member@example.com', p.id, 'cli');
  assert.equal((await f.manager.stop('owner@example.com', p.id, 'page')).status, 409);
  await until(() => f.manager.list().running === null);
  await f.manager.endCall();
  gate.resolve();
  assert.deepEqual(await stopping,
    { status: 500, text: 'Stopped sharing. The stop could not be recorded.' });
  assert.equal(f.calls.filter(([effect]) => effect === 'closeView').length, 1);
  assert.equal(f.manager.list().running, null);
});

test('expired pending shares remain available for project ownership checks', async () => {
  const f = setup(); const p = await ready(f);
  f.clock.t = Date.parse(p.expires_at);
  assert.deepEqual(f.manager.list().pending, []);
  assert.equal(f.manager.list(true).pending[0].id, p.id);
});

test('concurrent approvals claim one share before awaiting work', async () => {
  const gate = deferred(); const f = setup({ board: () => gate.promise }); const p = await ready(f);
  const first = approve(f, p), second = approve(f, p);
  assert.equal((await second).status, 409);
  assert.equal((await first).status, 200);
  gate.resolve({ at: 'now', cards: [] });
  await until(() => f.entries.some((x) => x.state === 'running'));
  assert.equal(f.calls.filter((c) => c[0] === 'openView').length, 1);
});

for (const stage of ['board', 'openView', 'startShare']) {
  for (const cancel of ['stop', 'expiry', 'call end', 'replacement']) {
    test(`${cancel} during delayed ${stage} never runs and cleans the original desktop`, async () => {
      const gate = deferred();
      let reached = false;
      const f = setup({ [stage]: () => { reached = true; return gate.promise; } });
      const p = await ready(f); await approve(f, p);
      await until(() => reached);
      if (cancel === 'stop') await f.manager.stop('member@example.com');
      if (cancel === 'expiry') { f.clock.advance(10 * 60 * 1000); await until(() => f.entries.some((x) => x.id === p.id && x.state === 'stopped')); }
      if (cancel === 'call end') await f.manager.endCall();
      if (cancel === 'replacement') {
        const next = await proposed(f);
        const replacement = approve(f, next);
        await until(() => f.entries.some((x) => x.id === p.id && x.state === 'stopped'));
        await replacement;
      }
      gate.resolve({ at: 'now', cards: [] }); await tick(); await tick();
      assert.ok(!f.entries.some((x) => x.id === p.id && x.state === 'running'));
      // before openView nothing reached the desktop, so nothing is stopped or closed; after it, exactly once each;
      // never a destroy (review P1: closing a view that was never opened, or twice, destroyed the desktop)
      const stops = f.calls.filter((x) => x[0] === 'stopShare' && x[1] === p.id).length;
      const closes = f.calls.filter((x) => x[0] === 'closeView' && x[1] === p.id).length;
      assert.deepEqual([stops, closes], stage === 'board' ? [0, 0] : [1, 1]);
      assert.ok(!f.calls.some((x) => x[0] === 'destroy'));
      if (cancel !== 'replacement') assert.equal(f.manager.list().running, null);
      await f.manager.endCall();
    });
  }
}

test('Stop during openView closes the view once and never destroys the desktop', async () => {
  const gate = deferred(); const f = setup({ openView: () => gate.promise }); const p = await ready(f);
  await approve(f, p); await until(() => f.calls.some((x) => x[0] === 'openView'));
  await f.manager.stop('member@example.com');
  gate.resolve(); await new Promise((r) => setTimeout(r, 20));
  assert.equal(f.calls.filter((x) => x[0] === 'closeView').length, 1); // a second close timed out on the real guest (review P1)
  assert.ok(!f.calls.some((x) => x[0] === 'destroy'));
  assert.ok(!f.entries.some((x) => x.state === 'running'));
});

test('Stop during the board read sends nothing to the desktop and never destroys it', async () => {
  const gate = deferred(); const f = setup({ board: () => gate.promise }); const p = await ready(f);
  await approve(f, p); await new Promise((r) => setTimeout(r, 10));
  const r = await f.manager.stop('member@example.com');
  assert.equal(r.status, 200);
  gate.resolve({ project: 'Factory', at: new Date().toISOString(), cards: [] }); await new Promise((r2) => setTimeout(r2, 20));
  assert.deepEqual(f.calls.map((x) => x[0]).filter((n) => n !== 'onEvent'), []);
  assert.ok(f.entries.some((x) => x.state === 'stopped'));
});

test('a failed board read is unavailable, sends nothing to the desktop and never destroys it', async () => {
  const f = setup({ board: async () => { throw new Error('cfactory down'); } }); const p = await ready(f);
  await approve(f, p); await until(() => f.entries.some((x) => x.state === 'failed'));
  assert.ok(!f.calls.some((x) => ['openView', 'stopShare', 'closeView', 'destroy'].includes(x[0])));
});

test('stopShare rejection still closes; two close timeouts destroy and fail', async () => {
  const f = setup({ stopShare: async () => { throw new Error('capture'); }, closeView: async () => 'timeout' });
  const p = await ready(f); await approve(f, p); await until(() => f.entries.some((x) => x.state === 'running'));
  await f.manager.stop('member@example.com');
  assert.equal(f.calls.filter((x) => x[0] === 'closeView').length, 2);
  assert.deepEqual(f.calls.find((x) => x[0] === 'destroy'), ['destroy', 'close-timeout']);
  assert.equal(f.entries.at(-1).state, 'failed');
});

test('failed open records and shows the reason without running', async () => {
  const f = setup({ openView: async () => { throw new Error('viewer refused'); } });
  const p = await ready(f); await approve(f, p);
  await until(() => f.entries.some((x) => x.id === p.id && x.state === 'failed'));
  assert.ok(!f.entries.some((x) => x.state === 'running'));
  assert.equal(f.entries.at(-1).reason, 'viewer refused');
  assert.ok(f.events.some((x) => x.type === 'share-unavailable' && x.share.reason === 'viewer refused'));
});

test('replacement waits for close acknowledgement', async () => {
  const gate = deferred(); const f = setup({ closeView: () => gate.promise });
  const p = await ready(f); await approve(f, p); await until(() => f.entries.some((x) => x.state === 'running'));
  const next = await proposed(f); const replacement = approve(f, next);
  await until(() => f.calls.some((x) => x[0] === 'closeView'));
  assert.equal(f.calls.filter((x) => x[0] === 'openView').length, 1);
  gate.resolve('closed'); await replacement;
  await until(() => f.calls.filter((x) => x[0] === 'openView').length === 2);
});

test('desktop events stop with reasons', async () => {
  for (const type of ['share-target-changed', 'desktop-gone']) {
    const f = setup(); const p = await ready(f); await approve(f, p);
    await until(() => f.entries.some((x) => x.state === 'running'));
    f.emit({ type, shareId: p.id });
    await until(() => f.entries.at(-1).state === 'stopped');
    assert.equal(f.entries.at(-1).reason, type);
  }
});

test('refresh uses one read at a time and keeps the last frame stale on failure', async () => {
  const gate = deferred(); let count = 0;
  const f = setup({ board: () => ++count === 1 ? Promise.resolve({ at: 'first', cards: [] }) : gate.promise });
  const p = await ready(f); await approve(f, p); await until(() => f.entries.some((x) => x.state === 'running'));
  f.clock.advance(30 * 1000); await tick();
  f.clock.advance(30 * 1000); await tick();
  assert.equal(count, 2);
  gate.resolve(Promise.reject(new Error('read failed')));
  await until(() => f.calls.some((x) => x[0] === 'updateView' && x[3]?.stale === true && !('stale' in x[2])));
  assert.equal(f.calls.find((x) => x[0] === 'updateView')[2].at, 'first');
  assert.ok(!JSON.stringify(f.events).includes('cards'));
  await f.manager.endCall();
});

test('recover stops only unfinished shares after restart', async () => {
  const f = setup({ unfinishedShares: [{ id: 'old', kind: 'share', state: 'running' }] });
  await f.manager.recover();
  assert.deepEqual(f.entries.at(-1), { id: 'old', kind: 'share', state: 'stopped', reason: 'restart' });
});

test('approved log share needs no proposal and is refused while a board is running', async () => {
  const f = setup(); const p = await ready(f); await approve(f, p);
  await until(() => f.entries.some((x) => x.state === 'running'));
  const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: ['ok'] });
  assert.equal((await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' })).status, 409);
  await f.manager.stop('owner@example.com');
  assert.equal((await f.manager.openFor('member@example.com', { view: 'log', provider, title: 'Log' })).status, 403);
  assert.equal((await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' })).status, 200);
  await until(() => f.entries.at(-1).state === 'running');
  assert.equal(f.calls.findLast((c) => c[0] === 'openView')[4], 'log');
  assert.equal((await f.manager.request('show board', 'Caller')).status, 409);
  await f.manager.stop('owner@example.com');
  assert.equal((await f.manager.request('show board', 'Caller')).status, 202);
});

test('log provider redacts the whole raw window across polls before the 200-line cut', async () => {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop });
  let poll = 0;
  const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(),
    lines: ++poll === 1 ? [...Array(199).fill('test passed'), 'AKIA1234567890ABCDEF', '-----BEGIN RSA PRIVATE KEY-----'] :
      ['private data', '-----END RSA PRIVATE KEY-----', `eyJhbGciOiJIUzI1NiJ9.${'a'.repeat(40)}.${'b'.repeat(40)}`, 'a'.repeat(44)] });
  assert.equal((await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' })).status, 200);
  await until(() => f.entries.at(-1).state === 'running');
  f.clock.advance(5000);
  await until(() => f.calls.some((c) => c[0] === 'updateView'));
  const lines = f.calls.find((c) => c[0] === 'updateView')[2].lines;
  const shown = lines.join('\n');
  assert.ok(lines.length <= 200);
  assert.match(shown, /test passed/);
  for (const secret of ['AKIA', '90ABCDEF', 'PRIVATE KEY', 'eyJhbGci', 'a'.repeat(44)]) assert.ok(!shown.includes(secret), secret);
  assert.ok(!JSON.stringify(f.entries).includes('private data'));
  await f.manager.stop('owner@example.com');
});

test('a failing first log read keeps a stale log share and retries on the refresh loop', async () => {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop });
  let reads = 0;
  const provider = async () => { if (++reads === 1) throw new Error('log read failed');
    return { repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: ['later'] }; };
  await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log', initial: { repo: 'notes-api', sha: 'a'.repeat(40) } });
  await until(() => f.entries.at(-1).state === 'running');
  const opened = f.calls.find((c) => c[0] === 'openView')[3];
  assert.deepEqual([opened.lines, opened.stale], [[], true]);
  f.clock.advance(5000);
  await until(() => f.calls.some((c) => c[0] === 'updateView'));
  assert.deepEqual(f.calls.find((c) => c[0] === 'updateView')[2].lines, ['later']);
});

test('close(id) ends only that share and leaves a pending board proposal', async () => {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop });
  const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: [] });
  const { share } = await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' });
  await until(() => f.entries.at(-1).state === 'running');
  await f.manager.stop('owner@example.com');
  const second = await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' });
  await until(() => f.entries.at(-1).state === 'running');
  await f.manager.close(share.id);
  assert.equal(f.manager.list().running.id, second.share.id);
  await f.manager.stop('owner@example.com');
  const third = await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' });
  await until(() => f.entries.at(-1).state === 'running');
  f.manager.list(); await f.manager.close(third.share.id);
  assert.equal(f.manager.list().running, null);
  const board = await proposed(f);
  await f.manager.close(third.share.id);
  assert.equal(f.manager.list().pending[0].id, board.id);
});

test('a private key stays hidden after its BEGIN leaves the log buffer, until its matching END leaves too', async () => {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop });
  const body = (count) => Array(count).fill('private data');
  const ok = (count) => Array(count).fill('test passed');
  const batches = [
    ['-----BEGIN RSA PRIVATE KEY-----', ...body(450)], // one poll over 400 lines drops BEGIN at once
    body(10),
    ['-----END CERTIFICATE-----', ...body(5)],
    body(420), // the mismatched END leaves the buffer
    ['-----END RSA PRIVATE KEY-----', 'benign after', ...ok(10)],
    ok(388), // END is the oldest line still buffered
    ok(1), // END leaves
  ];
  const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: batches.shift() });
  await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' });
  await until(() => f.entries.at(-1).state === 'running');
  const updates = () => f.calls.filter((c) => c[0] === 'updateView');
  const poll = async () => {
    const count = updates().length;
    await tick(); f.clock.advance(5000);
    await until(() => updates().length > count);
    return updates().at(-1)[2].lines;
  };
  const hidden = (lines) => assert.deepEqual(lines, Array(200).fill('[redacted]'));
  hidden(f.calls.find((c) => c[0] === 'openView')[3].lines);
  for (let i = 0; i < 3; i++) hidden(await poll());
  assert.deepEqual((await poll()).slice(-12), ['[redacted]', 'benign after', ...ok(10)]);
  assert.deepEqual(await poll(), ok(200));
  assert.deepEqual(await poll(), ok(200));
  await f.manager.stop('owner@example.com');
});

async function logFrames(batches) {
  const f = setup(); await f.manager.recover(); await f.manager.startCall(1, { desktop: f.desktop });
  let batch = 0;
  const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: batches[batch++] });
  assert.equal((await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' })).status, 200);
  await until(() => f.entries.at(-1).state === 'running');
  const frames = [f.calls.find((c) => c[0] === 'openView')[3].lines];
  const updates = () => f.calls.filter((c) => c[0] === 'updateView');
  while (frames.length < batches.length) {
    await tick(); f.clock.advance(5000);
    await until(() => updates().length === frames.length);
    frames.push(updates().at(-1)[2].lines);
  }
  await f.manager.stop('owner@example.com');
  return frames;
}

test('#139 (a) the first visible line stays masked when the opening batch evicts the seed', async () => {
  const [frame] = await logFrames([['f'.repeat(80), ...Array(200).fill('ab~'.repeat(14)),
    'shortpayload', ...Array(199).fill('')]]);
  assert.equal(frame.length, 200);
  assert.equal(frame[0], '[redacted]');
});

test('#139 (b) a later poll masks a continuation after the seed was evicted', async () => {
  for (const cr of ['', '\r']) {
    const chain = 'ab~'.repeat(14) + cr;
    const frames = await logFrames([['f'.repeat(80) + cr, ...Array(399).fill(chain)], [chain], ['shortpayload' + cr]]);
    assert.equal(frames[2].at(-1), '[redacted]' + cr);
  }
});

test('#139 (c) masks from an oversized opening batch stay aligned on the next poll', async () => {
  const chain = 'ab~'.repeat(14);
  const [, frame] = await logFrames([['f'.repeat(80), ...Array(449).fill(chain)], [chain, 'shortpayload', '', 'visible text']]);
  assert.deepEqual(frame.slice(-4), ['[redacted]', '[redacted]', '', 'visible text']);
});

test('#139 (d) frames before the first eviction match a fresh scan', async () => {
  const batches = [['f'.repeat(41), 'a'.repeat(39)], ['visible text']];
  const redactor = makeRedactor([KEY]);
  const [first, second] = await logFrames(batches);
  assert.deepEqual(first, redactor.logSafeWindow(batches[0]).slice(-200));
  assert.deepEqual(second, redactor.logSafeWindow(batches.flat()).slice(-200));
});

test('a Stop naming an entry ends only that entry and refuses any other id', async () => {
  const f = setup();
  await f.manager.recover();
  await f.manager.startCall(1, { desktop: f.desktop });
  const p = (await f.manager.request('share the board', 'Caller')).share;
  assert.equal((await f.manager.stop('member@example.com', 'other')).status, 409);
  assert.equal((await f.manager.stop('member@example.com', '')).status, 409);
  assert.equal(f.manager.list().pending.length, 1);
  assert.equal((await f.manager.stop('member@example.com', p.id)).status, 200);
  const row = f.entries.at(-1);
  assert.deepEqual([row.state, row.source, row.decision, row.stopped_by], ['expired', 'page', 'stop', 'member@example.com']);
  assert.equal(f.manager.list().pending.length, 0);
});

test('project id follows a board share and a log share uses its investigation project', async () => {
  const f = setup(); await f.manager.recover();
  await f.manager.startCall(1, { desktop: f.desktop, projectId: 'repo:2' });
  const p = await proposed(f);
  assert.equal(f.manager.list().pending[0].project_id, 'repo:2');
  assert.equal(f.events.at(-1).share.project_id, 'repo:2');
  await approve(f, p);
  await until(() => f.manager.list().running?.state === 'running');
  assert.equal(f.manager.list().running.project_id, 'repo:2');
  await f.manager.stop('member@example.com', p.id);
  assert.ok(f.entries.every((e) => e.project_id === 'repo:2'));
  await f.manager.startCall(2, { desktop: f.desktop, projectId: 'repo:3' });
  const opened = await f.manager.openFor('owner@example.com', { view: 'log', title: 'Log',
    provider: async () => ({ repo: 'x', sha: 'a'.repeat(40), at: 'now', lines: [] }), projectId: 'repo:2' });
  assert.equal(opened.status, 200);
  assert.equal(f.manager.list().running.project_id, 'repo:2');
  assert.equal(f.entries.at(-1).project_id, 'repo:2');
  assert.equal(f.entries.at(-1).hash, '');
  await f.manager.endCall();
  const plain = setup(); await plain.manager.recover(); await plain.manager.startCall(3, { desktop: plain.desktop });
  await approve(plain, await proposed(plain));
  await until(() => plain.manager.list().running?.state === 'running');
  assert.ok(plain.entries.every((e) => !('project_id' in e)));
});

test('share recovery keeps the project of a starting line', async () => {
  const f = setup({ unfinishedShares: [{ id: 'old', state: 'starting', project_id: 'repo:2' }] });
  await f.manager.recover();
  assert.equal(f.entries[0].project_id, 'repo:2');
  assert.equal(f.manager.list().history[0].project_id, 'repo:2');
});

const binding = { projectId: 'p-a', name: 'tfactory-testing', repositories: [{ id: 1, path: 'o/one' }, { id: 2, path: 'o/two' }] };
const projectView = (marker) => ({ boardView: async () => ({ project: 'tfactory-testing', at: '2026-11-17T12:00:00.000Z', cards: [{ title: marker }] }) });
const callOf = (f, generation, marker) => f.manager.startCall(generation, { desktop: f.desktop, binding, view: projectView(marker) });

test('a project board share draws from its call view and carries the project target', async () => {
  const f = setup(); await f.manager.recover(); await callOf(f, 1, 'view-a');
  const p = await proposed(f);
  assert.equal(p.project, 'tfactory-testing');
  assert.equal(p.project_id, 'p-a');
  assert.deepEqual(p.repository_ids, [1, 2]);
  assert.match(f.entries.at(-1).approval_text, /board of tfactory-testing/);
  assert.equal((await approve(f, p)).status, 200);
  await until(() => f.entries.at(-1).state === 'running');
  assert.equal(f.calls.find((c) => c[0] === 'openView')[3].cards[0].title, 'view-a');
  assert.deepEqual(f.entries.at(-1).repository_ids, [1, 2]);
});

test('a share proposed in call A cannot be approved in call B', async () => {
  const f = setup(); await f.manager.recover(); await callOf(f, 1, 'view-a');
  const p = await proposed(f);
  await callOf(f, 2, 'view-b');
  assert.equal((await approve(f, p)).status, 409);
  assert.equal(f.calls.some((c) => c[0] === 'openView'), false);
  assert.equal(f.entries.at(-1).state, 'expired');
});

test('openFor refuses another generation and records the target of a log share', async () => {
  const f = setup(); await f.manager.recover(); await callOf(f, 2, 'x');
  const provider = async () => ({ repo: 'o/two', sha: 'a'.repeat(40), at: '2026-11-17T12:00:00.000Z', lines: ['ok'] });
  assert.equal((await f.manager.openFor('owner@example.com', { view: 'log', provider, generation: 1, target: { project_id: 'p-a', repository_id: 2 } })).status, 409);
  assert.equal(f.entries.length, 0);
  assert.equal((await f.manager.openFor('owner@example.com', { view: 'log', provider, generation: 2, target: { project_id: 'p-a', repository_id: 2 } })).status, 200);
  await until(() => f.entries.at(-1).state === 'running');
  for (const row of f.entries) assert.deepEqual([row.project_id, row.repository_id], ['p-a', 2]);
  assert.deepEqual([f.manager.list().running.project_id, f.manager.list().running.repository_id], ['p-a', 2]);
});

test('a project share interrupted by a restart is recorded stopped with its target fields', async () => {
  const f = setup({ unfinishedShares: [{ id: 'old', kind: 'share', state: 'running', project_id: 'p-a', repository_ids: [1, 2] }] });
  await f.manager.recover();
  assert.deepEqual(f.entries.at(-1), { id: 'old', kind: 'share', state: 'stopped', reason: 'restart', project_id: 'p-a', repository_ids: [1, 2] });
});

test('without a binding the share payload has no target keys', async () => {
  const f = setup(); const p = await ready(f);
  assert.equal(Object.hasOwn(p, 'project_id') || Object.hasOwn(p, 'repository_ids'), false);
});

for (const marker of ['BEGIN', 'END']) {
  test('PEM eviction splits a wrapped ' + marker, async () => {
    const f = setup();
    await f.manager.recover();
    await f.manager.startCall(1, { desktop: f.desktop });
    const body = marker === 'BEGIN' ? 'short payload' : 'visible after';
    const lines = [...(marker === 'END' ? ['-----BEGIN PRIVATE KEY-----'] : []),
      '-----' + marker + ' PRIVA', '  TE KEY-----', ...Array(399).fill(body)];
    const batches = [lines, [body]];
    const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: batches.shift() });
    await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' });
    await until(() => f.entries.at(-1).state === 'running');
    const expected = Array(200).fill(marker === 'BEGIN' ? '[redacted]' : body);
    assert.deepEqual(f.calls.find(c => c[0] === 'openView')[3].lines, expected);
    await tick(); f.clock.advance(5000);
    await until(() => f.calls.some(c => c[0] === 'updateView'));
    assert.deepEqual(f.calls.find(c => c[0] === 'updateView')[2].lines, expected);
    await f.manager.stop('owner@example.com');
  });
}

for (const marker of ['BEGIN', 'END']) {
  test('PEM eviction splits a CRLF ' + marker + ' inside the keyword', async () => {
    const f = setup();
    await f.manager.recover();
    await f.manager.startCall(1, { desktop: f.desktop });
    const body = (marker === 'BEGIN' ? 'short payload' : 'visible after') + '\r';
    const lines = [...(marker === 'END' ? ['-----BEGIN PRIVATE KEY-----\r'] : []),
      '-----' + marker.slice(0, 2) + '\r', marker.slice(2) + ' PRIVATE KEY-----\r', ...Array(399).fill(body)];
    const batches = [lines, [body]];
    const provider = async () => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: new Date(f.clock.now()).toISOString(), lines: batches.shift() });
    await f.manager.openFor('owner@example.com', { view: 'log', provider, title: 'Log' });
    await until(() => f.entries.at(-1).state === 'running');
    const expected = Array(200).fill(marker === 'BEGIN' ? '[redacted]\r' : body);
    assert.deepEqual(f.calls.find(c => c[0] === 'openView')[3].lines, expected);
    await f.manager.stop('owner@example.com');
  });
}


async function cardCall(options = {}) {
  const live = { binding, ids: [] };
  const view = {
    resolveShareCard: async (key) => ({ card_key: key, repository_id: 2 }),
    cardView: async (key, repository_id, project) => ({ project, repository_id, at: '2026-11-17T12:00:00.000Z',
      card: { key, title: 'only-on-screen', column: 'ready', priority: null, tier: null, stages: { plan: 'none', code: 'none', test: 'none' } } }),
    ...options.view,
  };
  const f = setup({ scope: { card_shares_enabled: true, source: { repository_id: 2 } }, source: view,
    rebind: async (id) => { live.ids.push(id); return live.binding; }, ...options });
  await f.manager.recover();
  await f.manager.startCall(1, { desktop: f.desktop, ...(options.legacy ? {} : { binding, view }) });
  const request = (card_key, slot) => f.manager.request({ view: 'card', card_key, slot }, 'Caller');
  const propose = async (key) => { const r = await request(key); assert.equal(r.share?.view, 'card'); return r.share; };
  const run = async (key) => {
    const p = await propose(key); assert.equal((await approve(f, p)).status, 200);
    await until(() => f.manager.list().running?.id === p.id && f.manager.list().running?.state === 'running');
    return p;
  };
  return { ...f, request, propose, run, live, view };
}

test('card proposal and reload bind exactly one repository and key; only approval opens the card', async () => {
  for (const legacy of [false, true]) {
    const f = await cardCall({ legacy });
    const p = await f.propose('FCT-12');
    const { hash, ...payload } = p;
    assert.equal(hash, require('@rfactory/core/src/actions/allowlist.js').hashPayload(payload));
    assert.equal(p.repository_id, 2); assert.equal(p.card_key, 'FCT-12');
    const label = legacy ? 'Factory' : binding.name;
    assert.equal(p.project, label);
    if (!legacy) assert.equal(p.project_id, binding.projectId);
    assert.deepEqual(f.manager.list().pending[0], { ...p, state: 'proposed',
      approval_text: `Share live CFactory card FCT-12 in ${label} (repository #2), refreshed every 30 seconds.` });
    assert.deepEqual(f.calls, []);
    assert.equal((await approve(f, p, 'member@example.com')).status, 403);
    const yes = approve(f, p);
    assert.equal((await approve(f, p)).status, 409); await yes;
    await until(() => f.manager.list().running?.state === 'running');
    f.clock.advance(30000); await tick();
    assert.deepEqual(f.calls.map((x) => x[0]), ['openView', 'startShare', 'updateView']);
    assert.equal(f.calls[0][4], 'card');
    for (const frame of [f.calls[0][3], f.calls[2][2]]) {
      assert.deepEqual(frame, await f.view.cardView('FCT-12', 2, label));
      assert.doesNotMatch(JSON.stringify(frame), /MEMBER-ONLY/);
    }
    assert.doesNotMatch(JSON.stringify([f.events, f.manager.list(), f.entries]), /only-on-screen|MEMBER-ONLY/);
    assert.deepEqual(f.live.ids, legacy ? [] : Array(3).fill(binding.projectId));
    await f.manager.endCall();
  }
});

test('different cards require fresh approval and superseded, mixed, rejected and expired credentials fail', async () => {
  const f = await cardCall();
  const a = await f.propose('FCT-12'), b = await f.propose('FCT-13');
  for (const [id, hash] of [[a.id,a.hash],[a.id,b.hash],[b.id,a.hash]]) {
    assert.equal((await f.manager.approve(id, 'owner@example.com', hash)).status, 409);
  }
  assert.deepEqual(f.calls, []); assert.ok(f.entries.some((e) => e.id === a.id && e.state === 'expired'));
  await f.manager.reject(b.id, 'owner@example.com', b.hash);
  assert.equal((await approve(f, b)).status, 409);
  const c = await f.propose('FCT-13');
  f.clock.advance(600000); assert.equal((await approve(f, c)).status, 409);
  assert.deepEqual(f.calls, []); await f.run('FCT-13');
  assert.equal(f.calls[0][3].card.key, 'FCT-13');
});

for (const phase of ['proposal','open','refresh']) {
  test('card membership loss at ' + phase + ' prevents the next frame', async () => {
    const f = await cardCall();
    const lost = { ...binding, repositories: [{ id: 1 }] };
    if (phase === 'proposal') {
      f.live.binding = lost;
      assert.equal((await f.request('FCT-12')).status, 409); assert.deepEqual(f.manager.list().pending, []);
    } else {
      const p = phase === 'refresh' ? await f.run('FCT-12') : await f.propose('FCT-12');
      f.live.binding = lost;
      if (phase === 'refresh') f.clock.advance(30000); else await approve(f, p);
      await until(() => f.entries.at(-1)?.state === 'failed');
    }
    assert.ok(f.live.ids.length && f.live.ids.every((id) => id === binding.projectId));
    assert.deepEqual(f.calls.map((x) => x[0]), phase === 'refresh' ? ['openView','startShare','stopShare','closeView'] : []);
  });
}
test('card proposals fail closed on failed rebind, project mismatch, missing rebind or a newly added repository', async () => {
  for (const options of [{ rebind: undefined }, { rebind: () => { throw Error('MEMBER-ONLY'); } },
    { rebind: () => ({ ...binding, projectId: 'foreign' }) },
    { rebind: () => ({ ...binding, repositories: [{ id: 9 }] }), view: { resolveShareCard: async (key) => ({ repository_id: 9, card_key: key }) } }]) {
    const f = await cardCall(options);
    const r = await f.request('FCT-12');
    assert.equal(r.status, 409); assert.doesNotMatch(r.text, /MEMBER-ONLY/); assert.deepEqual(f.entries, []);
  }
});

test('a card refresh rejects a moved repository without a stale send', async () => {
  const f = await cardCall(); await f.run('FCT-12');
  const read = f.view.cardView;
  f.view.cardView = (key, id, project) => read(key, id + 1, project);
  f.clock.advance(30000);
  await until(() => f.entries.at(-1)?.state === 'failed');
  assert.deepEqual(f.calls.map((x) => x[0]), ['openView','startShare','stopShare','closeView']);
});

for (const cancel of ['global','old','successor','end','overlap']) {
  test('card replacement keeps old capture through approval write and confirmed closure: ' + cancel, async () => {
    const write = deferred(), close = deferred();
    let paused = false;
    const f = await cardCall({ append: (item) => {
      if (item.card_key === 'FCT-13' && item.state === 'approved') { paused = true; return write.promise; }
    }, closeView: () => close.promise });
    const a = await f.run('FCT-12'), b = await f.propose('FCT-13');
    const next = approve(f, b); await until(() => paused);
    assert.equal(f.manager.list().running.id, a.id);
    assert.deepEqual(f.calls.map((x) => x[0]), ['openView','startShare']);
    if (cancel === 'overlap') {
      const third = await f.request('FCT-14');
      if (third.status === 202) assert.equal((await approve(f, third.share)).status, 409);
      else assert.equal(third.status, 409);
      write.resolve(); await until(() => f.calls.some((x) => x[0] === 'closeView'));
      assert.equal(f.calls.filter((x) => x[0] === 'openView').length, 1);
      close.resolve('closed'); assert.equal((await next).status, 200);
      await until(() => f.manager.list().running?.state === 'running');
      assert.equal(f.calls.filter((x) => x[0] === 'openView').at(-1)[3].card.key, 'FCT-13');
    } else {
      const stopping = cancel === 'end' ? f.manager.endCall() : f.manager.stop('member@example.com',
        cancel === 'old' ? a.id : cancel === 'successor' ? b.id : undefined);
      let stopped = false; stopping.then(() => { stopped = true; });
      await until(() => f.calls.some((x) => x[0] === 'closeView'));
      assert.equal(stopped, false); close.resolve('closed'); await stopping;
      write.resolve(); assert.equal((await next).status, 409);
      assert.equal(f.manager.list().running, null);
      assert.equal(f.calls.filter((x) => x[0] === 'openView').length, 1);
    }
  });
}
test('late card lookup and frame completions after Stop or a new call cannot publish or send', async () => {
  for (const phase of ['lookup', 'open', 'refresh']) {
    const gate = deferred(); const f = await cardCall();
    let lookup;
    if (phase === 'lookup') {
      f.view.resolveShareCard = () => gate.promise; lookup = f.request('FCT-12');
      await f.manager.startCall(2, { desktop: f.desktop });
      gate.resolve({ repository_id: 2, card_key: 'FCT-12' });
      assert.equal((await lookup).status, 409);
    } else {
      const frame = await f.view.cardView('FCT-12', 2, binding.name);
      if (phase === 'refresh') await f.run('FCT-12');
      f.view.cardView = () => gate.promise;
      if (phase === 'open') await approve(f, await f.propose('FCT-12')); else f.clock.advance(30000);
      await tick(); await f.manager.stop('member@example.com'); gate.resolve(frame); await tick();
    }
    assert.deepEqual(f.manager.list().pending, []);
    assert.equal(f.calls.filter((x) => x[0] === 'openView').length, phase === 'refresh' ? 1 : 0);
    assert.ok(!f.calls.some((x) => x[0] === 'updateView'));
  }
});

test('a card lookup spanning another proposal and rejection cannot reclaim the empty slot', async () => {
  const gate = deferred(), f = await cardCall();
  const resolve = f.view.resolveShareCard;
  f.view.resolveShareCard = (key) => key === 'FCT-12' ? gate.promise : resolve(key);
  const stale = f.request('FCT-12'), winner = await f.propose('FCT-13');
  await f.manager.reject(winner.id, 'owner@example.com', winner.hash);
  gate.resolve({ card_key: 'FCT-12', repository_id: 2 });
  assert.equal((await stale).status, 409);
  assert.deepEqual(f.manager.list().pending, []);
});

test('a failed close blocks the replacement and tears down the old desktop', async () => {
  const f = await cardCall({ closeView: () => 'timeout' });
  await f.run('FCT-12');
  const result = await approve(f, await f.propose('FCT-13'));
  assert.equal(result.status, 409);
  assert.match(result.text, /FCT-13 in tfactory-testing \(repository #2\).*previous viewer did not close/);
  assert.deepEqual(f.calls.map((x) => x[0]), ['openView', 'startShare', 'stopShare', 'closeView', 'closeView', 'destroy']);
  assert.equal(f.manager.list().running, null);
});

test('desktop loss during the card proposal write invalidates the pending approval', async () => {
  const gate = deferred();
  let writing = false;
  const f = await cardCall({ append: (row) => {
    if (row.state === 'proposed') { writing = true; return gate.promise; }
  } });
  const asked = f.request('FCT-12');
  await until(() => writing); f.emit({ type: 'desktop-gone' }); gate.resolve();
  assert.equal((await asked).status, 409);
  assert.deepEqual(f.manager.list().pending, []);
  assert.ok(!f.events.some((e) => e.type === 'share-pending'));
});

test('a normalized project label is identical even if truncation cuts a redaction placeholder', async () => {
  const f = await cardCall();
  // Redacting this label a second time would expand the cut placeholder back to "[redacted]".
  const prefix = '😀'.repeat(71) + 'token=';
  const project = prefix + '[re';
  await f.manager.startCall(2, { desktop: f.desktop, view: f.view, binding: { ...binding, name: prefix + KEY } });
  const p = await f.propose('FCT-12');
  assert.equal(p.project, project); assert.equal(f.manager.list().pending[0].project, project);
  assert.equal(f.events.at(-1).share.project, project);
  assert.equal(f.events.at(-1).share.approval_text, `Share live CFactory card FCT-12 in ${project} (repository #2), refreshed every 30 seconds.`);
  await approve(f, p); await until(() => f.manager.list().running?.state === 'running');
  assert.equal(f.calls[0][3].project, project);
});

test('the card off switch precedes reads and every other manager request check', async () => {
  for (const flag of [undefined, false]) {
    let reads = 0;
    const f = setup({ scope: flag === undefined ? {} : { card_shares_enabled: flag },
      source: { resolveShareCard: () => { reads++; } }, rebind: () => { reads++; } });
    const ask = () => f.manager.request({ view: 'card', card_key: 'FCT-12' }, 'Caller');
    assert.equal((await ask()).status, 403);
    await f.manager.startCall(1, { desktop: f.desktop });
    assert.equal((await ask()).status, 403);
    assert.equal(reads, 0); assert.deepEqual([f.entries, f.calls], [[], []]);
  }
});
