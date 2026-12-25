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
      for (const turn of [...manifest(10, mode), ...manifest(10, mode, 'overlap').filter(item => item.wav === 'after')]) {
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
  noLimits = false, noDiscard = false, missing = [], only, access, elapsed = 99 } = {}) {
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
    const ended_at = stamp(start + elapsed);
    const notesBefore = events.findLast(event => event.type === 'notes')?.set.notes.map(note => note.id);
    events.push(...window);
    log.push({ rec: 'turn', id: turn.id, cursor, asked_at, end_cursor: events.length, ended_at });
    state[turn.id] = turnState(turn, window.filter(event => event.received_at <= ended_at),
      { mode, askedAt: asked_at, now: ended_at, notesBefore, readerAlive: !early });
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

// #190: Meet's captions can drop the first word of a fresh request; the "please" lead-in exists to be lost
test('a captions command heard without its leading "please" passes; other text stays ambiguous', () => {
  const heardAs = text => ([q, ...rest]) => [{ ...q, text }, ...rest];
  const lost = demo({ changes: { share: heardAs('SHARE THE BOARD'), card: heardAs('CREATE A CARD FOR THE LOGIN TIMEOUT') } });
  assert.equal(lost.state.share.state, 'done');
  assert.equal(lost.state.card.state, 'done');
  const other = demo({ changes: { share: heardAs('THE BOARD'), card: heardAs('please create a card for the logging timeout.') } });
  for (const id of ['share', 'card']) assert.deepEqual(other.state[id], { state: 'failed', reason: 'ambiguous' }, id);
});

// #202 demo7: Meet changed the card line's words and captioned "goodbye." as "by goodbye?"
test('a captions card turn passes on "card ... login" and a leave turn on its kind', () => {
  const heardAs = text => ([q, ...rest]) => [{ ...q, text }, ...rest];
  const demo7 = demo({ changes: { card: heardAs('please create a card for the login time on any factory demo.'),
    leave: heardAs('by goodbye?') } });
  assert.equal(demo7.state.card.state, 'done');
  assert.equal(demo7.state.leave.state, 'done');
  assert.equal(demo({ changes: { leave: heardAs('good bye') } }).state.leave.state, 'done');
  for (const text of ['please create a card for the logging timeout.', 'please create the login page.']) {
    assert.deepEqual(demo({ changes: { card: heardAs(text) } }).state.card, { state: 'failed', reason: 'ambiguous' }, text);
  }
});

// #190 r17/demo4: Meet's captions change a word; a captions note turn passes on its kind and its own note pattern
test('a captions note turn heard with a word changed passes on its own pattern; others stay exact', () => {
  const heardAs = text => ([q, ...rest]) => [{ ...q, text }, ...rest];
  const r17 = fixture({ changes: { note: heardAs('please note that an action item for Dev update the runbook by Friday.') } });
  assert.equal(r17.state.note.state, 'done');
  for (const text of ['PLEASE NOTE THE WEATHER IS NICE', 'please note the decision we ship the login fix on Friday.']) {
    assert.deepEqual(fixture({ changes: { note: heardAs(text) } }).state.note, { state: 'failed', reason: 'ambiguous' }, text);
  }
  const demo4 = demo({ changes: { decision: heardAs('please note the decision we ship to login fix on Friday.') } });
  assert.equal(demo4.state.decision.state, 'done');
  const share = demo({ changes: { share: heardAs('please share the bored.') } });
  assert.deepEqual(share.state.share, { state: 'failed', reason: 'ambiguous' });
});

// #170: audio transcripts are not exact; audio matches the heard question on its kind only
test('a misheard question passes in audio and in captions; a stray one stays ambiguous', () => {
  const misheard = ([q, a]) => [{ ...q, text: 'HOW MANY CARS ARE IN PROGRESS' }, a];
  const audio = fixture({ mode: 'audio', changes: { [questionName]: misheard } });
  assert.equal(audio.state[questionName].state, 'done');
  includes(audio.report, `PASS standup-${questionName}-answered`);
  const captions = fixture({ changes: { [questionName]: misheard } });
  assert.equal(captions.state[questionName].state, 'done');
  const note = fixture({ mode: 'audio', changes: { note: ([q, ...rest]) => [{ ...q, text: 'ACTION ITEM FOR DEATH UPDATE THE REMBUP BY FRIDAY' }, ...rest] } });
  assert.equal(note.state.note.state, 'done');
  const wrongKind = fixture({ mode: 'audio', changes: { note: ([q, ...rest]) => [{ ...q, kind: 'next' }, ...rest] } });
  assert.deepEqual(wrongKind.state.note, { state: 'failed', reason: 'ambiguous' });
  // a question with no content word of its own script (a late transcript of another turn) stays ambiguous
  for (const text of ['give a standup', 'HOW MANY CARDS ARE IN PROGRESS', 'which card has the highest priority']) {
    for (const mode of ['audio', 'platform']) {
      const stray = fixture({ mode, changes: { 'p4-ask': ([q, a]) => [{ ...q, kind: 'question', text }, a] } });
      assert.deepEqual(stray.state['p4-ask'], { state: 'failed', reason: 'ambiguous' }, `${mode}: ${text}`);
    }
  }
  for (const [id, text] of [['p3-ask', 'which cars are in the back log'], ['p3-ask', 'which cards are in the back clock'], ['p2-ask', 'what is block']]) {
    for (const mode of ['audio', 'platform']) {
      const split = fixture({ mode, changes: { [id]: ([q, a]) => [{ ...q, text }, a] } });
      assert.equal(split.state[id].state, 'done', `${mode}: ${text}`);
    }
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

const speaking = { type: 'bot-speech', state: 'speaking' };
const idle = { type: 'bot-speech', state: 'idle', result: 'done' };
const received = (event, offset) => ({ ...event, received_at: stamp(200 + offset) });
const speechDone = { state: 'done', pause: 2 };

function speechTurn(change, elapsed, { mode = 'platform', id = questionName, early = false } = {}) {
  const { state, report } = fixture({ mode, early, noLimits: early, elapsed, only: [id], changes: { [id]: change } });
  return { state: state[id], report };
}

for (const [mode, cap] of [['platform', 60], ['audio', 90]]) {
  test(`a long ${mode} answer settles 2 seconds after its idle, including a cue already speaking`, () => {
    const change = ([q, a]) => [q, speaking, { ...a, text: 'a'.repeat(237) }, received(idle, 6)];
    const pending = speechTurn(change, 7.999, { mode });
    assert.deepEqual(pending.state, { state: 'pending' });
    includes(pending.report, 'FAIL standup-p1-ask-answered: turn incomplete');
    const done = speechTurn(change, 8, { mode });
    assert.deepEqual(done.state, speechDone);
    includes(done.report, 'PASS standup-p1-ask-answered');
  });

  test(`a reply in ${mode} stays pending until the cap without an eligible idle`, () => {
    const change = ([q, a]) => [q, a, speaking];
    assert.deepEqual(speechTurn(change, cap, { mode }).state, { state: 'pending' });
    for (const delay of [0, 0.001]) {
      const late = normal => [...change(normal), received(idle, 1 + cap + delay)];
      const { state, report } = speechTurn(late, 1 + cap, { mode });
      assert.deepEqual(state, { state: 'failed', reason: 'bot still speaking' });
      includes(report, 'FAIL standup-p1-ask-answered: bot still speaking');
      includes(speechTurn(late, 4 + cap, { mode }).report, 'FAIL standup-p1-ask-answered: bot still speaking');
    }
    const justBefore = normal => [...change(normal), received(idle, cap)];
    assert.deepEqual(speechTurn(justBefore, 1 + cap, { mode }).state, { state: 'pending' });
    const done = speechTurn(justBefore, 2 + cap, { mode });
    assert.deepEqual(done.state, speechDone);
    includes(done.report, 'PASS standup-p1-ask-answered');
  });
}

test('a note confirmation settles two seconds after bot speech ends', () => {
  const change = normal => [...normal, speaking, idle];
  assert.deepEqual(speechTurn(change, 4.999, { id: 'note' }).state, { state: 'pending' });
  const { state, report } = speechTurn(change, 5, { id: 'note' });
  assert.deepEqual(state, speechDone);
  includes(report, 'PASS standup-note');
});

test('no bot speech before the length pause preserves the live and recorded fallback', () => {
  const pause = speechPause(answer);
  for (const change of [
    normal => normal,
    ([q, a]) => [q, idle, received(a, 1)],
    ([q, a]) => [q, speaking, received(idle, 0.9), received(a, 1)],
    normal => [...normal, received(speaking, 1 + pause + 0.001)],
  ]) {
    assert.deepEqual(speechTurn(change, pause + 0.999).state, { state: 'pending' });
    const { state, report } = speechTurn(change, 1 + pause);
    assert.deepEqual(state, { state: 'done', pause });
    includes(report, 'PASS standup-p1-ask-answered');
    includes(speechTurn(change, 2 + pause).report, 'PASS standup-p1-ask-answered');
  }
});

test('bot speech restarts the tail only if it starts less than two seconds after idle', () => {
  const first = normal => [...normal, received(idle, 2)];
  const restart = normal => [...first(normal), received(speaking, 3), received(idle, 5)];
  const waiting = speechTurn(restart, 4);
  assert.deepEqual(waiting.state, { state: 'pending' });
  includes(waiting.report, 'FAIL standup-p1-ask-answered: turn incomplete');
  const done = speechTurn(restart, 7);
  assert.deepEqual(done.state, speechDone);
  includes(done.report, 'PASS standup-p1-ask-answered');
  for (const offset of [4, 5]) {
    const late = speechTurn(normal => [...first(normal), received(speaking, offset)], offset);
    assert.deepEqual(late.state, speechDone);
    includes(late.report, 'PASS standup-p1-ask-answered');
  }
});

test('reader exit fails a turn waiting for bot speech to end or for the tail', () => {
  for (const elapsed of [3, 22]) {
    const { state, report } = speechTurn(normal => [...normal, speaking, received(idle, 21)], elapsed, { early: true });
    assert.deepEqual(state, { state: 'failed', reason: 'event reader exited' });
    includes(report, 'FAIL standup-p1-ask-answered: event reader exited');
  }
});

test('standup-audible scores playback for answered asks', () => {
  const played = normal => [...normal, speaking, idle];
  const run = followup => fixture({ only: [questionName, 'followup'],
    changes: { [questionName]: played, followup } }).report;
  includes(run(played), 'PASS standup-audible');
  for (const result of ['cancelled', 'failed']) {
    includes(run(normal => [...normal, speaking, { ...idle, result }]), `FAIL standup-audible: followup: ${result}`);
  }
  includes(run(normal => [...normal, speaking]), 'FAIL standup-audible: followup: bot still speaking');
  includes(run(normal => normal), 'FAIL standup-audible: followup: no playback result');
  includes(fixture().report, 'NOT CHECKED standup-audible: stream has no end-of-speech event');
  includes(fixture({ only: [questionName], changes: { [questionName]: ([q]) => [q, speaking, idle] } }).report,
    'NOT CHECKED standup-audible: no answered turn');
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

// #57 demo scenario: share the board, ask for the issue list, add notes, propose a card
const lib = require('./standup.js');
const shareId = 'share-1', actionId = 'act-1', shareHash = 'a'.repeat(64), actionHash = 'b'.repeat(64);
const share = (type, state, extra = {}) => ({ type, share: { id: shareId, view: 'board', state, ...extra } });
const act = (type, state, extra = {}) => ({ type, action: { id: actionId, action: 'create_card', state, ...extra } });
const deleteId = 'act-2';
const del = (type, state, extra = {}) => ({ type, action: { id: deleteId, action: 'delete_card', card_key: 'TST-9', state, ...extra } });
const deleteFlow = (state = 'done') => [del('action-pending', 'pending', { hash: actionHash }), del('action-updated', state)];
const shareFlow = [share('share-updated', 'proposed'), share('share-pending', 'proposed', { hash: shareHash }),
  share('share-updated', 'approved'), share('share-updated', 'running'), share('share-updated', 'stopping'),
  share('share-updated', 'stopped')];
const cardFlow = (state = 'rejected', extra = {}) => [act('action-pending', 'pending', { hash: actionHash }), act('action-updated', state, extra)];
const decision = (turn, kind, id, verb, ok = true) => ({ rec: 'decision', turn, kind, id, verb, ok });

function demo({ mode = 'platform', changes = {}, createCard = false, features = {}, decisions, tail = [], missing = [], view = true } = {}) {
  const options = { scenario: 'demo', createCard, features };
  const script = lib.turns(6, mode, participants().filter(guest => !missing.includes(guest.id)).map(guest => guest.id), 'demo', createCard);
  const events = [];
  const log = participants().map(guest => ({ rec: 'guest', id: guest.id, joined: !missing.includes(guest.id) }));
  const state = {};
  // each share turn has its own share id: the judge looks up decisions by id
  const shareOf = turn => turn === 'issues' ? 'share-2' : shareId;
  for (const [index, turn] of script.entries()) {
    const start = (index + 1) * 200;
    const kind = turn.kind === 'ask' ? 'question' : turn.kind;
    const question = { type: 'question', kind, speaker: turn.guest.name,
      text: turn.text.slice('Hey Factory, '.length).toUpperCase().replace(/[^A-Z ]/g, '') };
    const flows = { share: shareFlow.map(event => ({ ...event, share: { ...event.share, id: shareOf(turn.id) } })), action: turn.id === 'cleanup' ? deleteFlow() : cardFlow(createCard ? 'done' : 'rejected', createCard ? { card: { card_key: 'TST-9' } } : {}),
      ask: [answer], leave: [stopping, stopped],
      note: [notes(turn.id === 'decision' ? { id: 'dec', kind: 'decision', text: 'We ship the login fix on Friday' } : action)] };
    const normal = turn.kind === 'update' ? [] : [question, ...flows[turn.kind]];
    const window = (changes[turn.id] ? changes[turn.id](normal, question) : normal)
      .map((event, offset) => ({ received_at: stamp(start + offset), ...event }));
    const cursor = events.length;
    const asked_at = stamp(start - 1);
    const ended_at = stamp(start + 99);
    const notesBefore = events.findLast(event => event.type === 'notes')?.set.notes.map(note => note.id) ?? [];
    const seenBefore = lib.seenIds(events);
    events.push(...window);
    log.push({ rec: 'turn', id: turn.id, cursor, asked_at, end_cursor: events.length, ended_at });
    if (turn.kind === 'share' && !decisions) {
      log.push(...['approve', 'stop'].map(verb => decision(turn.id, 'shares', shareOf(turn.id), verb)));
    }
    if (turn.id === 'share' && view !== 'none') log.push({ rec: 'share-view', seen: view });
    if (turn.id === 'card' && !decisions) {
      log.push({ ...decision('card', 'actions', actionId, createCard ? 'approve' : 'reject'), ...(createCard ? { card: 'TST-9' } : {}) });
    }
    if (turn.id === 'cleanup' && !decisions) log.push(decision('cleanup', 'actions', deleteId, 'approve'));
    state[turn.id] = lib.turnState(turn, window, { mode, askedAt: asked_at, now: ended_at, notesBefore, seenBefore, ...options });
  }
  if (decisions) log.push(...decisions);
  events.push({ type: 'limits', spent_usd: 0.1 }, ...tail);
  log.push({ rec: 'stop', idle: true, fallback: false }, { rec: 'reader', exited_early: false },
    { rec: 'discard', set: 'set', ok: true });
  return { report: lib.judge(events, log, mode, options).join('\n'), state, events, log };
}

test('demo share-visible judges the share-view record', () => {
  for (const [view, line] of [[false, 'FAIL standup-share-visible: no guest screenshot showed the board'],
    [null, "NOT CHECKED standup-share-visible: tesseract and magick are needed to read the guests' screenshots"],
    ['none', 'SKIP standup-share-visible']]) includes(demo({ view }).report, line);
});

for (const mode of ['platform', 'audio']) {
  test(`demo turn list and real hearing kinds in ${mode}`, () => {
    const list = lib.turns(6, mode, undefined, 'demo');
    assert.deepEqual(list.map(turn => turn.id), [...(mode === 'platform' ? ['warmup'] : []),
      'p1-update', 'share', 'issues', 'decision', 'card', 'note', 'leave']);
    const gated = lib.turns(6, mode, undefined, 'demo', true);
    assert.deepEqual(gated.map(turn => turn.id).slice(-3), ['note', 'cleanup', 'leave']);
    assert.deepEqual(lib.manifest(6, mode, 'demo', true), gated);
    assert.deepEqual(list.map(turn => turn.guest.id).slice(mode === 'platform' ? 1 : 0), ['p1', 'p2', 'p3', 'p4', 'p5', 'p1', 'p1']);
    assert.ok(list.every(turn => turn.wav === turn.id));
    assert.deepEqual(lib.manifest(6, mode, 'demo'), list);
    assert.deepEqual(lib.turns(6, mode, ['p1', 'p3', 'p4', 'p5', 'p6'], 'demo').map(turn => turn.id).includes('share'), false);
    assert.throws(() => lib.turns(6, mode, undefined, 'other'));
    for (const comma of [true, false]) {
      const heard = [];
      const hearing = createHearing({ notes: true, stageStop: true, testWatch: true,
        captionsMode: mode === 'platform', onAddressed: item => heard.push(item.kind) });
      for (const turn of gated) {
        const text = comma ? turn.text : turn.text.replace('Hey Factory,', 'Hey Factory');
        hearing.heard({ id: turn.wav, speaker: turn.guest.name, text, settled: true, source: mode === 'audio' ? 'audio' : 'caption' });
        const want = { update: [], ask: ['question'], share: ['share'], action: ['action'], note: ['note'], leave: ['leave'] }[turn.kind];
        assert.deepEqual(heard, want, turn.wav);
        heard.length = 0;
      }
    }
  });

  test(`passing demo run in ${mode}`, () => {
    const { report, state } = demo({ mode });
    assert.ok(Object.values(state).every(result => result.state === 'done'), JSON.stringify(state));
    assert.doesNotMatch(report, /^FAIL /m);
    for (const line of ['PASS standup-share-heard', 'PASS standup-share-proposed', 'PASS standup-share-started',
      'PASS standup-share-stopped', 'PASS standup-issues-heard', 'PASS standup-issues-proposed', 'PASS standup-issues-started',
      'PASS standup-issues-stopped', 'PASS standup-decision', 'PASS standup-card-proposed',
      'PASS standup-card-decided', 'PASS standup-note', 'PASS standup-leave', 'PASS standup-unexpected',
      'PASS standup-share-visible',
      'NOT CHECKED standup-card-created: card creation is off; set VERIFY_STANDUP_CREATE_CARD=1 on a disposable project']) includes(report, line);
    includes(report, mode === 'audio' ? 'NOT CHECKED standup-share-speaker: audio has no speaker attribution' : 'PASS standup-share-speaker');
    assert.doesNotMatch(report, /standup-(followup|overlap|watch|card-cleanup|decision-owner)/);
  });
}

test('demo decisions: approve then stop the share, reject or approve the card', () => {
  const turn = id => lib.turns(6, 'platform', undefined, 'demo').find(item => item.id === id);
  const q = { type: 'question', kind: 'share' };
  assert.equal(lib.decide(turn('share'), [q], []), null);
  assert.deepEqual(lib.decide(turn('share'), [q, ...shareFlow.slice(0, 2)], []), { kind: 'shares', id: shareId, verb: 'approve', hash: shareHash });
  const approved = [decision('share', 'shares', shareId, 'approve')];
  assert.equal(lib.decide(turn('share'), shareFlow.slice(0, 3), approved), null);
  assert.deepEqual(lib.decide(turn('share'), shareFlow.slice(0, 4), approved), { kind: 'shares', id: shareId, verb: 'stop' });
  assert.equal(lib.decide(turn('share'), shareFlow.slice(0, 4), [...approved, decision('share', 'shares', shareId, 'stop')]), null);
  assert.equal(lib.decide(turn('share'), shareFlow.slice(0, 4), [decision('share', 'shares', shareId, 'approve', false)]), null);
  assert.equal(lib.decide(turn('share'), [share('share-unavailable', undefined, { reason: 'no shared view' })], []), null);
  const bad = [{ type: 'share-pending', share: { id: 'x y', hash: shareHash, view: 'board' } }];
  assert.equal(lib.decide(turn('share'), bad, []), null);
  const pending = cardFlow().slice(0, 1);
  assert.deepEqual(lib.decide(turn('card'), pending, []), { kind: 'actions', id: actionId, verb: 'reject', hash: actionHash });
  assert.deepEqual(lib.decide(turn('card'), pending, [], { createCard: true }), { kind: 'actions', id: actionId, verb: 'approve', hash: actionHash });
  assert.equal(lib.decide(turn('card'), pending, [decision('card', 'actions', actionId, 'reject')]), null);
  assert.equal(lib.decide(turn('card'), [act('action-pending', 'pending', { hash: actionHash, action: 'move_card' })], []), null);
  assert.equal(lib.decide(turn('decision'), shareFlow, []), null);
});

test('demo share without a shared view or with sharing off is NOT CHECKED', () => {
  const expired = demo({ decisions: [], changes: { share: ([q]) => [q, share('share-updated', 'proposed'), share('share-updated', 'expired')] } });
  assert.equal(expired.state.share.state, 'done');
  includes(expired.report, 'NOT CHECKED standup-share-proposed: no shared view: the proposal expired at once');
  includes(expired.report, 'SKIP standup-share-started');
  includes(expired.report, 'SKIP standup-share-stopped');
  assert.doesNotMatch(expired.report, /^FAIL /m);
  const off = demo({ decisions: [], features: { shares: '404' },
    changes: { share: ([q]) => [q, { type: 'share-unavailable', share: { reason: 'Sharing is turned off here' } }] } });
  includes(off.report, 'NOT CHECKED standup-share-proposed: sharing is turned off on this deployment');
  const later = demo({ decisions: [decision('share', 'shares', shareId, 'approve')], changes: { share: ([q]) => [q, ...shareFlow.slice(0, 3),
    { type: 'share-unavailable', share: { reason: 'the previous viewer did not close' } }] } });
  includes(later.report, 'PASS standup-share-proposed');
  includes(later.report, 'NOT CHECKED standup-share-started: the previous viewer did not close');
  assert.doesNotMatch(later.report, /^FAIL /m);
  const refused = demo({ decisions: [decision('share', 'shares', shareId, 'approve', false)], changes: { share: ([q]) => [q, ...shareFlow.slice(0, 2)] } });
  includes(refused.report, 'FAIL standup-share-started: decision call failed');
  const unstopped = demo({ decisions: [decision('share', 'shares', shareId, 'approve'), decision('share', 'shares', shareId, 'stop', false)],
    changes: { share: ([q]) => [q, ...shareFlow.slice(0, 4)] } });
  includes(unstopped.report, 'FAIL standup-share-stopped: decision call failed');
});

test('demo card with changes off is answered as a question and NOT CHECKED', () => {
  const { report, state } = demo({ decisions: [], features: { actions: '404' }, changes: { card: ([q]) => [{ ...q, kind: 'question' }, answer] } });
  assert.equal(state.card.state, 'done');
  includes(report, 'PASS standup-card-heard');
  includes(report, 'PASS standup-card-answered');
  includes(report, 'NOT CHECKED standup-card-proposed: changes are turned off on this deployment');
  includes(report, 'NOT CHECKED standup-card-decided: changes are turned off on this deployment');
  includes(report, 'NOT CHECKED standup-card-created: changes are turned off on this deployment');
  assert.doesNotMatch(report, /^FAIL /m);
  // an action turn answered as a question keeps the exact text: it shares words like "please" with other lines
  const misheard = demo({ decisions: [], features: { actions: '404' },
    changes: { card: ([q]) => [{ ...q, kind: 'question', text: 'please create a car for the login page' }, answer] } });
  assert.deepEqual(misheard.state.card, { state: 'failed', reason: 'ambiguous' });
});

test('demo card failures: no proposal, a refused or uncertain result, a failed decision call', () => {
  const none = demo({ decisions: [], changes: { card: ([q]) => [q] } });
  assert.equal(none.state.card.reason, 'no card proposal');
  includes(none.report, 'FAIL standup-card-proposed: no card proposal');
  const refused = demo({ changes: { card: ([q]) => [q, ...cardFlow('refused')] } });
  assert.equal(refused.state.card.reason, 'card refused');
  includes(refused.report, 'FAIL standup-card-decided: card refused');
  const failedCall = demo({ decisions: [decision('card', 'actions', actionId, 'reject', false)], changes: { card: ([q]) => [q, ...cardFlow().slice(0, 1)] } });
  includes(failedCall.report, 'FAIL standup-card-decided: decision call failed');
  const uncertain = demo({ createCard: true, changes: { card: ([q]) => [q, ...cardFlow('uncertain')] } });
  includes(uncertain.report, 'FAIL standup-card-decided: card uncertain');
  includes(uncertain.report, 'NOT CHECKED standup-card-cleanup: the result was uncertain; check the board for a new card and delete it in CFactory');
  // the default scenario never accepts a done card
  const unwanted = demo({ changes: { card: ([q]) => [q, ...cardFlow('done', { card: { card_key: 'TST-9' } })] } });
  includes(unwanted.report, 'FAIL standup-card-decided: card done');
});

test('demo gated card creation deletes the card it created', () => {
  const { report, state } = demo({ createCard: true });
  assert.equal(state.cleanup.state, 'done');
  for (const line of ['PASS standup-card-decided', 'PASS standup-card-created', 'standup-card-key TST-9',
    'PASS standup-cleanup-heard', 'PASS standup-cleanup-proposed', 'PASS standup-cleanup-decided', 'PASS standup-card-cleanup']) includes(report, line);
  assert.doesNotMatch(report, /^FAIL /m);
  const failLine = 'FAIL standup-card-cleanup: delete TST-9 in CFactory';
  for (const flow of [deleteFlow('failed'), deleteFlow('refused'), deleteFlow().slice(0, 1), []]) {
    includes(demo({ createCard: true, changes: { cleanup: ([q]) => [q, ...flow] } }).report, failLine);
  }
  includes(demo({ createCard: true, changes: { cleanup: ([q]) => [q, ...deleteFlow('uncertain')] } }).report,
    'NOT CHECKED standup-card-cleanup: the delete result was uncertain; check the board and delete TST-9 in CFactory');
  // a failed earlier turn skips the cleanup turn: the card is still named
  const skipped = demo({ createCard: true, changes: { note: ([q]) => [q] } }).report;
  includes(skipped, 'SKIP standup-cleanup-proposed');
  includes(skipped, failLine);
  // the stream missed the create result: the key from the approve reply still reaches the cleanup line
  const missed = demo({ createCard: true, decisions: [{ ...decision('card', 'actions', actionId, 'approve'), card: 'TST-10' }],
    changes: { card: ([q]) => [q, ...cardFlow().slice(0, 1)] } });
  includes(missed.report, 'FAIL standup-card-cleanup: delete TST-10 in CFactory');
  const unknown = demo({ createCard: true, decisions: [decision('card', 'actions', actionId, 'approve')],
    changes: { card: ([q]) => [q, ...cardFlow().slice(0, 1)] } });
  includes(unknown.report, 'NOT CHECKED standup-card-cleanup: find the new card on the board and delete it in CFactory');
});

test('the demo deletes only the card it created', () => {
  const turn = lib.turns(6, 'platform', undefined, 'demo', true).find(item => item.id === 'cleanup');
  const pending = deleteFlow().slice(0, 1);
  const verb = options => lib.decide(turn, pending, [], options)?.verb;
  assert.equal(verb({ createCard: true, createdKey: 'TST-9' }), 'approve');
  for (const options of [{ createCard: true, createdKey: 'TST-8' }, { createCard: true }, { createdKey: 'TST-9' }])
    assert.equal(verb(options), 'reject', JSON.stringify(options));
  assert.equal(lib.decide(turn, cardFlow().slice(0, 1), [], { createCard: true, createdKey: 'TST-9' }), null);
  assert.equal(lib.decide(lib.turns(6, 'platform', undefined, 'demo', true).find(item => item.id === 'card'), pending, [], { createCard: true }), null);
  assert.equal(lib.turns(6, 'platform', undefined, 'demo').some(item => item.id === 'cleanup'), false);
});

for (const mode of ['platform', 'audio']) {
  test(`neither action turn passes on the other's words in ${mode}`, () => {
    const heardAs = text => ([q, ...rest]) => [{ ...q, text }, ...rest];
    const create = 'please create a card for the login timeout.';
    const remove = 'please delete the card about the login timeout.';
    for (const changes of [{ card: heardAs(remove) }, { cleanup: heardAs(create) }]) {
      const [id] = Object.keys(changes);
      assert.deepEqual(demo({ mode, createCard: true, changes }).state[id], { state: 'failed', reason: 'ambiguous' }, id);
    }
    assert.equal(demo({ mode, createCard: true, changes: { cleanup: heardAs('delete the card about the login time out') } }).state.cleanup.state, 'done');
  });
}

test('demo unexpected events: proposals outside their turn fail, cleanup updates do not', () => {
  const stray = demo({ changes: { card: (normal) => [...normal, share('share-pending', 'proposed', { id: 'other', hash: shareHash })] } });
  includes(stray.report, 'FAIL standup-unexpected: unexpected call event');
  const early = demo({ changes: { issues: (normal) => [...normal, act('action-pending', 'pending', { id: 'early', hash: actionHash })] } });
  assert.equal(early.state.issues.reason, 'unexpected');
  const investigation = demo({ changes: { share: (normal) => [...normal, { type: 'investigation-updated' }] } });
  includes(investigation.report, 'FAIL standup-unexpected: unexpected call event');
  // the call's end expires a pending card and stops a share after the last turn
  const cleanup = demo({ changes: { share: ([q]) => [q, ...shareFlow.slice(0, 4)], card: ([q]) => [q, ...cardFlow().slice(0, 1)] },
    tail: [share('share-updated', 'stopping'), share('share-updated', 'stopped'), act('action-updated', 'expired'),
      { type: 'action-result', text: 'expired' }] });
  includes(cleanup.report, 'PASS standup-unexpected');
  includes(cleanup.report, 'FAIL standup-share-stopped: no share outcome');
  const update = demo({ changes: { decision: (normal) => [...normal, share('share-updated', 'running', { id: 'unknown' })] } });
  assert.equal(update.state.decision.reason, 'unexpected');
});

test('demo CLI: scenario switch and decide', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'standup-demo-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const run = (env, ...args) => spawnSync(process.execPath, [require.resolve('./standup.js'), ...args], {
    encoding: 'utf8', env: { ...process.env, VERIFY_PROJECT_ID: 'disposable', ...env } });
  assert.equal(run({ VERIFY_SCENARIO: 'bogus' }, 'manifest', '6', 'platform').status, 2);
  assert.match(run({ VERIFY_SCENARIO: 'demo', VERIFY_STANDUP_CARD_REPO: '' }, 'manifest', '6', 'platform').stdout, /^card\ten_US-joe-medium\t[\d.]+\tHey Factory, please create a card for the login timeout\.$/m);
  assert.match(run({ VERIFY_SCENARIO: 'demo', VERIFY_STANDUP_CARD_REPO: 'web app' }, 'manifest', '6', 'platform').stdout,
    /^card\t[^\t]+\t[\d.]+\tHey Factory, please create a card for the login timeout in web app\.$/m);
  assert.doesNotMatch(run({}, 'manifest', '6', 'platform').stdout, /^card\t/m);
  assert.doesNotMatch(run({ VERIFY_SCENARIO: 'demo' }, 'manifest', '6', 'platform').stdout, /^cleanup\t/m);
  const events = path.join(dir, 'events.jsonl'), log = path.join(dir, 'run.jsonl');
  fs.writeFileSync(events, [{ type: 'question', kind: 'action' }, ...cardFlow().slice(0, 1)].map(row => JSON.stringify(row)).join('\n') + '\n');
  fs.writeFileSync(log, '');
  assert.equal(run({ VERIFY_SCENARIO: 'demo' }, 'decide', 'card', events, '0', log, 'platform').stdout.trim(), `reject actions ${actionId} ${actionHash}`);
  const gated = { VERIFY_SCENARIO: 'demo', VERIFY_STANDUP_CREATE_CARD: '1' };
  assert.match(run(gated, 'decide', 'card', events, '0', log, 'platform').stdout, /^reject /, 'gate needs the disposable project too');
  assert.match(run({ ...gated, VERIFY_STANDUP_DISPOSABLE_PROJECT: 'disposable' }, 'decide', 'card', events, '0', log, 'platform').stdout, /^approve actions /);
  const both = { ...gated, VERIFY_STANDUP_DISPOSABLE_PROJECT: 'disposable' };
  const deletion = path.join(dir, 'delete.jsonl');
  fs.writeFileSync(deletion, [{ type: 'question', kind: 'action' }, ...deleteFlow().slice(0, 1)].map(row => JSON.stringify(row)).join('\n') + '\n');
  assert.match(run(both, 'decide', 'cleanup', deletion, '0', log, 'platform').stdout, /^reject /);
  // the key comes from the whole run log: the card turn's approve reply
  fs.writeFileSync(log, JSON.stringify({ ...decision('card', 'actions', actionId, 'approve'), card: 'TST-9' }) + '\n');
  assert.match(run(both, 'decide', 'cleanup', deletion, '0', log, 'platform').stdout, /^approve actions act-2 /);
  fs.writeFileSync(log, JSON.stringify(decision('card', 'actions', actionId, 'reject')) + '\n');
  assert.equal(run({ VERIFY_SCENARIO: 'demo' }, 'decide', 'card', events, '0', log, 'platform').stdout.trim(), 'wait');
  assert.equal(run({}, 'decide', 'card', events, '0', log, 'platform').status, 2);
});

// #57 overlap scenario
const at = (seconds, event) => ({ ...event, received_at: stamp(seconds) });
const talking = { type: 'bot-speech', state: 'speaking' };
const quiet = { type: 'bot-speech', state: 'idle', result: 'done' };
const asked = speaker => ({ type: 'question', kind: 'question', speaker, text: 'synthetic' });

function overlapRun({ mode = 'platform', missing = [], pairs = {} } = {}) {
  const joined = participants().map(guest => guest.id).filter(id => !missing.includes(id));
  const events = [];
  const log = participants().map(guest => ({ rec: 'guest', id: guest.id, joined: joined.includes(guest.id) }));
  let clock = 0;
  for (const turn of turns(6, mode, joined, 'overlap')) {
    const cursor = events.length;
    const start = clock;
    const extra = {};
    if (turn.kind === 'pair') {
      const names = [turn.guest.name, turn.second.guest.name];
      const rows = pairs[turn.id]?.(names, start) ?? [[1, asked(names[0])], [2, asked(names[1])], [3, talking], [4, answer],
        ...(turn.after === 'answer' ? [[6, answer]] : []), [9, quiet]];
      events.push(...rows.map(([offset, event]) => at(start + offset, event)));
      if (turn.after === 'answer') extra.second_at = stamp(start + 5);
    } else if (turn.kind === 'leave') {
      events.push(at(start + 1, { ...asked(turn.guest.name), kind: 'leave' }), at(start + 2, stopping), at(start + 3, stopped));
    } else if (turn.id !== 'warmup') {
      events.push(at(start + 1, { ...asked(turn.guest.name), text: turn.text.slice('Hey Factory, '.length) }),
        at(start + 2, speaking), at(start + 3, answer), at(start + 5, idle));
    }
    clock += 100;
    log.push({ rec: 'turn', id: turn.id, cursor, asked_at: stamp(start), end_cursor: events.length, ended_at: stamp(start + 96), ...extra });
  }
  log.push({ rec: 'stop', idle: true, fallback: false });
  return judge(events, log, mode, { scenario: 'overlap' });
}

test('overlap turns, pair lines and a manifest that covers every joined set', () => {
  for (const mode of ['platform', 'audio']) {
    for (let n = 5; n <= 10; n++) {
      const ids = participants(n).map(guest => guest.id);
      const waves = new Map(manifest(n, mode, 'overlap').map(item => [item.wav, item]));
      for (let mask = 0; mask < 2 ** n; mask++) {
        const joined = ids.filter((_, i) => mask & (1 << i));
        const script = turns(n, mode, joined, 'overlap');
        if (joined.length < 5) assert.deepEqual(script, []);
        for (const spoken of script.flatMap(turn => [turn, ...(turn.second ? [turn.second] : [])])) {
          assert.equal(waves.get(spoken.wav)?.text, spoken.text);
          assert.equal(waves.get(spoken.wav).guest.id, spoken.guest.id);
        }
      }
    }
  }
  const script = turns(6, 'platform', undefined, 'overlap');
  assert.deepEqual(script.map(turn => [turn.id, turn.guest.id, turn.second?.guest.id, turn.after]), [
    ['warmup', 'p1', undefined, undefined], ['overlap', 'p1', 'p2', 'now'], ['interrupt', 'p3', 'p4', 'answer'],
    ['after', 'p5', undefined, undefined], ['leave', 'p1', undefined, undefined]]);
});

test('a second answer that was never spoken does not pass as an interruption', () => {
  const report = overlapRun({ pairs: { interrupt: ([a, b]) => [[1, asked(a)], [3, talking], [4, answer], [6, asked(b)], [7, quiet], [8, answer]] } });
  assert.ok(report.some(line => /^FAIL standup-interrupt\b.*speech did not finish/.test(line)), report.join('\n'));
});

test('a pair turn waits for the second answer and ends at the turn wait', () => {
  const turn = turns(6, 'platform', undefined, 'overlap').find(item => item.id === 'interrupt');
  const state = (rows, now) => turnState(turn, rows.map(([seconds, event]) => at(seconds, event)), { askedAt: stamp(0), now: stamp(now) }).state;
  assert.equal(state([], 59), 'pending');
  assert.equal(state([], 60), 'failed');
  const one = [[1, asked('Chloe')], [2, talking], [3, answer], [5, quiet]];
  assert.equal(state(one, 30), 'pending');
  assert.equal(state(one, 95), 'done');
  assert.equal(state(one.slice(0, 3), 95), 'failed');
  const two = [...one, [8, talking], [9, answer]];
  assert.equal(state(two, 11), 'pending');
  assert.equal(state([...two, [12, quiet]], 14), 'done');
});

test('overlap report in captions mode, and an interruption that did not happen', () => {
  const good = overlapRun();
  for (const line of ['PASS standup-overlap', 'standup-overlap-heard 2/2', 'standup-overlap-answered 1', 'PASS standup-interrupt',
    'standup-interrupt-answered 2', 'PASS standup-after-answered', 'PASS standup-leave']) assert.ok(good.includes(line), line + '\n' + good.join('\n'));
  assert.deepEqual(good.filter(line => line.startsWith('FAIL ') && !line.includes('notes')), []);

  const late = overlapRun({ pairs: { interrupt: ([a, b]) => [[1, asked(a)], [2, talking], [3, answer], [4, quiet],
    [6, asked(b)], [7, talking], [8, answer], [9, quiet]] } });
  assert.ok(late.includes('NOT CHECKED standup-interrupt: the bot was not speaking when the second question started'), late.join('\n'));

  const lost = overlapRun({ pairs: { interrupt: ([a]) => [[1, asked(a)], [2, talking], [3, answer], [9, quiet]] } });
  assert.ok(lost.includes('FAIL standup-interrupt: heard 1/2, answered 1'));
  assert.ok(lost.includes('PASS standup-after-answered'));
});

test('overlap report in audio mode gives counts only', () => {
  const report = overlapRun({ mode: 'audio' });
  assert.ok(report.includes('NOT CHECKED standup-overlap: overlapped audio is cut by design (#173)'));
  assert.ok(report.includes('standup-interrupt-heard 2/2'));
  assert.ok(report.includes('PASS standup-after-answered'));
});

test('a missing guest still has state and judge lines for the closing ask', () => {
  assert.ok(overlapRun({ missing: ['p1'] }).includes('PASS standup-after-answered'));
  const turn = turns(6, 'platform', ['p2', 'p3', 'p4', 'p5', 'p6'], 'overlap').find(item => item.id === 'after');
  assert.equal(turn.guest.id, 'p6');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'standup-overlap-'));
  try {
    const file = path.join(dir, 'events.jsonl');
    fs.writeFileSync(file, [at(1, { ...asked('Farid'), text: turn.text.slice('Hey Factory, '.length) }), at(2, answer)]
      .map(event => JSON.stringify(event) + '\n').join(''));
    const result = spawnSync(process.execPath, [path.join(__dirname, 'standup.js'), 'state', 'after', file, '0', stamp(0), 'platform'],
      { encoding: 'utf8', env: { ...process.env, VERIFY_SCENARIO: 'overlap' } });
    assert.match(result.stdout, /^done /);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a pair turn fails on a failed lookup, and audio mode still reports a stuck pair', () => {
  const broken = ([a]) => [[1, asked(a)], [2, { type: 'log', message: 'brain failed: boom' }], [3, talking], [4, answer], [9, quiet]];
  for (const mode of ['platform', 'audio']) {
    const report = overlapRun({ mode, pairs: { overlap: broken } });
    assert.ok(report.includes('FAIL standup-overlap: lookup failed'), report.join('\n'));
  }
  const stuck = overlapRun({ mode: 'audio', pairs: { overlap: ([a]) => [[1, asked(a)], [2, talking], [3, answer]] } });
  assert.ok(stuck.includes('FAIL standup-overlap: bot still speaking'), stuck.join('\n'));
});
