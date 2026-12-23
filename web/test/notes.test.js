'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { makeRedactor } = require('@rfactory/core/src/redact.js');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { toMarkdown, notesHash } = require('@rfactory/core/src/notes.js');
const { createNotesManager } = require('../notes.js');

const KEY = 'cfk_abcdefghijklmnopqrstuvwx';
const DAY = 24 * 60 * 60 * 1000;
const OWNER = 'owner@example.com';
const KEYS = new Set(['FCT-9']);
const deferred = () => { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };

function setup(options = {}) {
  const clock = { t: Date.parse('2026-11-27T12:00:00Z'), timers: [], now() { return this.t; },
    setTimeout(fn, ms) { const timer = { fn, at: this.t + ms, unref() {} }; this.timers.push(timer); return timer; },
    clearTimeout(timer) { this.timers = this.timers.filter((item) => item !== timer); },
    async advance(ms) {
      this.t += ms;
      for (const timer of this.timers.filter((item) => item.at <= this.t)) { this.clearTimeout(timer); timer.fn(); }
      await new Promise((resolve) => setImmediate(resolve));
    } };
  const lines = [], events = [], calls = [];
  const record = options.record ?? {
    append: async (entry) => { if (options.append) await options.append(entry); lines.push(entry); },
    notePublications: () => [...new Map(lines.filter(({ kind }) => kind === 'notes-publication').map((line) => [line.id, line])).values()],
  };
  const listeners = new Set();
  let n = 0;
  const fake = { calls,
    agreedCardArgs: note => ({ title: note.text, status: 'backlog' }),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit(event) { for (const fn of listeners) fn(event); },
    async submit(proposal, who, opts) {
      calls.push({ proposal, who, opts });
      if (options.submit) return options.submit(proposal, who, opts);
      return { status: 202, text: 'ok', action: { id: `a${++n}` } };
    } };
  const roles = options.roles ?? loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com,other@example.com', RFACTORY_APPROVERS: 'owner@example.com' });
  const redactor = makeRedactor([KEY]);
  const actions = options.createActions?.({ clock, record, redactor, roles }) ?? ('actions' in options ? options.actions : fake);
  const manager = createNotesManager({ record, redactor, roles, actions, publication: options.publication, clock });
  manager.subscribe((event) => events.push(event));
  return { manager, clock, lines, events, fake, calls, record, actions };
}

const say = (f, raw, generation = 1) => f.manager.note(raw, { snapshotKeys: KEYS, speaker: 'Someone', generation });
const sets = (f, projectId, email = OWNER) => f.manager.list(email, projectId).sets;
const noteIds = (f) => sets(f)[0].notes.map((n) => n.id);

// A finished call with one decision and one action item that owns a card; returns the set.
async function ended(f, { project = null, extra = [] } = {}) {
  f.manager.startCall(1, { project, writable: true });
  say(f, { kind: 'decision', text: 'Ship the thing.' });
  say(f, { kind: 'action', text: 'Write the plan.', owner: 'Sam', due: 'Friday', cards: ['FCT-9'] });
  for (const raw of extra) say(f, raw);
  f.manager.endCall();
  return sets(f, project?.id)[0];
}
// The hash approve() would accept now, also while list() offers none (running call, waiting proposal).
const realHash = (f, id) => {
  const set = sets(f).find((s) => s.id === id);
  const text = toMarkdown(set, { approver: OWNER, redactor: makeRedactor([KEY]) });
  return notesHash({ text, setId: set.id, projectId: set.project?.id });
};
const approveFor = async (f, set, email = OWNER, projectId) => {
  const view = f.manager.list(email, projectId).sets.find((s) => s.id === set.id);
  return f.manager.approve(set.id, email, view.hash, projectId);
};

test('the 51st note is refused aloud', () => {
  const f = setup(); f.manager.startCall(1, {});
  for (let i = 0; i < 50; i++) assert.match(say(f, { kind: 'discussed', text: `n${i}` }).text, /^Noted/);
  assert.equal(say(f, { kind: 'discussed', text: 'one more' }).text, 'I already have fifty notes for this call.');
  assert.equal(f.manager.count(), 50);
  f.manager.startCall(2, {});
  assert.match(say(f, { kind: 'bogus' }, 2).text, /couldn't note/);
});

test('edit keeps cards and identity; remove drops the note', async () => {
  const f = setup(); f.manager.startCall(1, {});
  say(f, { kind: 'action', text: 'Old.', owner: 'Sam', cards: ['FCT-9', 'FCT-404'] });
  const [before] = noteIds(f).map((id) => sets(f)[0].notes.find((n) => n.id === id));
  assert.equal((await f.manager.edit(sets(f)[0].id, before.id, 'other@example.com', {}, undefined)).status, 403);
  const done = await f.manager.edit(sets(f)[0].id, before.id, OWNER, { kind: 'blocker', text: 'New.', cards: ['X-1'] });
  assert.equal(done.status, 200);
  const after = sets(f)[0].notes[0];
  assert.deepEqual([after.kind, after.text, after.id, after.noted_by, after.at, after.edited_by],
    ['blocker', 'New.', before.id, before.noted_by, before.at, OWNER]);
  assert.deepEqual([after.cards, after.unknown_cards], [['FCT-9'], ['FCT-404']]);
  assert.equal((await f.manager.edit(sets(f)[0].id, before.id, OWNER, { kind: 'x', text: '' })).status, 400);
  assert.equal((await f.manager.remove(sets(f)[0].id, before.id, OWNER)).status, 200);
  assert.equal(sets(f)[0].notes.length, 0);
  assert.equal((await f.manager.remove(sets(f)[0].id, before.id, OWNER)).status, 404);
});

test('approve refuses a stale hash, a second try, a running call and a waiting proposal', async () => {
  const f = setup();
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'action', text: 'Do it.', owner: 'Sam' });
  const id = sets(f)[0].id;
  assert.deepEqual(await f.manager.approve(id, OWNER, realHash(f, id)), { status: 409, text: 'The call is still running.' });
  f.manager.endCall();
  assert.equal(realHash(f, id), sets(f)[0].hash);
  assert.equal((await f.manager.approve(id, OWNER, 'stale')).status, 409);
  assert.equal((await f.manager.approve(id, 'other@example.com', 'x')).status, 403);
  assert.equal((await approveFor(f, { id })).status, 200);
  assert.equal(f.lines.at(-1).state, 'approved');
  assert.equal((await approveFor(f, { id })).status, 409);
});

test('approve is refused while a proposal is submitting or pending', async () => {
  const gate = deferred();
  const f = setup({ submit: async () => { await gate.promise; return { status: 202, text: 'ok', action: { id: 'p1' } }; } });
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'action', text: 'Do it.' });
  const set = sets(f)[0];
  const pending = f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' });
  f.manager.endCall();
  assert.equal(sets(f)[0].markdown, undefined);
  assert.deepEqual(await f.manager.approve(set.id, OWNER, realHash(f, set.id)), { status: 409, text: 'A card proposal is still waiting.' });
  gate.resolve(); await pending;
  assert.equal(sets(f)[0].markdown, undefined);
  assert.deepEqual(await f.manager.approve(set.id, OWNER, realHash(f, set.id)), { status: 409, text: 'A card proposal is still waiting.' });
  f.fake.emit({ type: 'action-updated', action: { id: 'p1', state: 'done', card: { card_key: 'FCT-10' } }, generation: 1 });
  assert.equal((await approveFor(f, set)).status, 200);
});

test('two approvals at once give one', async () => {
  const gate = deferred();
  const f = setup({ append: (entry) => (entry.state === 'approved' ? gate.promise : undefined) });
  const set = await ended(f);
  const hash = sets(f)[0].hash;
  const first = f.manager.approve(set.id, OWNER, hash);
  const second = await f.manager.approve(set.id, OWNER, hash);
  assert.equal(second.status, 409);
  gate.resolve();
  assert.equal((await first).status, 200);
  assert.equal(f.lines.filter((l) => l.state === 'approved').length, 1);
});

test('a failed record write returns the set to open', async () => {
  let fail = true;
  const f = setup({ append: () => { if (fail) throw new Error('disk'); } });
  const set = await ended(f);
  assert.equal((await approveFor(f, set)).status, 500);
  assert.equal(sets(f)[0].state, 'open');
  fail = false;
  assert.equal((await approveFor(f, set)).status, 200);
});

test('an approval that starts during a discard or expiry write is refused', async () => {
  const gate = deferred();
  const f = setup({ append: (entry) => (entry.state === 'discarded' || entry.state === 'expired' ? gate.promise : undefined) });
  const set = await ended(f);
  const hash = sets(f)[0].hash;
  const discarding = f.manager.discard(set.id, OWNER);
  assert.equal((await f.manager.approve(set.id, OWNER, hash)).status, 404);
  gate.resolve(); await discarding;

  const expiring = deferred(); // a fresh gate: the one above is already resolved
  const g = setup({ append: (entry) => (entry.state === 'expired' ? expiring.promise : undefined) });
  const second = await ended(g);
  const secondHash = sets(g)[0].hash;
  await g.clock.advance(DAY);
  assert.deepEqual(g.lines, []); // the expiry write is still waiting
  assert.equal((await g.manager.approve(second.id, OWNER, secondHash)).status, 404);
  expiring.resolve(); await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(g.lines.map((l) => l.state), ['expired']);
});

test('the 24-hour timer waits one second for a set that is being approved', async () => {
  const gate = deferred();
  const f = setup({ append: (entry) => (entry.state === 'approved' ? gate.promise : undefined) });
  const set = await ended(f);
  const approving = f.manager.approve(set.id, OWNER, sets(f)[0].hash);
  await f.clock.advance(DAY);
  assert.deepEqual(f.clock.timers.map((timer) => timer.at - f.clock.t), [1000]);
  gate.resolve();
  assert.equal((await approving).status, 200);
  await f.clock.advance(1000);
  assert.deepEqual(f.clock.timers, []);
  assert.deepEqual(f.lines.map((l) => l.state), ['approved']);
});

test('an edit while a close is being proposed keeps the close evidence', async () => {
  const gate = deferred();
  const f = setup({ submit: async () => { await gate.promise; return { status: 409, text: 'no', contradicted: true, evidence: { verdict: 'contradicted', stages: [] }, evidence_hash: 'eh' }; } });
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'discussed', text: 'Old.', cards: ['FCT-9'] });
  const set = sets(f)[0];
  const proposing = f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'close' });
  assert.equal((await f.manager.edit(set.id, set.notes[0].id, OWNER, { kind: 'discussed', text: 'New.' })).status, 200);
  gate.resolve();
  assert.equal((await proposing).contradicted, true);
  assert.deepEqual([sets(f)[0].notes[0].text, sets(f)[0].notes[0].close_evidence.evidence_hash], ['New.', 'eh']);
});

test('expiry at 24 hours writes expired and deletes the set', async () => {
  const f = setup();
  const set = await ended(f);
  await f.clock.advance(DAY - 1);
  assert.equal(sets(f).length, 1);
  await f.clock.advance(1);
  assert.equal(sets(f).length, 0);
  assert.deepEqual([f.lines.at(-1).state, f.lines.at(-1).by, f.lines.at(-1).hash], ['expired', null, null]);
  assert.equal((await f.manager.discard(set.id, OWNER)).status, 404);
});

test('a set past 24 hours is unknown even when the timer has not fired', async () => {
  const f = setup();
  const set = await ended(f);
  const hash = sets(f)[0].hash;
  await approveFor(f, set);
  f.clock.t += DAY; // no timer run
  assert.equal(sets(f).length, 0);
  assert.equal((await f.manager.download(set.id)).status, 404);
  assert.equal((await f.manager.approve(set.id, OWNER, hash)).status, 404);
});

test('an approved set is deleted at 24 hours with no second line', async () => {
  const f = setup();
  const set = await ended(f);
  await approveFor(f, set);
  const before = f.lines.length;
  await f.clock.advance(DAY);
  assert.equal(f.lines.length, before);
  assert.equal(sets(f).length, 0);
});

test('an approved set downloads its frozen bytes and can be discarded', async () => {
  const f = setup();
  const set = await ended(f);
  assert.equal((await f.manager.download(set.id)).status, 404);
  await approveFor(f, set);
  const file = await f.manager.download(set.id);
  assert.equal(file.filename, 'standup-2026-11-27.md');
  assert.match(file.body, /Approved by: owner\\@example\\\.com/);
  assert.equal((await f.manager.discard(set.id, OWNER)).status, 200);
  assert.equal(f.lines.at(-1).state, 'discarded');
  assert.equal(f.lines.at(-1).hash.length, 64);
  assert.equal((await f.manager.download(set.id)).status, 404);
});

test('a set is never reached under another project id', async () => {
  const f = setup();
  const set = await ended(f, { project: { id: 'p1', name: 'One' } });
  const hash = sets(f, 'p1')[0].hash;
  assert.equal(sets(f, 'p2').length, 0);
  assert.equal(sets(f).length, 0);
  const noteId = set.notes[0].id;
  assert.equal((await f.manager.edit(set.id, noteId, OWNER, { kind: 'discussed', text: 'x' }, 'p2')).status, 404);
  assert.equal((await f.manager.remove(set.id, noteId, OWNER, 'p2')).status, 404);
  assert.equal((await f.manager.propose(set.id, noteId, OWNER, { what: 'card' }, 'p2')).status, 404);
  assert.equal((await f.manager.approve(set.id, OWNER, hash, 'p2')).status, 404);
  assert.equal((await f.manager.discard(set.id, OWNER, 'p2')).status, 404);
  assert.equal((await f.manager.approve(set.id, OWNER, hash, 'p1')).status, 200);
  assert.equal((await f.manager.download(set.id, 'p2')).status, 404);
  assert.equal((await f.manager.download(set.id, 'p1')).status, 200);
});

test('a late note for an old generation or after closeIntake is dropped; propose after closeIntake is refused', async () => {
  const f = setup();
  f.manager.startCall(2, { writable: true });
  assert.deepEqual(say(f, { kind: 'discussed', text: 'old' }, 1), { dropped: true });
  say(f, { kind: 'action', text: 'kept' }, 2);
  f.manager.closeIntake();
  assert.deepEqual(say(f, { kind: 'discussed', text: 'late' }, 2), { dropped: true });
  const set = sets(f)[0];
  assert.equal(set.notes.length, 1);
  assert.equal((await f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' })).status, 409);
  assert.equal(f.calls.length, 0);
  f.manager.endCall();
  assert.deepEqual(say(f, { kind: 'discussed', text: 'after' }, 2), { dropped: true });
});

test('a call with no notes leaves no set', () => {
  const f = setup(); f.manager.startCall(1, {});
  assert.equal(sets(f).length, 1);
  f.manager.endCall();
  assert.equal(sets(f).length, 0);
  assert.equal(f.manager.headline(), 'I have no notes for this call.');
});

test('the three proposals build exactly the arguments in Decisions', async () => {
  const f = setup();
  f.manager.startCall(1, { writable: true });
  const long = 'x'.repeat(250);
  say(f, { kind: 'action', text: long.slice(0, 250), owner: 'Sam', cards: ['FCT-9'] });
  say(f, { kind: 'decision', text: 'Close it.', cards: ['FCT-9'] });
  const set = sets(f)[0];
  const [a, d] = set.notes;
  assert.equal((await f.manager.propose(set.id, a.id, OWNER, { what: 'owner' })).status, 409);
  assert.equal((await f.manager.propose(set.id, a.id, 'other@example.com', { what: 'card' })).status, 403);
  assert.equal((await f.manager.propose(set.id, a.id, OWNER, { what: 'card' })).status, 202);
  f.fake.emit({ type: 'action-updated', action: { id: 'a1', state: 'done', card: { card_key: 'FCT-10' } }, generation: 1 });
  assert.equal(sets(f)[0].proposals[0].card_key, 'FCT-10');
  assert.equal((await f.manager.propose(set.id, a.id, OWNER, { what: 'owner' })).status, 202);
  assert.equal((await f.manager.propose(set.id, d.id, OWNER, { what: 'close' })).status, 202);
  assert.deepEqual(f.calls.map((c) => [c.proposal, c.who, c.opts]), [
    [{ action: 'create_card', args: { title: long.slice(0, 200), status: 'backlog' } }, OWNER,
      { generation: 1, snapshotKeys: new Set(), evidence: false, confirm: undefined, quiet: true }],
    [{ action: 'update_card', args: { card_key: 'FCT-10', assignee: 'Sam' } }, OWNER,
      { generation: 1, snapshotKeys: new Set(['FCT-10']), evidence: false, confirm: undefined, quiet: false }],
    [{ action: 'move_card', args: { card_key: 'FCT-9', status: 'done' } }, OWNER,
      { generation: 1, snapshotKeys: new Set(['FCT-9']), evidence: true, confirm: undefined, quiet: false }],
  ]);
  assert.equal((await f.manager.propose(set.id, d.id, OWNER, { what: 'card' })).status, 409);
});

test('two propose calls at once for one note give one proposal', async () => {
  const gate = deferred();
  const f = setup({ submit: async () => { await gate.promise; return { status: 202, text: 'ok', action: { id: 'p1' } }; } });
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'action', text: 'Do it.' });
  const set = sets(f)[0];
  const first = f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' });
  const second = await f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' });
  assert.equal(second.status, 409);
  gate.resolve();
  assert.equal((await first).status, 202);
  assert.equal(f.calls.length, 1);
  assert.equal(sets(f)[0].proposals.length, 1);
});

test('a refused or thrown proposal is released', async () => {
  let mode = 'refuse';
  const f = setup({ submit: async () => { if (mode === 'throw') throw new Error('boom'); return { status: 409, text: 'Five waiting.' }; } });
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'action', text: 'Do it.' });
  const set = sets(f)[0];
  const id = set.notes[0].id;
  assert.deepEqual(await f.manager.propose(set.id, id, OWNER, { what: 'card' }), { status: 409, text: 'Five waiting.' });
  mode = 'throw';
  assert.equal((await f.manager.propose(set.id, id, OWNER, { what: 'card' })).status, 500);
  assert.equal(sets(f)[0].proposals.length, 0);
});

test('a removed note keeps its finished proposal in the Markdown', async () => {
  const f = setup();
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'action', text: 'Hidden note text.' });
  say(f, { kind: 'blocker', text: 'Stays.' });
  const set = sets(f)[0];
  await f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' });
  f.fake.emit({ type: 'action-updated', action: { id: 'a1', state: 'done', card: { card_key: 'FCT-10' } }, generation: 1 });
  await f.manager.remove(set.id, set.notes[0].id, OWNER);
  f.manager.endCall();
  // a card proposal is kept on the set though its note is gone
  const view = sets(f)[0];
  assert.equal(view.notes.length, 1);
  assert.doesNotMatch(view.markdown, /Hidden/);
  assert.match(view.markdown, /create\\_card FCT\\-10: done/);
});

test('a contradicted close proposes nothing, stores the evidence, and goes through with the matching confirm', async () => {
  const evidence = { card_key: 'FCT-9', status: 'in progress', stages: [{ stage: 'test', status: 'failed' }], verdict: 'contradicted' };
  const f = setup({ submit: async (proposal, who, opts) => (opts.confirm === 'h1'
    ? { status: 202, text: 'ok', action: { id: 'c1' } }
    : { status: 409, text: 'The stage results contradict this.', contradicted: true, evidence, evidence_hash: 'h1' }) });
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'decision', text: 'Close it.', cards: ['FCT-9'] });
  const set = sets(f)[0];
  const id = set.notes[0].id;
  const first = await f.manager.propose(set.id, id, OWNER, { what: 'close' });
  assert.deepEqual([first.status, first.contradicted], [409, true]);
  assert.equal(sets(f)[0].proposals.length, 0);
  const stored = sets(f)[0].notes[0].close_evidence;
  assert.equal(stored.evidence_hash, 'h1');
  assert.equal(stored.verdict, 'contradicted');
  assert.ok(stored.read_at);
  assert.equal((await f.manager.propose(set.id, id, OWNER, { what: 'close', confirm: 'h1' })).status, 202);
  assert.equal(sets(f)[0].proposals.length, 1);
});

test('an accepted close stores its pull request line on the note, without a hash', async () => {
  let pull_request = 'not checked';
  const f = setup({ submit: async () => ({ status: 202, text: 'ok', action: { id: `c-${pull_request}`,
    evidence: { card_key: 'FCT-9', stages: [], verdict: 'no contradiction found', pull_request } } }) });
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'decision', text: 'Close it.', cards: ['FCT-9'] });
  say(f, { kind: 'decision', text: 'Close that too.', cards: ['FCT-9'] });
  const set = sets(f)[0];
  assert.equal((await f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'close' })).status, 202);
  assert.equal(sets(f)[0].notes[0].close_evidence, undefined);
  pull_request = 'owner/repo#4: #14 merged';
  assert.equal((await f.manager.propose(set.id, set.notes[1].id, OWNER, { what: 'close' })).status, 202);
  const stored = sets(f)[0].notes[1].close_evidence;
  assert.deepEqual([stored.pull_request, stored.evidence_hash], [pull_request, undefined]);
  assert.ok(stored.read_at);
});

test('no event is emitted for an ended set', async () => {
  const f = setup();
  f.manager.startCall(1, { writable: true });
  say(f, { kind: 'action', text: 'Do it.' });
  assert.equal(f.events.length, 1);
  assert.equal(f.events[0].type, 'notes');
  assert.equal(f.events[0].generation, 1);
  assert.equal('frozen' in f.events[0].set, false);
  assert.equal('markdown' in f.events[0].set, false);
  const set = sets(f)[0];
  await f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' });
  f.manager.endCall();
  const seen = f.events.length;
  f.fake.emit({ type: 'action-updated', action: { id: 'a1', state: 'done', card: { card_key: 'FCT-10' } }, generation: 1 });
  await f.manager.edit(set.id, set.notes[0].id, OWNER, { kind: 'action', text: 'Changed.' });
  await approveFor(f, set);
  assert.equal(f.events.length, seen);
  assert.equal(sets(f)[0].proposals[0].state, 'done');
});

test('events and notes hold no secret', () => {
  const f = setup(); f.manager.startCall(1, {});
  say(f, { kind: 'discussed', text: `token ${KEY} here` });
  assert.equal(JSON.stringify(f.events).includes(KEY), false);
  assert.equal(JSON.stringify(sets(f)).includes(KEY), false);
  assert.equal(sets(f)[0].notes[0].redacted, true);
});

test('the record lines hold no note text, owner or due date', async () => {
  const f = setup();
  const set = await ended(f, { project: { id: 'p1', name: 'One' } });
  await approveFor(f, set, OWNER, 'p1');
  await f.manager.discard(set.id, OWNER, 'p1');
  const g = setup();
  await ended(g);
  await g.clock.advance(DAY);
  for (const line of [...f.lines, ...g.lines]) {
    assert.deepEqual(Object.keys(line).sort(), ['by', 'counts', 'destination', 'hash', 'id', 'kind', 'project_id', 'state']);
    assert.doesNotMatch(JSON.stringify(line), /Ship the thing|Write the plan|Sam|Friday/);
  }
  assert.deepEqual(f.lines[0].counts, { decision: 1, action: 1, blocker: 0, discussed: 0 });
  assert.equal(f.lines[0].project_id, 'p1');
});

test('approval and download work with actions: null', async () => {
  const f = setup({ actions: null });
  const set = await ended(f);
  assert.equal((await f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'card' })).status, 409);
  assert.equal((await approveFor(f, set)).status, 200);
  assert.equal((await f.manager.download(set.id)).status, 200);
});

test('the headline counts the running call', () => {
  const f = setup(); f.manager.startCall(1, {});
  say(f, { kind: 'decision', text: 'a' }); say(f, { kind: 'blocker', text: 'b' });
  assert.equal(f.manager.count(), 2);
  assert.match(f.manager.headline(), /^I noted 1 decision and 1 blocker\./);
});

const REPO_URL = 'https://github.com/org/notes';
const PR_URL = `${REPO_URL}/pull/1`;
const SECOND = 'other@example.com';

async function publicationSetup(options = {}) {
  const writes = [], lookups = [], signers = new Set([OWNER, SECOND]);
  const repo = { id: 42, name: 'org/notes', url: REPO_URL, visibility: 'private', publicAllowed: false };
  const project = { id: 'p1', name: 'One', repositories: [{ id: 42, name: repo.name }] };
  const current = structuredClone(project);
  const publication = {
    destination: async ({ projectId, repositoryId }) => projectId === 'p1' && repositoryId === '42' ? { ...repo } : null,
    publish: async (request, expected) => {
      assert.deepEqual(expected, { project_id: 'p1', github_repository_id: repo.github_repository_id,
        repository_url: REPO_URL, visibility: repo.visibility });
      writes.push(request);
      return options.publish ? options.publish(request) : { outcome: 'succeeded', pull_request_url: PR_URL };
    },
    status: async (request, expected) => {
      lookups.push({ request, expected });
      return options.status ? options.status(request) : { outcome: 'succeeded', pull_request_url: PR_URL };
    },
  };
  const roles = { has: (email, role) => signers.has(email) && role === 'approver' };
  const f = setup({ ...options, publication, roles });
  await f.actions?.recover?.();
  const set = await ended(f, { project });
  await approveFor(f, set, OWNER, project.id);
  const request = { setId: set.id, email: OWNER, projectId: project.id, repositoryId: '42',
    resolveProject: async () => current };
  const pub = f.manager.publications;
  const confirmWith = (preview, overrides) => ({ ...request, operationId: preview.operation_id, hash: preview.hash, ...overrides });
  return { ...f, project, current, repo, writes, lookups, signers, roles, publication, pub, request, confirmWith };
}

test('publication offers only currently authorized snapshot repositories and writes the frozen download', async () => {
  const f = await publicationSetup();
  assert.equal(setup().manager.publications, null);
  assert.equal(setup({ publication: { publish() {} } }).manager.publications, null);
  const approved = sets(f, 'p1')[0];
  assert.equal(approved.can_publish, true);
  assert.deepEqual(approved.project, { id: 'p1', name: 'One' });
  assert.equal(sets(f, 'p1', 'visitor')[0].can_publish, undefined);
  // Later mutation cannot add a repository to the call's recorded scope.
  f.project.repositories[0].id = 100;
  f.current.repositories.push({ id: 100, name: 'new' });
  assert.deepEqual(await f.pub.list(f.request), { status: 200, repositories: [{ id: '42', name: 'org/notes' }] });
  assert.equal((await f.pub.preview({ ...f.request, repositoryId: undefined })).status, 409);
  assert.equal((await f.pub.preview({ ...f.request, repositoryId: '100' })).status, 409);
  const preview = await f.pub.preview(f.request);
  const download = await f.manager.download(approved.id, 'p1');
  assert.deepEqual([preview.repository_id, preview.repository, preview.visibility, preview.path, preview.markdown],
    ['42', 'org/notes', 'private', 'standups/2026-11-27.md', download.body]);
  assert.equal((await f.pub.confirm(f.confirmWith(preview, { hash: 'bad' }))).status, 409);
  assert.equal((await f.pub.confirm(f.confirmWith(preview, { email: SECOND }))).status, 409);
  assert.equal((await f.pub.confirm(f.confirmWith(preview, { projectId: 'foreign' }))).status, 404);
  const confirmed = await f.pub.confirm(f.confirmWith(preview));
  assert.deepEqual([confirmed.outcome, confirmed.pull_request_url], ['succeeded', PR_URL]);
  assert.deepEqual(f.writes, [{ operation_id: preview.operation_id, repository_id: '42', path: preview.path,
    content: download.body, content_sha256: createHash('sha256').update(download.body).digest('hex') }]);
  assert.equal((await f.pub.confirm(f.confirmWith(preview))).status, 409);
  assert.equal((await f.pub.preview(f.request)).status, 409);
  assert.equal((await f.manager.download(approved.id, 'p1')).body, download.body);
  assert.equal((await f.manager.discard(approved.id, OWNER, 'p1')).status, 200);
  assert.equal((await f.manager.download(approved.id, 'p1')).status, 404);
  assert.deepEqual(f.lines.filter(({ kind }) => kind === 'notes-publication').map(({ state }) => state), ['approved', 'succeeded']);
  assert.doesNotMatch(JSON.stringify(f.lines), /Ship the thing|Write the plan|Sam|Friday/);
});

test('confirmation reserves the operation and path while the approval append is pending', async () => {
  const waiting = deferred(), appending = deferred();
  const f = await publicationSetup({ append: (row) => {
    if (row.kind === 'notes-publication' && row.state === 'approved') {
      appending.resolve();
      return waiting.promise;
    }
  } });
  const first = await f.pub.preview(f.request);
  const second = await f.pub.preview({ ...f.request, email: SECOND });
  f.clock.t += 1;
  const laterSet = await ended(f, { project: f.project });
  await approveFor(f, laterSet, OWNER, 'p1');
  const third = await f.pub.preview({ ...f.request, setId: laterSet.id });
  const confirming = f.pub.confirm(f.confirmWith(first));
  await Promise.race([appending.promise, confirming.then(() => assert.fail('confirmation returned before audit append'))]);
  assert.equal((await f.pub.confirm(f.confirmWith(first))).status, 409);
  assert.equal((await f.pub.confirm(f.confirmWith(second, { email: SECOND }))).status, 409);
  assert.equal((await f.pub.confirm(f.confirmWith(third, { setId: laterSet.id }))).status, 409);
  assert.equal(f.writes.length, 0);
  waiting.resolve();
  assert.equal((await confirming).outcome, 'succeeded');
  assert.equal(f.writes.length, 1);
});

test('a public destination needs permission and a visibility change invalidates the preview', async () => {
  const f = await publicationSetup();
  const first = await f.pub.preview(f.request);
  f.repo.visibility = 'public';
  assert.deepEqual(await f.pub.list(f.request), { status: 200, repositories: [] });
  assert.equal((await f.pub.preview(f.request)).status, 409);
  f.repo.publicAllowed = true;
  assert.equal((await f.pub.confirm(f.confirmWith(first))).status, 409);
  const fresh = await f.pub.preview(f.request);
  assert.equal(fresh.visibility, 'public');
  assert.equal((await f.pub.confirm(f.confirmWith(fresh))).outcome, 'succeeded');
  assert.equal(f.writes.length, 1);
});

test('failed audit append, expiry, repository changes and revoked role all prevent dispatch', async (t) => {
  for (const failure of ['disk', 'expiry', 'repo', 'github-id', 'role']) {
    await t.test(failure, async () => {
      let f;
      f = await publicationSetup({ append: async (row) => {
        if (row.kind !== 'notes-publication' || row.state !== 'approved') return;
        if (failure === 'disk') throw new Error(KEY);
        if (failure === 'expiry') await f.clock.advance(DAY);
        if (failure === 'repo') f.current.repositories = [];
        if (failure === 'github-id') f.repo.github_repository_id = 11;
        if (failure === 'role') f.signers.delete(OWNER);
      } });
      if (failure === 'github-id') f.repo.github_repository_id = 10;
      const preview = await f.pub.preview(f.request);
      const response = await f.pub.confirm(f.confirmWith(preview));
      assert.equal(response.outcome, failure === 'disk' ? 'refused' : 'no-write');
      assert.equal(f.writes.length, 0);
      assert.equal(f.lookups.length, 0);
      assert.doesNotMatch(JSON.stringify(response), new RegExp(KEY));
      if (failure === 'disk') assert.equal(f.record.notePublications().length, 0);
    });
  }
});

test('ambiguous dispatch blocks fresh and preexisting confirmations until status proves no write', async () => {
  let status = 'pending';
  const f = await publicationSetup({ publish: () => { throw new Error(KEY); }, status: () => ({ outcome: status }) });
  const preview = await f.pub.preview(f.request);
  const second = await f.pub.preview({ ...f.request, email: SECOND });
  const request = f.confirmWith(preview);
  const first = await f.pub.confirm(request);
  assert.equal(first.outcome, 'unconfirmed');
  assert.doesNotMatch(JSON.stringify(first), new RegExp(KEY));
  assert.equal((await f.pub.status(request)).outcome, 'pending');
  assert.equal((await f.pub.preview(f.request)).status, 409);
  assert.equal((await f.pub.confirm(f.confirmWith(second, { email: SECOND }))).status, 409);
  status = 'no-write';
  assert.equal((await f.pub.status(request)).outcome, 'no-write');
  assert.equal((await f.pub.confirm(f.confirmWith(second, { email: SECOND }))).status, 409);
  assert.equal((await f.pub.confirm(request)).status, 409);
  const fresh = await f.pub.preview(f.request);
  assert.notEqual(fresh.operation_id, preview.operation_id);
  assert.equal((await f.pub.confirm(f.confirmWith(fresh))).outcome, 'unconfirmed');
  assert.equal(f.writes.length, 2);
});

test('postdispatch audit failure recovers by status after restart and expiry, with current access checks', async () => {
  let fail = true;
  const f = await publicationSetup({ append: (row) => {
    if (fail && row.kind === 'notes-publication' && row.state === 'succeeded') throw new Error(KEY);
  } });
  const preview = await f.pub.preview(f.request);
  const request = f.confirmWith(preview);
  const response = await f.pub.confirm(request);
  assert.equal(response.outcome, 'unconfirmed');
  assert.equal(response.pull_request_url, undefined);
  assert.equal(f.record.notePublications()[0].state, 'approved');
  await f.clock.advance(DAY);
  assert.equal((await f.manager.download(request.setId, 'p1')).status, 404);
  const restarted = setup({ record: f.record, roles: f.roles, publication: f.publication }).manager.publications;
  fail = false;
  await restarted.recover();
  assert.deepEqual(f.lookups, [{ request: { operation_id: preview.operation_id }, expected: {
    repository_id: '42', path: preview.path, repository_url: REPO_URL, visibility: 'private',
    content_sha256: f.writes[0].content_sha256 } }]);
  assert.equal(f.writes.length, 1);
  assert.equal((await restarted.status({ ...request, projectId: 'foreign' })).status, 404);
  assert.equal((await restarted.status({ ...request, setId: 'foreign' })).status, 404);
  assert.equal((await restarted.status({ ...request, repositoryId: 'foreign' })).status, 404);
  f.signers.delete(OWNER);
  assert.equal((await restarted.status(request)).status, 403);
  const secondRequest = { ...request, email: SECOND };
  assert.equal((await restarted.status(secondRequest)).pull_request_url, PR_URL);
  f.current.repositories = [];
  assert.equal((await restarted.status(secondRequest)).status, 403);
  assert.equal(f.lookups.length, 1);
});

test('malformed success is unconfirmed and terminal conflict prevents another write', async () => {
  const f = await publicationSetup({ publish: () => ({ outcome: 'succeeded' }), status: () => ({ outcome: 'conflict' }) });
  const preview = await f.pub.preview(f.request);
  const request = f.confirmWith(preview);
  assert.equal((await f.pub.confirm(request)).outcome, 'unconfirmed');
  assert.equal((await f.pub.status(request)).outcome, 'conflict');
  assert.equal((await f.pub.preview(f.request)).status, 409);
  assert.equal(f.writes.length, 1);
});

test('a lost reply reconciles a completed write by ID without revealing it after role removal', async () => {
  let completed = false;
  const checking = deferred(), finishCheck = deferred();
  const f = await publicationSetup({
    publish: () => { completed = true; throw new Error('reply lost'); },
    status: async () => {
      assert.equal(completed, true);
      checking.resolve();
      await finishCheck.promise;
      return { outcome: 'succeeded', pull_request_url: PR_URL };
    },
  });
  const preview = await f.pub.preview(f.request);
  const request = f.confirmWith(preview);
  assert.equal((await f.pub.confirm(request)).outcome, 'unconfirmed');
  const checkingStatus = f.pub.status(request);
  await Promise.race([checking.promise, checkingStatus.then(() => assert.fail('status returned before provider lookup'))]);
  f.signers.delete(OWNER);
  finishCheck.resolve();
  const response = await checkingStatus;
  assert.equal(response.status, 403);
  assert.equal(response.pull_request_url, undefined);
  assert.equal((await f.pub.status({ ...request, email: SECOND })).pull_request_url, PR_URL);
  assert.equal(f.writes.length, 1);
  assert.equal(f.lookups.length, 1);
});

test('legacy note access fails closed when the persisted meeting binding is unreadable', () => {
  const { manager } = setup({ record: { meetingForNote() { throw new Error('audit unavailable'); } } });
  assert.equal(manager.allowedOnLegacyRoute('unknown', 'p1', OWNER), false);
  manager.startCall(1, { project: { id: 'p1' } });
  const [legacy] = manager.list(OWNER, 'p1').sets;
  assert.equal(manager.allowedOnLegacyRoute(legacy.id, 'p1', OWNER), true);
});

test('Jira note proposal reaches the action list before any mutation', async () => {
  const { createActionManager } = require('../actions.js');
  const rows = [], writes = [];
  const project = { id: 'repo:1', name: 'Factory' };
  const binding = { projectId: project.id, writable: true, repositories: [] };
  const destination = { project: 'RFT', cloud_id: '12345678-1234-1234-1234-123456789abc',
    issue_type_id: '1', transition_id: '2', destination_status_id: '3' };
  let name = 'Olivia';
  const actions = createActionManager({ enabled: true, scope: { writes_enabled: true, notes_enabled: true },
    roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: OWNER, RFACTORY_APPROVERS: OWNER }),
    rebind: async () => binding, displayName: () => name,
    jiraFor: () => ({ destination, apply: async (...args) => { writes.push(args); return { outcome: 'done', key: 'RFT-9', id: '9' }; } }),
    redactor: makeRedactor([KEY]), record: { append: async row => rows.push(row), unfinished: () => [] } });
  await actions.recover();
  await actions.startCall(1, { binding });
  const f = setup({ actions });
  f.manager.startCall(1, { project, writable: true });
  say(f, { kind: 'action', text: 'Write a guide.' });
  const set = sets(f, project.id)[0];
  const propose = () => f.manager.propose(set.id, set.notes[0].id, OWNER, { what: 'jira', operation: 'create' }, project.id);
  assert.equal((await propose()).status, 202);
  assert.equal((await propose()).status, 409);
  const [item] = actions.list(false, OWNER).pending;
  assert.equal(item.args.summary, 'Write a guide.');
  assert.deepEqual(item.effects.stages, []);
  assert.equal(item.attribution, 'Approved in RFactory by Olivia');
  assert.equal(writes.length, 0);
  name = 'Robin';
  assert.equal((await actions.approve(item.id, OWNER, item.hash)).status, 409);
  const hash = actions.list(false, OWNER).pending[0].hash;
  const results = await Promise.all([actions.approve(item.id, OWNER, hash), actions.approve(item.id, OWNER, hash)]);
  assert.deepEqual(results.map(r => r.status), [200, 409]);
  assert.equal(writes.length, 1);
  assert.equal(writes[0][2].displayName, name);
  assert.equal(sets(f, project.id)[0].proposals[0].issue_key, 'RFT-9');
  assert.deepEqual(rows.map(row => row.state), ['proposed', 'approved', 'executing', 'done']);
  assert.ok(rows.every(row => row.hash === rows[0].hash));
  assert.equal(rows.at(-1).decision_hash, hash);
});

function confluenceHarness() {
  const f = require('../../core/test/fixtures/confluence-notes-rest.json');
  const binding = {...f.binding,approver_email:OWNER};
  const projectId = 'repo:2', setId = 'fixture-id';
  const set = {id:setId, project:{id:projectId},state:'approved', started_at:'2026-12-12T00:00:00Z',
    frozen:'<ac:macro>& hello', confluence:binding};
  set.hash = notesHash({text:set.frozen,setId,projectId});
  const rows = new Map(), calls = [];
  let value;
  const h = { set, rows, calls, request:{projectId,setId,email:OWNER,resolveProject:async () => ({projectId})} };
  const writer = require('../../core/src/sinks/confluence-write.js').createConfluenceWriter({binding,token:'synthetic-token',
    permission:f.allow.operations[0], fetch:async (url,opts) => {
      calls.push(opts.method);
      if (opts.method === 'POST') {
        let body = ''; for await (const chunk of opts.body) body += chunk;
        value = JSON.parse(body).body.value;
        assert.equal(value,'<pre>&lt;ac:macro&gt;&amp; hello</pre>');
        h.storage = value;
        h.existing = true;
        throw Error('lost response');
      }
      if (url.endsWith('/10')) return Response.json(f.parent);
      if (url.endsWith('/operations')) return Response.json(h.withdrawn ? f.deny : f.allow);
      await h.lookup?.();
      return Response.json({results:h.existing ? [{...f.created,title:new URL(url).searchParams.get('title'),body:{storage:{value:value ?? h.storage}}}] : []});
    }});
  h.manager = (record) => require('../notes-publication.js').createConfluencePublications({
    confluenceFor:() => ({binding,writer}), find:() => h.set, isApprover:() => true, redactor:makeRedactor([KEY]),
    record:record ?? {confluencePublications:() => [...rows.values()], append:async row => { await h.append?.(row); rows.set(row.id,row); }}});
  h.open = async () => {
    const manager = h.manager(), preview = await manager.preview(h.request);
    assert.equal(preview.status,200);
    return {manager, request:{...h.request,operationId:preview.operation_id,hash:preview.hash}};
  };
  return h;
}
test('Confluence approval-only restart cannot adopt a matching page; lost POST reconciles without replay', async t => {
  const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
  const {createRecord} = require('../actions-record.js');
  for (const stage of ['approved','dispatch']) {
    const h = confluenceHarness(), dir = fs.mkdtempSync(path.join(os.tmpdir(),'confluence-journal-'));
    t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
    const reopen = () => createRecord({dir,redactor:makeRedactor([])});
    const record = reopen(), append = record.append;
    record.append = row => {
      // Preserve exactly the journal prefix that survives interruption.
      if (record.confluencePublications()[0]?.state === stage) throw Error('power loss');
      return append(row);
    };
    const manager = h.manager(record), preview = await manager.preview(h.request);
    const request = {...h.request,operationId:preview.operation_id,hash:preview.hash};
    if (stage === 'approved') { h.existing = true; h.storage = '<pre>&lt;ac:macro&gt;&amp; hello</pre>'; }
    assert.notEqual((await manager.confirm(request)).outcome,'succeeded');
    assert.equal(reopen().confluencePublications()[0].state,stage);
    h.set = null;
    const restarted = h.manager(reopen());
    const expected = stage === 'approved' ? 'no-write' : 'succeeded';
    assert.equal((await restarted.status(request)).outcome,expected);
    const listing = await restarted.recovery(request);
    if (stage === 'dispatch') {
      assert.deepEqual(listing.map(({operation_id,page_id,link}) => [operation_id,page_id,link]),
        [[request.operationId,'30','https://example.atlassian.net/wiki/pages/viewpage.action?pageId=30']]);
      assert.deepEqual(await restarted.recovery({...request,email:'other@example.org'}),[]);
    } else assert.deepEqual(listing,[]);
    assert.equal((await restarted.confirm(request)).outcome,expected);
    assert.equal(h.calls.filter(x=>x==='POST').length,stage === 'approved' ? 0 : 1);
    assert.equal(h.storage,'<pre>&lt;ac:macro&gt;&amp; hello</pre>');
  }
});
test('Confluence retry in the same process reconciles a lost create response', async () => {
  const h = confluenceHarness(), {manager,request} = await h.open();
  assert.equal((await manager.confirm(request)).outcome,'uncertain');
  h.withdrawn = true;
  assert.equal((await manager.confirm(request)).page_id,'30');
  assert.equal(h.calls.filter(x=>x==='POST').length,1);
});
test('Confluence rejects stale approval after final lookup or marker; concurrent confirmation shares the claim', async () => {
  for (const when of ['discard','expire','marker']) {
    const h = confluenceHarness(), entered = deferred(), released = deferred();
    const {manager,request} = await h.open();
    h.lookup = () => { entered.resolve(); return released.promise; };
    const pending = manager.confirm(request);
    await entered.promise;
    assert.notEqual((await manager.confirm(request)).outcome,'succeeded');
    if (when === 'discard') h.set.state = 'discarded';
    if (when === 'expire') h.set = null;
    if (when === 'marker') h.append = row => { if (row.state === 'dispatch') h.set.frozen += '!'; };
    released.resolve();
    assert.equal((await pending).outcome,'no-write');
    assert.ok(!h.calls.includes('POST'));
  }
});
test('Confluence rejects divergent approval, invalid XML, changed redaction, and append failures', async () => {
  for (const text of ['different','bad\x00',KEY]) {
    const h = confluenceHarness();
    h.set.frozen = text;
    if (text !== 'different') h.set.hash = notesHash({text,setId:h.set.id,projectId:h.request.projectId});
    assert.equal((await h.manager().preview(h.request)).status,409);
    assert.deepEqual(h.calls,[]);
  }
  for (const state of ['approved','dispatch']) {
    const h = confluenceHarness(), {manager,request} = await h.open();
    h.append = row => { if (row.state === state) throw new Error('journal unavailable'); };
    assert.notEqual((await manager.confirm(request)).outcome,'succeeded');
    assert.ok(!h.calls.includes('POST'));
  }
});

test('Confluence recovery batches meeting lookups and authorizes each journal entry', async t => {
  const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'confluence-meeting-scan-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  const redactor = makeRedactor([]);
  const record = require('../actions-record.js').createRecord({dir,redactor});
  const binding = {...require('../../core/test/fixtures/confluence-notes-rest.json').binding,approver_email:OWNER};
  const projectId = 'repo:2';
  const binding_hash = createHash('sha256').update(JSON.stringify(binding)).digest('hex');
  for (const id of ['legacy','mine','foreign','deleted']) {
    await record.append({id,kind:'notes',meeting_id:id === 'legacy' ? null : id});
    await record.append({id:'op-'+id,set_id:id,kind:'confluence-publication',state:'dispatch',by:OWNER,
      project_id:projectId,binding_hash,title:'Standup '+id});
  }
  const notes = createNotesManager({record,redactor,roles:{has:() => true},confluenceFor:() => ({binding}),
    mayUseMeeting:() => true,meetings:{get:id => ({mine:{projectId},foreign:{projectId:'repo:9'}})[id]}});
  const read = fs.readFileSync;
  let reads = 0;
  t.mock.method(fs,'readFileSync', (file,...args) => {
    if (path.dirname(file) === dir) reads++;
    return read(file,...args);
  });
  const listing = await notes.confluence.recovery({projectId,email:OWNER,resolveProject:async () => ({projectId})});
  assert.deepEqual(listing.map(entry => entry.set_id),['legacy','mine']);
  assert.ok(reads > 0 && reads <= 2, 'expected at most two reads of one daily journal, saw '+reads);
});

async function prunedNotesFixture(t) {
  const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'confluence-pruned-notes-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  const redactor = makeRedactor([]);
  const record = require('../actions-record.js').createRecord({dir,redactor});
  const binding = {...require('../../core/test/fixtures/confluence-notes-rest.json').binding,approver_email:OWNER};
  const projectId = 'repo:2';
  const binding_hash = createHash('sha256').update(JSON.stringify(binding)).digest('hex');
  // A legacy set keeps its notes row without a meeting; the pruned set's notes row is gone.
  await record.append({id:'legacy',kind:'notes',state:'approved',project_id:projectId});
  for (const id of ['legacy','pruned']) {
    await record.append({id:'op-'+id,set_id:id,kind:'confluence-publication',state:'succeeded',page_id:'30',by:OWNER,
      project_id:projectId,binding_hash,title:'Standup '+id});
  }
  const notes = createNotesManager({record,redactor,roles:{has:() => true},confluenceFor:() => ({binding}),
    mayUseMeeting:() => true,meetings:{get:() => undefined}});
  return {notes, projectId, request:{projectId,email:OWNER,resolveProject:async () => ({projectId})}};
}
test('Confluence recovery listing omits a set whose notes journal row was pruned, keeps a retained row with no meeting', async t => {
  const {notes,request} = await prunedNotesFixture(t);
  assert.deepEqual((await notes.confluence.recovery(request)).map(entry => entry.set_id),['legacy']);
});
test('Confluence status denies a set whose notes journal row was pruned, keeps a retained row with no meeting', async t => {
  const {notes,projectId,request} = await prunedNotesFixture(t);
  assert.equal((await notes.confluence.status({...request,setId:'legacy',operationId:'op-legacy'})).outcome,'succeeded');
  assert.equal(notes.allowedOnLegacyRoute('legacy',projectId,OWNER),true);
  const denied = await notes.confluence.status({...request,setId:'pruned',operationId:'op-pruned'});
  assert.equal(denied.link,undefined);
  assert.equal(denied.status,403);
  assert.equal(notes.allowedOnLegacyRoute('pruned',projectId,OWNER),false);
});

test('Confluence recovery survives the daily prune of its notes row', async t => {
  const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'confluence-daily-prune-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const day0 = '2026-01-01';
  const clock = { t: Date.parse(day0), now() { return this.t; } };
  const redactor = makeRedactor([]);
  const record = require('../actions-record.js').createRecord({ dir, redactor, clock });
  const binding = { ...require('../../core/test/fixtures/confluence-notes-rest.json').binding, approver_email: OWNER };
  const projectId = 'repo:2', meetingId = 'pruned-meeting';
  const binding_hash = createHash('sha256').update(JSON.stringify(binding)).digest('hex');
  const providerCall = t.mock.fn();
  const notes = createNotesManager({ record, redactor, roles: { has: () => true },
    confluenceFor: () => ({ binding, writer: { status: providerCall, publish: providerCall } }),
    mayUseMeeting: () => true, meetings: { get: id => id === meetingId ? { id, projectId } : undefined } });

  await record.append({ id: 'pruned', kind: 'notes', state: 'approved', project_id: projectId, meeting_id: meetingId });
  clock.t += 10 * DAY;
  await record.append({ id: 'legacy', kind: 'notes', state: 'approved', project_id: projectId });
  for (const id of ['legacy', 'pruned']) {
    await record.append({ id: 'op-' + id, set_id: id, kind: 'confluence-publication', state: 'succeeded', page_id: '30',
      by: OWNER, project_id: projectId, binding_hash, title: 'Standup ' + id });
  }

  const request = { projectId, email: OWNER, resolveProject: async () => ({ projectId }) };
  const recoveryIds = async () => (await notes.confluence.recovery(request)).map(entry => entry.set_id);
  const status = setId => notes.confluence.status({ ...request, setId, operationId: 'op-' + setId });
  assert.deepEqual(await recoveryIds(), ['legacy', 'pruned']);
  assert.equal((await status('pruned')).outcome, 'succeeded');

  clock.t += 85 * DAY;
  record.prune();

  assert.equal(fs.existsSync(path.join(dir, `${day0}.jsonl`)), false);
  assert.ok((await record.readDay('2026-01-11')).some(({ entry }) =>
    entry.kind === 'confluence-publication' && entry.set_id === 'pruned' && entry.state === 'succeeded'));
  assert.deepEqual(await recoveryIds(), ['legacy']);
  const denied = await status('pruned');
  assert.equal(denied.status, 403);
  assert.equal(denied.link, undefined);
  assert.equal((await status('legacy')).outcome, 'succeeded');
  assert.equal(providerCall.mock.callCount(), 0);
});

test('post-call source eligibility follows in-call create results, retry state, retention and switch', async () => {
  for (const state of ['done', 'uncertain', 'failed', 'refused', 'rejected', 'expired']) {
    const f = setup();
    const project = { id: 'project', repositories: [{ id: 2, path: 'owner/board' }] };
    let repo = 2, source;
    f.fake.agreedRepository = () => repo;
    f.fake.submitAgreedCard = async (note, email, context) => {
      source = context;
      return { status: 202, action: { id: 'post' } };
    };
    f.manager.startCall(1, { project, writable: true });
    say(f, { kind: 'action', text: 'Title' });
    const [set] = sets(f, project.id);
    const note = set.notes[0].id;
    const propose = what => f.manager.propose(set.id, note, OWNER, { what }, project.id);
    assert.equal((await propose('card')).status, 202);
    f.fake.emit({ type: 'action-updated', action: { id: 'a1', state } });
    f.manager.endCall();
    assert.equal((await approveFor(f, set, OWNER, project.id)).status, 200);
    const eligible = () => sets(f, project.id)[0].notes[0].can_propose_agreed_card === true;
    const retry = ['refused', 'rejected', 'expired'].includes(state);
    assert.equal(eligible(), retry);
    repo = null;
    assert.equal(eligible(), false);
    assert.equal((await propose('agreed_card')).status, 409);
    repo = 9;
    assert.equal(eligible(), false);
    repo = 2;
    assert.equal((await propose('agreed_card')).status, retry ? 202 : 409);
    if (!retry) continue;
    assert.equal(eligible(), false);
    assert.equal(source.current(OWNER), true);
    if (state === 'expired') await f.clock.advance(DAY);
    else await f.manager.discard(set.id, OWNER, project.id);
    assert.equal(source.current(OWNER), false);
  }
});

test('a decision delivered before agreed-card staging returns stays on the note', async () => {
  const f = setup();
  const project = { id: 'project', repositories: [{ id: 2, path: 'owner/board' }] };
  f.fake.agreedRepository = () => 2;
  const set = await ended(f, { project });
  const noteId = set.notes.find(n => n.kind === 'action').id;
  await approveFor(f, set, OWNER, project.id);
  f.fake.submitAgreedCard = async () => {
    const action = { id: 'early', origin: 'approved_note', set_id: set.id, note_id: noteId };
    f.fake.emit({ type: 'action-pending', action });
    f.fake.emit({ type: 'action-updated', action: { ...action, state: 'done', card: { card_key: 'CARD-1' } } });
    return { status: 202, action };
  };
  assert.equal((await f.manager.propose(set.id, noteId, OWNER, { what: 'agreed_card' }, project.id)).status, 202);
  const [proposal] = sets(f, project.id)[0].proposals;
  assert.deepEqual([proposal.id, proposal.state, proposal.card_key], ['early', 'done', 'CARD-1']);
});

function agreedActions(repository, flags, writes) {
  return ({ clock, record, redactor, roles }) => require('../actions.js').createActionManager({
    enabled: true, scope: { writes_enabled: true, notes_enabled: true, agreed_items_enabled: true,
      source: { repository_id: repository.id }, ...flags },
    roles, redactor, record: { ...record, unfinished: () => [] }, clock: { now: () => clock.now() },
    rebind: async projectId => ({ projectId, writable: true, repositories: [repository] }),
    writer: { apply: async (...args) => { writes.push(args); return { outcome: 'done' }; } },
  });
}

async function agreedNotes(owners) {
  const project = { id: 'project', name: 'Factory', repositories: [{ id: 2, path: 'owner/board' }] };
  const writes = [];
  const f = setup({ createActions: agreedActions(project.repositories[0], { agreed_card_details_enabled: true }, writes) });
  await f.actions.recover();
  f.clock.t = Date.parse('2026-12-23T23:59:00Z');
  f.manager.startCall(1, { project, writable: true });
  for (const owner of owners) say(f, { kind: 'action', text: 'Review the plan.', owner });
  f.clock.t += 120000;
  f.manager.endCall();
  const list = () => sets(f, project.id)[0];
  const propose = note => f.manager.propose(list().id, note.id, OWNER, { what: 'agreed_card' }, project.id);
  return { ...f, list, propose, writes, project };
}

test('agreed card carries the approved owner', async () => {
  const f = await agreedNotes(['Ada']);
  const set = f.list();
  assert.equal((await approveFor(f, set, OWNER, f.project.id)).status, 200);
  assert.equal((await f.propose(set.notes[0])).status, 202);
  const [item] = f.actions.list(false, OWNER).pending;
  assert.equal(item.args.description, 'Owner: Ada\nFrom the standup notes of 2026-12-23.');
  assert.match(item.effects.text, /description is included on the card only/);
  assert.deepEqual(f.writes, []);
});

test('owner spacing change voids the page approval', async () => {
  const f = await agreedNotes(['Ada Lovelace']);
  const set = f.list(), [note] = set.notes;
  assert.equal((await f.manager.edit(set.id, note.id, OWNER, {
    kind: 'action', text: note.text, owner: 'Ada  Lovelace' }, f.project.id)).status, 200);
  assert.equal(f.list().markdown, set.markdown);
  assert.equal((await f.manager.approve(set.id, OWNER, set.hash, f.project.id)).status, 409);
  assert.equal(f.list().state, 'open');
});

test('agreed card without an owner lists and stages just the start date source', async () => {
  const f = await agreedNotes([undefined]);
  assert.equal((await approveFor(f, f.list(), OWNER, f.project.id)).status, 200);
  const [note] = f.list().notes;
  assert.equal(note.agreed_card_description, 'From the standup notes of 2026-12-23.');
  assert.equal((await f.propose(note)).status, 202);
  assert.equal(f.actions.list().pending[0].args.description, note.agreed_card_description);
});

for (const flags of [{}, { agreed_card_details_enabled: false }]) {
  test('agreed card preserves legacy approval, payload and publication with details ' +
      (Object.hasOwn(flags, 'agreed_card_details_enabled') ? 'false' : 'absent'), async () => {
    const { hashPayload } = require('@rfactory/core/src/actions/allowlist.js');
    const f = await publicationSetup({ createActions: agreedActions({ id: 42, path: 'org/notes' }, flags, []) });
    const list = () => sets(f, 'p1')[0];
    const set = list(), note = set.notes.find(n => n.kind === 'action');
    const markdown = toMarkdown(set, { approver: OWNER, redactor: makeRedactor([KEY]) });
    const page = notesHash({ text: markdown, setId: set.id, projectId: 'p1' });
    const hash = hashPayload({ page, actions: [{ id: note.id, text: note.text }] });
    assert.equal(set.hash, hash);
    assert.equal(note.can_propose_agreed_card, true);
    assert.ok(!Object.hasOwn(note, 'agreed_card_description'));
    const download = () => f.manager.download(set.id, 'p1').then(file => file.body);
    const bytes = await download();
    assert.equal(bytes, markdown);
    const preview = await f.pub.preview(f.request);
    assert.equal(preview.markdown, bytes);
    assert.equal((await f.manager.propose(set.id, note.id, OWNER, { what: 'agreed_card' }, 'p1')).status, 202);
    const row = f.lines.find(entry => entry.state === 'proposed');
    const payload = { id: row.id, origin: 'approved_note', action: 'create_card',
      args: { title: note.text, status: 'backlog', repository_id: 42 },
      effects: { startsWork: false, stages: [], github: true, text: "Create card 'Write the plan.'. This opens or updates its GitHub issue." },
      project_id: 'p1', repository_id: 42, repository_path: 'org/notes', note_id: note.id,
      set_id: set.id, meeting_id: null, source_hash: hash, proposed_by: OWNER, proposed_at: set.ended_at,
      expires_at: new Date(Date.parse(set.ended_at) + 600000).toISOString() };
    assert.deepEqual(row, { ...payload, hash: hashPayload(payload), state: 'proposed' });
    assert.equal(list().notes.find(n => n.id === note.id).can_propose_agreed_card, undefined);
    assert.equal(await download(), bytes);
    assert.equal((await f.pub.confirm(f.confirmWith(preview))).outcome, 'succeeded');
    assert.deepEqual(f.writes.map(write => write.content), [bytes]);
  });
}
