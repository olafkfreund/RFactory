'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHearing } = require('../../core/src/call/hearing.js');
const { participants, turns, manifest, speechPause, turnState, judge, meetingAccess } = require('./standup.js');

for (const mode of ['platform', 'audio']) {
  test(`participant lists and manifest in ${mode}`, () => {
    assert.equal(participants().length, 6);
    for (const n of [4, 11, 6.5, 'x']) assert.throws(() => participants(n));
    for (let n = 5; n <= 10; n++) {
      const people = participants(n);
      assert.equal(new Set(people.map(person => person.name)).size, n);
      const full = turns(n, mode);
      assert.equal(new Set(full.map(turn => turn.id)).size, full.length);
      assert.ok(full.every(turn => /^[a-z0-9-]+$/.test(turn.id)));
      for (const person of people) {
        assert.deepEqual(full.filter(turn => turn.id.startsWith(person.id + '-')).map(turn => turn.kind), ['update', 'ask']);
      }
      assert.equal(full[full.findIndex(turn => turn.id === 'p1-ask') + 1].id, 'followup');
      assert.equal(full.filter(turn => turn.id === 'note').length, 1);
      assert.equal(full.at(-1).id, 'leave');
      assert.equal(full[0].id === 'warmup', mode === 'platform');
      const missing = turns(n, mode, people.slice(1).map(person => person.id));
      assert.ok(missing.every(turn => turn.guest.id !== 'p1'));
      for (const turn of missing.filter(turn => !turn.id.startsWith('p'))) assert.equal(turn.guest.id, 'p2');
      const waves = new Map(manifest(n, mode).map(turn => [turn.wav, turn]));
      for (let mask = 0; mask < 2 ** n; mask++) {
        const joined = people.filter((_, i) => mask & (1 << i)).map(person => person.id);
        for (const turn of turns(n, mode, joined)) assert.deepEqual(waves.get(turn.wav), turn);
      }
    }
  });

  test(`real hearing classifies every manifest line in ${mode}, with or without the comma`, () => {
    const updates = manifest(10, mode).filter(turn => turn.kind === 'update');
    assert.equal(new Set(updates.map(turn => turn.text)).size, 10);
    for (const comma of [true, false]) {
      const heard = [];
      const hearing = createHearing({ notes: true, stageStop: true, testWatch: true,
        captionsMode: mode === 'platform', onAddressed: item => heard.push(item.kind) });
      for (const turn of manifest(10, mode)) {
        if (turn.kind !== 'update') assert.match(turn.text, /^Hey Factory, /);
        const text = comma ? turn.text : turn.text.replace('Hey Factory,', 'Hey Factory');
        hearing.heard({ id: turn.wav, speaker: turn.guest.name, text, settled: true,
          source: mode === 'audio' ? 'audio' : 'caption' });
        if (turn.kind === 'ask') {
          assert.equal(heard.length, 1, turn.wav);
          assert.ok(['question', 'standup', 'next'].includes(heard[0]), turn.wav);
        } else assert.deepEqual(heard, turn.kind === 'update' ? [] : [turn.kind], turn.wav);
        heard.length = 0;
      }
    }
  });
}

const stamp = seconds => new Date(seconds * 1000).toISOString();
const action = { id: 'new', kind: 'action', owner: 'Dev', text: 'Update the runbook' };
const notes = (...items) => ({ type: 'notes', generation: 1, set: { id: 'set', notes: items } });
const answer = { type: 'answer', text: 'synthetic answer' };
const stopped = { type: 'state', state: 'stopped' };
const stopping = { type: 'log', message: 'stopping: asked' };
const questionName = 'p1-ask';

function fixture({ mode = 'platform', changes = {}, before = [], tail = [], stop = {}, early = false,
  noLimits = false, noDiscard = false, missing = [], only, access } = {}) {
  const script = turns(6, mode, participants().filter(guest => !missing.includes(guest.id)).map(guest => guest.id))
    .filter(turn => !only || only.includes(turn.id));
  const events = before.map(event => ({ ...event, received_at: stamp(0) }));
  const log = participants().map(guest => ({ rec: 'guest', id: guest.id, joined: !missing.includes(guest.id) }));
  if (access !== undefined) log.push({ rec: 'meetings', access });
  const state = {};
  for (const [index, turn] of script.entries()) {
    const start = (index + 1) * 200;
    const question = { type: 'question', kind: turn.kind === 'ask' ? 'question' : turn.kind,
      text: turn.text.slice('Hey Factory, '.length).toUpperCase().replace(/[^A-Z ]/g, ''), speaker: turn.guest.name };
    const normal = turn.kind === 'update' ? [] : [question,
      ...(turn.kind === 'ask' ? [answer] : turn.kind === 'note' ? [notes(action)] : [stopping, stopped])];
    const window = (changes[turn.id] ? changes[turn.id](normal, question) : normal)
      .map((event, offset) => ({ received_at: stamp(start + offset), ...event }));
    const cursor = events.length;
    const asked_at = stamp(start - 1);
    const ended_at = stamp(start + 99);
    const notesBefore = events.findLast(event => event.type === 'notes')?.set.notes.map(note => note.id);
    events.push(...window);
    log.push({ rec: 'turn', id: turn.id, cursor, asked_at, end_cursor: events.length, ended_at });
    state[turn.id] = turnState(turn, window, { mode, askedAt: asked_at, now: ended_at, notesBefore, readerAlive: !early });
  }
  if (!noLimits) events.push({ type: 'limits', spent_usd: 0.1 });
  events.push(...tail);
  log.push({ rec: 'stop', idle: true, fallback: false, ...stop }, { rec: 'reader', exited_early: early });
  if (!noDiscard) log.push({ rec: 'discard', set: 'set', ok: true });
  const report = judge(events, log, mode).join('\n');
  return { report, state, events, log };
}

function includes(report, line) {
  assert.ok(report.split('\n').includes(line), line + '\n' + report);
}

for (const mode of ['platform', 'audio']) {
  test(`passing ${mode} timeline through state and judge`, () => {
    const { report, state } = fixture({ mode });
    assert.ok(Object.values(state).every(result => result.state === 'done'));
    assert.doesNotMatch(report, /^(FAIL |.*synthetic answer|.*how many cards)/mi);
    includes(report, 'standup-guests 6/6');
    includes(report, 'standup-spend 0.1');
    includes(report, 'PASS standup-note');
    includes(report, 'PASS standup-note-owner');
    includes(report, 'PASS standup-leave');
    includes(report, 'PASS standup-notes-discard');
    includes(report, 'standup-p1-update-no-wake no false wake observed');
    includes(report, 'standup-p1-ask-seconds 1');
    includes(report, mode === 'audio' ? 'NOT CHECKED standup-p1-ask-speaker: audio has no speaker attribution'
      : 'PASS standup-p1-ask-speaker');
    for (const check of ['start', 'generation', 'stream', 'join', 'hearing', 'greeting']) {
      assert.doesNotMatch(report, new RegExp(` standup-${check}(?:$|:)`, 'm'));
    }
  });
}

test('a question before asked is counted', () => {
  const { report, state } = fixture({ changes: { [questionName]: ([question, reply]) =>
    [{ ...question, received_at: stamp(598) }, reply] } });
  assert.equal(state[questionName].state, 'done');
  includes(report, 'PASS standup-p1-ask-answered');
});

// #170: audio transcripts are not exact; audio matches the heard question on its kind only
test('a misheard question passes in audio and stays ambiguous in captions', () => {
  const misheard = ([q, a]) => [{ ...q, text: 'HOW MANY CARS ARE IN PROGRESS' }, a];
  const audio = fixture({ mode: 'audio', changes: { [questionName]: misheard } });
  assert.equal(audio.state[questionName].state, 'done');
  includes(audio.report, `PASS standup-${questionName}-answered`);
  const captions = fixture({ changes: { [questionName]: misheard } });
  assert.deepEqual(captions.state[questionName], { state: 'failed', reason: 'ambiguous' });
  const note = fixture({ mode: 'audio', changes: { note: ([q, ...rest]) => [{ ...q, text: 'ACTION ITEM FOR DEATH UPDATE THE REMBUP BY FRIDAY' }, ...rest] } });
  assert.equal(note.state.note.state, 'done');
  const wrongKind = fixture({ mode: 'audio', changes: { note: ([q, ...rest]) => [{ ...q, kind: 'next' }, ...rest] } });
  assert.deepEqual(wrongKind.state.note, { state: 'failed', reason: 'ambiguous' });
  // a question with no content word of its own script (a late transcript of another turn) stays ambiguous
  for (const text of ['give a standup', 'HOW MANY CARDS ARE IN PROGRESS', 'which card has the highest priority']) {
    const stray = fixture({ mode: 'audio', changes: { 'p4-ask': ([q, a]) => [{ ...q, kind: 'question', text }, a] } });
    assert.deepEqual(stray.state['p4-ask'], { state: 'failed', reason: 'ambiguous' }, text);
  }
  for (const [id, text] of [['p3-ask', 'which cars are in the back log'], ['p2-ask', 'what is block']]) {
    const split = fixture({ mode: 'audio', changes: { [id]: ([q, a]) => [{ ...q, text }, a] } });
    assert.equal(split.state[id].state, 'done', text);
  }
  const followup = fixture({ mode: 'audio', changes: { followup: ([q, a]) => [{ ...q, text: 'in which of those is the oldest' }, a] } });
  assert.equal(followup.state.followup.state, 'done');
});

test('speaker mismatch is scored in captions', () => {
  const { report, state } = fixture({ changes: { [questionName]: ([question, reply]) => [{ ...question, speaker: 'Ben' }, reply] } });
  assert.equal(state[questionName].state, 'done');
  includes(report, 'FAIL standup-p1-ask-speaker: wrong speaker');
});

for (const [title, id, change, suffix] of [
  ['question during update', 'p1-update', (_, q) => [{ ...q, kind: 'question' }, answer], 'no-wake'],
  ['wrong phrase', questionName, ([q, a]) => [{ ...q, text: 'something else' }, a], 'heard'],
  ['second question', questionName, ([q, a]) => [q, q, a], 'heard'],
  ['ordinary question during note', 'note', ([q, ...rest]) => [{ ...q, kind: 'next' }, ...rest], 'heard'],
]) {
  test(`${title} is ambiguous and still allows leave`, () => {
    const { report, state } = fixture({ changes: { [id]: change } });
    assert.deepEqual(state[id], { state: 'failed', reason: 'ambiguous' });
    includes(report, `FAIL standup-${id}-${suffix}: ambiguous`);
    includes(report, 'PASS standup-unexpected');
    if (id !== 'note') includes(report, 'SKIP standup-p2-ask-heard');
    includes(report, 'PASS standup-leave');
  });
}

test('missing question continues and an answer before the next question cannot score', () => {
  const { report, state } = fixture({ changes: { [questionName]: () => [], followup: ([q]) => [answer, q] } });
  assert.equal(state[questionName].reason, 'no question');
  assert.equal(state.followup.reason, 'no answer');
  includes(report, 'FAIL standup-p1-ask-heard: no question');
  includes(report, 'PASS standup-followup-heard');
  includes(report, 'FAIL standup-followup-answered: no answer');
});

for (const prefix of ['brain', 'source']) {
  test(`${prefix} failure before answer fails the turn`, () => {
    const { report, state } = fixture({ changes: { [questionName]: ([q, a]) => [q, { type: 'log', message: `${prefix} failed: private` }, a] } });
    assert.equal(state[questionName].reason, 'lookup failed');
    includes(report, 'FAIL standup-p1-ask-answered: lookup failed');
    assert.doesNotMatch(report, /private/);
  });
}

test('heard without an answer skips later scored turns even if a late answer is present', () => {
  const { report, state } = fixture({ changes: { [questionName]: ([q]) => [q] } });
  assert.equal(state[questionName].reason, 'no answer');
  includes(report, 'FAIL standup-p1-ask-answered: no answer');
  includes(report, 'SKIP standup-followup-answered');
});

test('a note already present at the cursor cannot pass', () => {
  const { report, state } = fixture({ before: [notes(action)] });
  assert.equal(state.note.reason, 'no new action item');
  includes(report, 'FAIL standup-note: no new action item');
});

test('a new note passes even with a wrong owner', () => {
  const { report, state } = fixture({ before: [notes({ ...action, id: 'old' })],
    changes: { note: ([q]) => [q, notes({ ...action, owner: 'Ana' })] } });
  assert.equal(state.note.state, 'done');
  includes(report, 'PASS standup-note');
  includes(report, 'NOT CHECKED standup-note-owner: owner did not contain Dev');
  assert.doesNotMatch(report, /^FAIL /m);
});

for (const event of [{ type: 'question', kind: 'action' }, { type: 'action-pending' },
  { type: 'share-update' }, { type: 'investigation-updated' }]) {
  test(`${event.kind ?? event.type} is unexpected and takes precedence over ambiguity`, () => {
    const { report, state } = fixture({ changes: { 'p1-update': (_, q) => [{ ...q, kind: 'question' }, event] },
      stop: { fallback: true } });
    assert.equal(state['p1-update'].reason, 'unexpected');
    includes(report, 'FAIL standup-unexpected: unexpected call event');
    includes(report, 'SKIP standup-leave');
    assert.doesNotMatch(report, /^FAIL standup-leave/m);
  });
}

test('event reader exiting early fails the run', () => {
  const { report, state } = fixture({ early: true, changes: { leave: ([q]) => [q] } });
  assert.equal(state.leave.reason, 'event reader exited');
  includes(report, 'FAIL standup-stream-ended: event reader exited early');
});

test('a reader exit after a completed turn preserves its score', () => {
  for (const [id, check] of [
    ['p1-ask', 'p1-ask-answered'], ['note', 'note'], ['p1-update', 'p1-update-no-wake'],
  ]) {
    const { report, state } = fixture({ early: true, noLimits: true, only: [id] });
    includes(report, `PASS standup-${check}`);
    includes(report, 'FAIL standup-stream-ended: event reader exited early');
    assert.equal(state[id].state, 'done');
  }
});

test('a reader exit during an answer pause fails the pending turn', () => {
  const turn = turns(6, 'platform').find(item => item.id === questionName);
  const state = turnState(turn, [
    { type: 'question', kind: 'question', text: turn.text.slice('Hey Factory, '.length), received_at: stamp(0) },
    { ...answer, received_at: stamp(1) },
  ], { askedAt: stamp(0), now: stamp(2), readerAlive: false });
  assert.deepEqual(state, { state: 'failed', reason: 'event reader exited' });
});

for (const [title, change, stop, why] of [
  ['bot removed', ([q]) => [q, { type: 'state', state: 'removed' }], {}, 'call ended'],
  ['stop without spoken stop log', ([q]) => [q, stopped], {}, 'spoken stop not confirmed'],
  ['fallback DELETE', normal => normal, { fallback: true }, 'fallback stop required'],
]) {
  test(`leave fails on ${title}`, () => {
    const { report, state } = fixture({ changes: { leave: change }, stop });
    if (stop.fallback) assert.equal(state.leave.state, 'done');
    else assert.equal(state.leave.reason, why);
    includes(report, `FAIL standup-leave: ${why}`);
  });
}

test('missing warm-up is unscored and the run continues', () => {
  const { report, state } = fixture({ changes: { warmup: () => [] } });
  assert.equal(state.warmup.reason, 'no question');
  includes(report, 'standup-warmup heard=no');
  assert.doesNotMatch(report, /^FAIL /m);
});

test('a failed warm-up followed by leave cannot pass without a scored turn', () => {
  for (const warmup of [
    ([question, reply]) => [{ ...question, text: 'wrong phrase' }, reply],
    ([question]) => [question],
    ([question]) => [question, { type: 'log', message: 'brain failed' }],
  ]) {
    const { report } = fixture({ only: ['warmup', 'leave'], changes: { warmup } });
    includes(report, 'PASS standup-leave');
    includes(report, 'FAIL standup-scored: no scored turn ran');
  }
});

test('missing limits leaves spend unavailable', () => {
  const { report } = fixture({ noLimits: true });
  includes(report, 'standup-spend unavailable');
});

// #169: the observer's meeting access only adds a hint; the verdict stays FAIL
test('meeting access classifies the meeting list reply', () => {
  for (const [status, body, expected] of [
    ['200', '{"meetings":[],"active_href":null}', true], ['200', '{"meetings":{}}', 'unknown'], ['200', '{}', 'unknown'],
    ['404', '{"error":"meeting-unavailable"}', false], ['404', '{"error":"not-found"}', 'unknown'],
    ['500', '{"error":"meeting-unavailable"}', 'unknown'], ['', '', 'unknown'], ['000', '', 'unknown'],
    ['404', 'not json', 'unknown'], ['200', 'null', 'unknown'],
  ]) assert.equal(meetingAccess(status, body), expected, `${status} ${body}`);
});

const hint = "FAIL standup-note: no new action item; the observer has no meeting access, so a meeting's notes may be hidden from it";
test('a refused meeting list with no notes event adds the access hint and still fails', () => {
  const { report } = fixture({ access: false, noDiscard: true, changes: { note: ([q]) => [q] } });
  includes(report, hint);
  includes(report, 'SKIP standup-note-owner');
  includes(report, 'PASS standup-leave');
});

test('a visible nonmatching note, a confirmed or unknown access, or an old run log fails without the hint', () => {
  const cases = [
    { access: false, changes: { note: ([q]) => [q, notes({ ...action, text: 'Fix the pager.' })] } },
    { access: true, noDiscard: true, changes: { note: ([q]) => [q] } },
    { access: 'unknown', noDiscard: true, changes: { note: ([q]) => [q] } },
    { noDiscard: true, changes: { note: ([q]) => [q] } },
  ];
  for (const options of cases) {
    const { report } = fixture(options);
    includes(report, 'FAIL standup-note: no new action item');
    assert.ok(!report.includes('meeting access'), JSON.stringify(options));
  }
});

test('a refused meeting list does not change a passing note', () => {
  const { report } = fixture({ access: false });
  includes(report, 'PASS standup-note');
});

// #173: audio writes "runbook" as "Remba"; an audio note matches on a content word of its script
test('an audio note matches on content; captions still needs runbook', () => {
  const heard = text => ({ note: ([q]) => [q, notes({ ...action, text })] });
  assert.equal(fixture({ mode: 'audio', changes: heard('Update the Remba by Friday.') }).state.note.state, 'done');
  assert.equal(fixture({ mode: 'audio', changes: heard('Fix the pager.') }).state.note.reason, 'no new action item');
  // review: one generic script word is not enough
  for (const text of ['Update the sprint board.', 'Dev to update the screenshots.', 'Upgrade steps by Friday.', 'Itemize the backlog.'])
    assert.equal(fixture({ mode: 'audio', changes: heard(text) }).state.note.reason, 'no new action item', text);
  assert.equal(fixture({ mode: 'audio', changes: heard('Update the run book.') }).state.note.state, 'done');
  assert.equal(fixture({ changes: heard('Update the Remba by Friday.') }).state.note.reason, 'no new action item');
  assert.equal(fixture({ changes: heard('Update the runbook by Friday.') }).state.note.state, 'done');
});

test('no notes skips discard', () => {
  const { report } = fixture({ noDiscard: true, changes: { note: ([q]) => [q] } });
  includes(report, 'SKIP standup-notes-discard');
});

test('a missing first guest is skipped and p2 can lead', () => {
  const { report } = fixture({ missing: ['p1'] });
  includes(report, 'FAIL standup-guest-p1: guest did not join');
  includes(report, 'SKIP standup-p1-ask-heard');
  includes(report, 'PASS standup-followup-speaker');
  includes(report, 'PASS standup-leave');
});

test('speech pause is bounded and turn state waits for it', () => {
  assert.equal(speechPause({ type: 'answer', text: '' }), 3);
  assert.equal(speechPause({ type: 'answer', text: 'a'.repeat(24) }), 5);
  assert.equal(speechPause({ type: 'answer', text: 'a'.repeat(1000) }), 60);
  assert.equal(speechPause({ type: 'notes' }), 8);
  // #173: audio waits out a slower speaking rate; captions is unchanged
  assert.equal(speechPause({ type: 'answer', text: 'a'.repeat(234) }, 'audio'), 38);
  assert.equal(speechPause({ type: 'answer', text: 'a'.repeat(234) }, 'platform'), 23);
  assert.equal(speechPause({ type: 'answer', text: 'a'.repeat(1000) }, 'audio'), 90);
  assert.equal(speechPause({ type: 'notes' }, 'audio'), 12);
  const turn = turns(6, 'audio').find(item => item.id === questionName);
  const question = { type: 'question', kind: 'question', text: turn.text.slice('Hey Factory, '.length), received_at: stamp(1) };
  const reply = { ...answer, received_at: stamp(2) };
  assert.equal(turnState(turn, [question, reply], { mode: 'audio', askedAt: stamp(0), now: stamp(3) }).state, 'pending');
});

test('CLI validates usage and derives the note baseline at the cursor', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'standup-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'events.jsonl');
  const logFile = path.join(dir, 'run.jsonl');
  const run = (...args) => spawnSync(process.execPath, [require.resolve('./standup.js'), ...args], {
    encoding: 'utf8', env: { ...process.env, VERIFY_TURN_WAIT: '95', VERIFY_ANSWER_WAIT: '60' },
  });
  const { events, log } = fixture({ before: [notes(action)] });
  const note = log.find(record => record.id === 'note');
  const write = (name, records) => fs.writeFileSync(name, records.map(record => JSON.stringify(record)).join('\n') + '\n');
  write(file, events.slice(0, note.end_cursor));
  assert.equal(run('state', 'note', file, String(note.cursor), note.asked_at, 'platform').stdout.trim(), 'failed no new action item');
  write(file, events);
  write(logFile, log);
  const result = run('judge', file, logFile, 'platform');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /^FAIL standup-note: no new action item$/m);
  assert.equal(run('manifest', '4', 'audio').status, 2);
  assert.match(run('turns', '5', 'platform', 'p2,p3').stdout, /^warmup\tp2\tp2-warmup$/m);
});
