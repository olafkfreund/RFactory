'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHearing } = require('../src/call/hearing.js');

function fakeClock() {
  let now = 0;
  let next = 0;
  const timers = new Map();
  return {
    now: () => now,
    setTimeout(fn, ms) {
      const id = ++next;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    tick(ms) {
      now += ms;
      for (const [id, timer] of timers) {
        if (timer.at <= now) {
          timers.delete(id);
          timer.fn();
        }
      }
    },
  };
}

function setup(quietMs, notes = false) {
  const clock = fakeClock();
  const addressed = [];
  const hearing = createHearing({ clock, quietMs, notes, onAddressed: (item) => addressed.push(item) });
  return { clock, addressed, heard: (id, text, speaker = 'Owner') => hearing.heard({ id, text, speaker }) };
}

test('Meet captions recover a completed move without replaying the slot', () => {
  const clock = fakeClock();
  const addressed = [];
  const { heard } = createHearing({ clock, captionsMode: true, recoverCaptionMoves: true,
    onAddressed: ({ kind, text }) => addressed.push([kind, text]) });
  const say = (id, text, speaker = 'Owner', source) => {
    heard({ id, text, speaker, source });
    clock.tick(1500);
  };

  say('one', 'Hey Factory, move card fct 16');
  say('one', 'Hey Factory, move card fct 161 to');
  assert.deepEqual(addressed, []);
  say('one', 'Hey Factory, move card fct 161 to ready');
  say('one', 'Hey Factory, move card FCT-161 to ready!');
  say('one', 'Hey Factory, move card FCT-162 to backlog. Kay Factory, move FCT-3 to ready.');
  say('two', 'Hey Factory, move card FCT-4 already');
  say('self', 'Hey Factory, move card FCT-5 to ready', 'Factory (AI)');
  say('other', 'Hey Factory, what is blocked?');
  say('audio', 'Hey Factory, move card FCT-6', 'Owner', 'audio');
  assert.deepEqual(addressed, [
    ['action', 'move card fct 161 to ready'],
    ['action', 'move FCT-3 to ready.'],
    ['action', 'move card FCT-4 already'],
    ['question', 'what is blocked?'],
    ['action', 'move card FCT-6'],
  ]);
});

test('every wake form works at opening positions with optional greetings', () => {
  const forms = ['factory', 'factories'];
  for (const form of forms) {
    for (const name of [form, form.toUpperCase()]) {
      for (const prefix of ['', 'Done. ', 'Done! ', 'Done? ', 'Hey ', 'Hi, ', 'OK, ', 'Okay ', 'Hello ']) {
        const { clock, addressed, heard } = setup();
        heard('a', `${prefix}${name}, what changed?`);
        clock.tick(1500);
        assert.deepEqual(addressed, [{ kind: 'question', text: 'what changed?', speaker: 'Owner', id: 'a' }], `${prefix}${name}`);
      }
    }
  }
  for (const name of forms) {
    for (const prefix of ['Hey ', 'Hi, ', 'Hello ', 'OK ', 'Okay ', '']) {
      const { clock, addressed, heard } = setup();
      heard('a', `${prefix}${name} what changed?`);
      clock.tick(1500);
      assert.deepEqual(addressed.map(({ text }) => text), /^(Hey|Hi|Hello)/.test(prefix) ? ['what changed?'] : [], `${prefix}${name}`);
    }
  }
});

// #170: the audio model writes "Hey Factory" as "Hay Factory" and "goodbye" as "good bye"
test('"Hay Factory" wakes in audio and captions, and "good bye" leaves', () => {
  for (const [captionsMode, source] of [[false, 'audio'], [true, 'audio'], [true, undefined]]) {
    for (const [text, expected] of [
      ['Hay Factory, which cars are in the backlog.', [['question', 'which cars are in the backlog.']]],
      ['hay factory what changed?', [['question', 'what changed?']]],
      ['Hay Factory, good bye!', [['leave', 'good bye!']]],
      ['HayFactory, status?', []],
      ['Make hay, factory workers.', []],
    ]) {
      const clock = fakeClock();
      const addressed = [];
      const hearing = createHearing({ clock, captionsMode, onAddressed: (item) => addressed.push(item) });
      hearing.heard({ id: 'a', text, speaker: 'Owner', source });
      clock.tick(1500);
      assert.deepEqual(addressed.map(({ kind, text: said }) => [kind, said]), expected, `${captionsMode} ${source} ${text}`);
    }
  }
});

test('mid-sentence mentions and alias forms do not wake', () => {
  const { clock, addressed, heard } = setup();
  heard('one', 'Yes, I can. This is our Factory. Test stand up.');
  heard('two', 'Are factory stand up 1, 2, 3.');
  heard('three', 'R factories stand up one, two, three.');
  heard('four', 'the factory floor');
  heard('five', 'How is the project?', 'Factory (AI)');
  for (const [id, text] of ['HeyFactory, status?', 'hifactory, status?', 'OKRFactory, status?',
    'check the factory floor', 'CFactory shows three cards'].entries()) heard(`negative-${id}`, text);
  clock.tick(1500);
  assert.deepEqual(addressed, []);
});

test('plain mentions, possessives, hyphenated names and old aliases do not wake', () => {
  for (const text of [
    'Factory pipeline is red.', 'We fixed it. Factory pipeline is red.',
    'Okay factory builds failed.', "OK, Factory what's blocked?",
    'factory-floor is closed.', "Factory's build is red.",
    "Hey Factory's build is red.", 'Hey Factory-floor is closed.',
    'RFactory, status?', 'R Factory, status?', 'Our Factory, status?',
    'R factories stand up one, two, three.',
    // a greeting said as its own sentence does not excuse a missing separator
    'Hi. Factory pipeline is red.', 'Hey! Factory pipeline is red.', 'Hello. Factory builds are slow.',
    // curly apostrophe, plural possessive, non-breaking hyphen, a hyphen on the next word
    'Factory’s build is red.', "Factories' builds are red.", 'Hey Factory\u2011floor needs a standup.',
    'Factory -1 is the exit code.',
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', text);
    clock.tick(1500);
    assert.deepEqual(addressed, [], text);
  }
});

test('separators wake and leading punctuation is removed before routing', () => {
  for (const [text, kind, request] of [
    ['Factory, review the code for FCT-12', 'question', 'review the code for FCT-12'],
    ['Factory. Share your screen.', 'share', 'Share your screen.'],
    ["Factory - what's blocked?", 'question', "what's blocked?"],
    ["Factory … what's blocked?", 'question', "what's blocked?"],
    ["Factory — what's blocked?", 'question', "what's blocked?"],
    ["Factory—what's blocked?", 'question', "what's blocked?"],
    ['Factory - share your screen', 'share', 'share your screen'],
    ['Factory … leave', 'leave', 'leave'],
    ['We fixed it… Factory, status?', 'question', 'status?'],
    ['Factory , status?', 'question', 'status?'],
    ["Okay, Factory, what's blocked?", 'question', "what's blocked?"],
    ["OK, Factory, what's blocked?", 'question', "what's blocked?"],
    ['Factory: status?', 'question', 'status?'],
    ['Factory; status?', 'question', 'status?'],
    ['Factory! Status?', 'question', 'Status?'],
    ['Factory – status?', 'question', 'status?'],
    ['Factory–status?', 'question', 'status?'],
    ['Factory... status?', 'question', 'status?'],
    ['Hi. Factory, status?', 'question', 'status?'],
    ['Hey, Factory status?', 'question', 'status?'],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', text);
    clock.tick(1500);
    assert.deepEqual(addressed.map(({ kind: actualKind, text: actualText }) => [actualKind, actualText]), [[kind, request]], text);
  }
});

test('rejected boundaries still delimit requests and retain their slot numbers', () => {
  for (const [text, expected] of [
    ["Factory? Factory, what's blocked?", [{ kind: 'question', text: "what's blocked?" }]],
    ["Factory, what's blocked? Factory give a standup.", [{ kind: 'question', text: "what's blocked" }]],
    ['Factory, show the results? Factory board pipeline is red.', [{ kind: 'question', text: 'show the results' }]],
    // possessive and hyphenated names are boundaries too, so they never change the request before them
    ['Factory, show the results. Factory-floor screen is red.', [{ kind: 'question', text: 'show the results' }]],
    ["Factory, status? Factory’s build is red.", [{ kind: 'question', text: 'status' }]],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', text);
    clock.tick(1500);
    assert.deepEqual(addressed.map(({ kind, text: request }) => ({ kind, text: request })), expected, text);
  }
});

test('separator edits neither replay earlier slots nor block newly accepted slots', () => {
  const first = setup();
  for (const [text, expected] of [
    ['Factory, first? Factory, second?', ['first', 'second?']],
    ['Factory first? Factory, second?', ['first', 'second?']],
    ['Factory, first? Factory, second?', ['first', 'second?']],
  ]) {
    first.heard('a', text);
    first.clock.tick(1500);
    assert.deepEqual(first.addressed.map(({ text: request }) => request), expected);
  }

  const second = setup();
  for (const [text, expected] of [
    ['Factory, first? Factory second?', ['first']],
    ['Factory, first? Factory, second?', ['first', 'second?']],
  ]) {
    second.heard('a', text);
    second.clock.tick(1500);
    assert.deepEqual(second.addressed.map(({ text: request }) => request), expected);
  }
});

test('growth resets the timer and 1.5 seconds of quiet completes once', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, what');
  clock.tick(1499);
  heard('a', 'Factory, what changed?');
  clock.tick(1499);
  assert.equal(addressed.length, 0);
  heard('a', 'Factory, what changed?');
  clock.tick(1);
  assert.deepEqual(addressed, [{ kind: 'question', text: 'what changed?', speaker: 'Owner', id: 'a' }]);
  clock.tick(1500);
  assert.equal(addressed.length, 1);
});

test('a settled audio turn dispatches immediately while captions keep their quiet timer', () => {
  const { clock, addressed, heard } = setup();
  heard('caption', 'Factory, later?');
  const audio = createHearing({ clock, onAddressed: (item) => addressed.push(item) });
  audio.heard({ id: 'audio', speaker: 'Alice', text: 'Factory, now?', settled: true });
  assert.deepEqual(addressed.map((item) => item.text), ['now?']);
  clock.tick(1500);
  assert.deepEqual(addressed.map((item) => item.text), ['now?', 'later?']);
});

test('a settled resubmission of unchanged text dispatches without waiting', () => {
  const clock = fakeClock();
  const addressed = [];
  const hearing = createHearing({ clock, onAddressed: (item) => addressed.push(item) });
  hearing.heard({ id: 'a', speaker: 'Owner', text: 'Factory, now?' });
  hearing.heard({ id: 'a', speaker: 'Owner', text: 'Factory, now?', settled: true });
  assert.deepEqual(addressed.map(({ text }) => text), ['now?']);
  clock.tick(1500);
  assert.equal(addressed.length, 1);
});

test('answered requests prevent replay on growth but permit a new wake', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, first?');
  clock.tick(1500);
  heard('a', 'Factory, first? More discussion.');
  clock.tick(1500);
  assert.equal(addressed.length, 1);
  heard('a', 'Factory, first? More discussion. Factory, second?');
  clock.tick(1500);
  assert.deepEqual(addressed.map((item) => item.text), ['first?', 'second?']);
});

test('two caption blocks with the same speaker have independent answers and timers', () => {
  const { clock, addressed, heard } = setup();
  heard('one', 'Factory, first?');
  clock.tick(500);
  heard('two', 'Factory, second?');
  clock.tick(1000);
  assert.deepEqual(addressed.map((item) => item.id), ['one']);
  clock.tick(500);
  assert.deepEqual(addressed.map((item) => item.id), ['one', 'two']);
});

test('an empty wake leaves its slot available for a revised request', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory,');
  clock.tick(1500);
  heard('a', 'Factory, revised?');
  clock.tick(1500);
  heard('a', 'Factory, another revision?');
  clock.tick(1500);
  assert.deepEqual(addressed.map((item) => item.text), ['revised?', 'another revision?']);
});

test('a shortened block does not erase an answered slot', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, first?');
  clock.tick(1500);
  heard('a', 'Factory,');
  clock.tick(1500);
  heard('a', 'Factory, revised?');
  clock.tick(1500);
  heard('a', 'Factory, first?');
  clock.tick(1500);
  assert.deepEqual(addressed.map((item) => item.text), ['first?', 'revised?']);
});

test('several wakes dispatch their own requests in order', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, what is blocked? Factory, give a standup.');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ kind, text }) => ({ kind, text })), [
    { kind: 'question', text: 'what is blocked' },
    { kind: 'standup', text: 'give a standup.' },
  ]);
});

test('a partial second wake does not replay its earlier request', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, first. Fac');
  clock.tick(1500);
  heard('a', 'Factory, first. Factory, second?');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['first. Fac', 'second?']);
});

test('moving a name keeps its answered wake slot', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Hey Factory, first?');
  clock.tick(1500);
  heard('a', 'Hey, Factory, first?');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['first?']);
});

test('a revised prefix in the same slot does not replay', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, status of FCT 16');
  clock.tick(1500);
  heard('a', 'Factory, status of FCT 163?');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['status of FCT 16']);
});

test('punctuation edits do not replay an answered slot', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, what is blocked?');
  clock.tick(1500);
  heard('a', 'Factory, what is blocked.');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['what is blocked?']);
});

test('a second wake may extend a request already answered in the first slot', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, show the board');
  clock.tick(1500);
  heard('a', 'Factory, show the board. Thanks. Factory, show the board for Beta');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['show the board', 'show the board for Beta']);
});

test('a repeated question in a new caption block is answered again (no cross-block suppression)', () => {
  const { clock, addressed, heard } = setup();
  heard('one', 'Hey Factory, first?');
  clock.tick(1500);
  heard('two', 'Hey Factory, first?');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ id }) => id), ['one', 'two']);
});

test('own speech is excluded by exact labels and trailing parenthesized suffixes', () => {
  const { clock, addressed, heard } = setup();
  for (const [i, speaker] of ['You', 'Factory (AI)', 'Factory (AI) (Guest)',
    'RFactory Bot (AI)', 'RFactory Bot (Unverified)'].entries()) {
    heard(`self-${i}`, "Factory, what's blocked?", speaker);
  }
  heard('person', "Factory, what's blocked?", 'Factory');
  heard('number', "Factory, what's next?", 42);
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ id }) => id), ['person', 'number']);
});

test('own speech clears pending text so the same human caption can be heard', () => {
  const { clock, addressed, heard } = setup();
  heard('a', 'Factory, what?', 'Eve');
  heard('a', 'Factory, what?', 'You');
  clock.tick(1500);
  assert.equal(addressed.length, 0);
  heard('a', 'Factory, what?', 'Eve');
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['what?']);
});

test('opening whitespace and quotation marks wake, possessives do not', () => {
  for (const [text, expected] of [
    ["Factory's pipeline is red.", []],
    [' Factory, what?', ['what?']],
    ['“Factory, what?”', ['what?”']],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', text);
    clock.tick(1500);
    assert.deepEqual(addressed.map(({ text: request }) => request), expected, text);
  }
});

test('a custom selfNames list replaces the defaults', () => {
  const clock = fakeClock();
  const addressed = [];
  const hearing = createHearing({ clock, selfNames: ['Eve'], onAddressed: (item) => addressed.push(item) });
  hearing.heard({ id: 'a', speaker: 'Eve', text: 'Factory, first?' });
  hearing.heard({ id: 'b', speaker: 'You', text: 'Factory, second?' });
  clock.tick(1500);
  assert.deepEqual(addressed.map(({ text }) => text), ['second?']);
});

test('settled turns wake only at opening positions', () => {
  for (const [text, expected] of [
    ["Factory, what's blocked?", true],
    ["Hey Factory, what's blocked?", true],
    ["We fixed it. Factory, what's blocked?", true],
    ["we fixed it factory what's blocked", false],
  ]) {
    const addressed = [];
    createHearing({ onAddressed: (item) => addressed.push(item) })
      .heard({ id: 'audio', speaker: 'Participant', text, settled: true });
    assert.equal(addressed.length, Number(expected), text);
  }
});

// #197: a cut "stop the build" must not end the call; an unpunctuated leave waits three quiet windows for the rest
test('#197 a partial leave caption waits for its completion; a finished one leaves at once', () => {
  const start = () => {
    const clock = fakeClock();
    const kinds = [];
    const { heard } = createHearing({ clock, captionsMode: true, stageStop: true, onAddressed: ({ kind }) => kinds.push(kind) });
    return { clock, kinds, hear: (text, more = {}) => heard({ id: 'a', speaker: 'Dev', text, ...more }) };
  };
  for (const [first, second, kind] of [['stop', 'stop the build on FCT-12.', 'stop'],
    ['leave', 'leave FCT-1 blocked?', 'question'], ['you can go', 'you can go through the board?', 'question']]) {
    const { clock, kinds, hear } = start();
    hear(`Hey Factory, ${first}`);
    clock.tick(1500);
    assert.deepEqual(kinds, [], first);
    hear(`Hey Factory, ${second}`);
    clock.tick(1500);
    assert.deepEqual(kinds, [kind], second);
  }
  for (const form of ['stop', 'bye', 'go away']) {
    const { clock, kinds, hear } = start();
    hear(`Factory, ${form}`);
    clock.tick(4499);
    assert.deepEqual(kinds, [], form);
    clock.tick(1);
    assert.deepEqual(kinds, ['leave'], form);
  }
  for (const [text, more] of [['Factory, stop.', {}], ['Factory, stop', { source: 'audio' }]]) {
    const { clock, kinds, hear } = start();
    hear(text, more);
    clock.tick(1500);
    assert.deepEqual(kinds, ['leave'], text);
  }
});

// #202 demo7: Meet captioned "goodbye." as "by goodbye?"; "by"/"bye" only lead in to a whole goodbye
test('"bye" forms leave; "stand by" and "bye the way" do not', () => {
  for (const [text, leaves] of [['Factory, by goodbye?', true], ['Factory, bye.', true], ['Factory, stand by.', false],
    ['Factory, bye the way, what is blocked?', false]]) {
    const { clock, addressed, heard } = setup();
    heard('a', text);
    clock.tick(1500);
    assert.equal(addressed[0]?.kind === 'leave', leaves, text);
  }
});

test('leave commands take precedence over standup and question; standup forms route', () => {
  for (const command of ['leave', 'leave the call', 'go away', 'goodbye', 'good bye', 'good-bye', 'bye', 'bye goodbye', 'by goodbye?', 'stop', 'you can go']) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${command}; give a standup.`);
    clock.tick(1500);
    assert.equal(addressed[0].kind, 'leave', command);
  }
  for (const form of ['standup', 'stand up', 'stand-up']) {
    const { clock, addressed, heard } = setup(100);
    heard('a', `Factory, give a ${form}.`);
    clock.tick(100);
    assert.equal(addressed[0].kind, 'standup', form);
  }
});

test('leave only when the utterance starts with a leave command', () => {
  const { createHearing } = require('../src/call/hearing.js');
  const kinds = (text) => {
    let now = 0; const timers = [];
    const clock = { now: () => now, setTimeout: (f, ms) => { timers.push([now + ms, f]); return timers.length; }, clearTimeout: () => {} };
    const out = [];
    const h = createHearing({ quietMs: 1500, clock, onAddressed: (e) => out.push(e.kind) });
    h.heard({ id: 'b1', speaker: 'A', text });
    now += 2000; for (const [at, f] of timers.splice(0)) if (at <= now) f();
    return out;
  };
  assert.deepEqual(kinds('Factory, leave.'), ['leave']);
  assert.deepEqual(kinds('Factory, please leave the call now'), ['leave']);
  assert.deepEqual(kinds('Factory, goodbye!'), ['leave']);
  assert.deepEqual(kinds('Factory, why did the build stop?'), ['question']);
  assert.deepEqual(kinds('Factory, should we leave FCT-1 blocked?'), ['question']);
  assert.deepEqual(kinds('Factory, stop talking about FCT-2 and give the standup'), ['standup']);
});

test('routing order: leave, action, standup, question', () => {
  const kinds = {
    'stop': 'leave',
    'create a card called Login': 'action',
    'please move FCT-1 to ready': 'action',
    'can you run FCT-2': 'action',
    'run the standup': 'standup',
    'give a stand up': 'standup',
    'why did the build stop?': 'question',
    'what should we plan next?': 'question',
  };
  for (const [text, kind] of Object.entries(kinds)) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${text}`);
    clock.tick(1500);
    assert.equal(addressed[0].kind, kind, text);
  }
});

test('what’s next routes only when it is the whole addressed request', () => {
  for (const [text, kind] of [
    ["what's next?", 'next'], ['what’s next', 'next'], ['what is next?', 'next'],
    ["please, what's next?", 'next'], ["what's next, please.", 'next'],
    ["what's next on FCT-1?", 'question'], ["what's next in alpha-service?", 'question'],
    ['what should we plan next?', 'question'], ["ask OpenAI: what's next?", 'question'],
    ["second opinion on what's next?", 'question'],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${text}`);
    clock.tick(1500);
    assert.deepEqual(addressed.map((item) => item.kind), [kind], text);
  }
});

test('Gemini requests accept caption variants and leave ask Google as a question', () => {
  for (const [text, question] of [
    ['ask Gemini what is blocked', 'what is blocked'],
    ['ask Geminy, what is open?', 'what is open?'],
    ['ask Jemini what is next?', 'what is next?'],
    ['ask gem in i: what changed?', 'what changed?'],
    ['ask Google what is blocked', undefined],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', 'Factory, ' + text);
    clock.tick(1500);
    assert.equal(addressed.length, 1, text);
    assert.equal(addressed[0].kind, 'question', text);
    assert.deepEqual(addressed[0].providerRequest, question && { provider: 'google', text: question }, text);
  }
});

test('what’s next keeps caption order with a standup or question', () => {
  for (const [text, kinds] of [
    ["Factory, what's next? Factory, stand up.", ['next', 'standup']],
    ["Factory, what is slow? Factory, what's next?", ['question', 'next']],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', text);
    clock.tick(1500);
    assert.deepEqual(addressed.map((item) => item.kind), kinds, text);
  }
});

test('share: natural board and screen requests route after leave and before action', () => {
  const kinds = {
    'show the board': 'share',
    'can you put up the board': 'share',
    'please display the board': 'share',
    'share your screen': 'share',
    'share the screen': 'share',
    'can you share the screen': 'share',
    'please share your screen': 'share',
    'show us the board': 'share',
    'bring up the board': 'share',
    'bring the board up': 'share',
    'pull up the board': 'share',
    'please, show the board': 'share',
    'can you\nshow the board': 'share',
    'put the board up': 'share',
    'put up the board': 'share',
    "show me what's blocked": 'question',
    'move FCT-9 to done': 'action',
    'run the standup': 'standup',
    'leave the call': 'leave',
    'put FCT-9 in review': 'action',
  };
  for (const [text, kind] of Object.entries(kinds)) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${text}`);
    clock.tick(1500);
    assert.equal(addressed[0].kind, kind, text);
  }
});

test('#186 share: the issue list names the board; talk about it keeps its kind', () => {
  const kinds = {
    'show us the issue list': 'share',
    'share the issues list': 'share',
    'bring the issue list up': 'share',
    'put up the issue list': 'share',
    "what's on the issue list?": 'question',
    'show me the issues with the build': 'question',
    'add a card to the issue list': 'action',
  };
  for (const [text, kind] of Object.entries(kinds)) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${text}`);
    clock.tick(1500);
    assert.equal(addressed[0].kind, kind, text);
  }
  assert.deepEqual(captionsHeard('Factory share the issue list').map(([k]) => k), ['share']);
});

test('investigate: investigate/find out/look into/open a terminal ... and, after share and before action', () => {
  const kinds = {
    'find out why the notes-api tests fail': 'investigate',
    'can you look into the login bug': 'investigate',
    'open a terminal on notes-api and run the tests': 'investigate',
    'please investigate the slow build': 'investigate',
    'show the board': 'share',
    'move FCT-9 to done': 'action',
    "what's blocked?": 'question',
  };
  for (const [text, kind] of Object.entries(kinds)) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${text}`);
    clock.tick(1500);
    assert.equal(addressed[0].kind, kind, text);
  }
});

test('re-check fixes: restored wording, internal punctuation, and a narrow "bring … up"', () => {
  const { clock, addressed, heard } = setup();
  for (const text of ['Factory, what is blocked?', 'Factory, who owns Beta?', 'Factory, what is blocked?']) { heard('a', text); clock.tick(1500); }
  assert.deepEqual(addressed.map(({ text }) => text), ['what is blocked?', 'who owns Beta?']);
  heard('b', 'Factory, status of FCT-163?'); clock.tick(1500);
  heard('b', 'Factory, status of FCT 163?'); clock.tick(1500);
  assert.deepEqual(addressed.slice(2).map(({ text }) => text), ['status of FCT-163?']);
  for (const [text, kind] of [['bring me up to speed on the board', 'question'], ['bring the board up', 'share'], ['bring up the board', 'share']]) {
    const s = setup(); s.heard('c', `Factory, ${text}`); s.clock.tick(1500);
    assert.equal(s.addressed[0].kind, kind, text);
  }
});

const noteRequests = [
  'note that we ship Friday', 'note: ship Friday', 'note we ship Friday',
  'make a note: ship Friday', 'add a note that FCT-1 is blocked', 'take a note',
  'decision: we ship Friday', 'we decided to ship Friday', 'we’ve decided to ship',
  'action for Ana: fix the login test by Tuesday', 'action item for Ana, fix it',
  'blocker: the staging key expired', 'can you note that we ship Friday',
  'please, note that we ship Friday',
  // #235: "note" heard as "know"
  'please know of an action item for dev, update the runbook by Friday.',
  'police know that action item for Dev update the runbook by Friday',
  'police note an action item for Dev', 'please know the decision: we ship Friday', 'please know the blocker is the staging key',
];
const headlineRequests = [
  'what did you note?', 'read back the notes', 'read the notes', 'what are the notes?',
];
const unchanged = [
  ['add a card for the login bug', 'action'], ['make a card for it', 'action'],
  ['add a note-taking card for the login bug', 'action'],
  ['make a note template card for onboarding', 'action'],
  ['show the board', 'share'], ['run the standup', 'standup'],
  ['blocker count for the standup?', 'standup'],
  ['what did you note in the previous standup?', 'standup'],
  ['leave', 'leave'], ['investigate the login test', 'investigate'],
  ["what's the note on FCT-1?", 'question'],
  ['note-taking guide: where is it?', 'question'],
  ['read the notes field on FCT-1', 'question'],
  ['what are the notes on FCT-1?', 'question'],
  ['action for ?', 'question'], ['decision on FCT-1?', 'question'],
  ['notes for FCT-1?', 'question'], ['blockers?', 'question'],
  ['do you know of an action item for Dev?', 'question'], ['please, do you know the decision?', 'question'],
  ['please let me know the decision', 'question'], ['please no decision yet', 'question'],
  ['please no action item for Dev', 'question'], ['please know an action for ?', 'question'],
  ['please know about this blocker for the standup', 'standup'], ['know of an action item for Dev?', 'question'],
];

test('notes on: dictated notes and the headline route without changing other kinds', () => {
  for (const [request, expected] of [
    ...noteRequests.map((request) => [request, 'note']),
    ...headlineRequests.map((request) => [request, 'notes']),
    ...unchanged,
  ]) {
    const { clock, addressed, heard } = setup(undefined, true);
    heard('a', `Factory, ${request}`);
    clock.tick(1500);
    assert.equal(addressed[0]?.kind, expected, request);
  }
});

test('notes off: all note phrases keep their previous routing', () => {
  for (const [request, expected] of [
    ...noteRequests.map((request) => [request, /^(?:make|add) a note/.test(request) ? 'action' : 'question']),
    ...headlineRequests.map((request) => [request, 'question']),
    ...unchanged,
    ['create a card called Login', 'action'],
    ['share your screen', 'share'],
    ['give a stand up', 'standup'],
  ]) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${request}`);
    clock.tick(1500);
    assert.equal(addressed[0]?.kind, expected, request);
  }
});

test('K and Kay wake only at sentence boundaries in platform captions', () => {
  for (const [text, captionsMode, source, expected] of [
    ['K Factory. Share the board.', true, undefined, ['share']],
    ["Kay, Factory what's blocked?", true, undefined, ['question']],
    ["Kay, Factory, what's blocked?", true, undefined, ['question']],
    ['They said k factory. Share the board.', true, undefined, []],
    ['K Factory. Share the board.', false, undefined, []],
    ['K Factory. Share the board.', true, 'audio', []],
    ['K Factory-floor needs a standup.', true, undefined, []],
  ]) {
    const addressed = [];
    const hearing = createHearing({ captionsMode, onAddressed: ({ kind }) => addressed.push(kind) });
    hearing.heard({ id: 'a', text, source, settled: true });
    assert.deepEqual(addressed, expected, text);
  }
});

test('card share parsing covers full addressed requests and prefix corrections per caption slot', () => {
  const { heard, clock, addressed } = setup(20);
  const say = (id, text) => { heard(id, text); clock.tick(20); };
  say('a', 'Factory, show FCT-1. Factory, please, could you display card abc2-3?');
  say('a', 'Factory, show FCT-12. Factory, please, could you display card ABC2-3!');
  say('a', 'Factory, show FCT-12!');
  assert.deepEqual(addressed.map((a) => [a.kind, a.target?.card_key]), [['share','FCT-1'], ['share','ABC2-3'], ['share','FCT-12']]);
  assert.equal(addressed[0].target.slot, addressed[2].target.slot);
  assert.notEqual(addressed[0].target.slot, addressed[1].target.slot);
  for (const bad of ['show FCT-', 'show card', 'share FCT-1 and FCT-2', 'show board and FCT-3', 'show FCT-2 then click', 'show ABCDEFGHIJKLM-123']) {
    say(bad, 'Factory, ' + bad);
    assert.equal(addressed.at(-1).kind, 'share-clarify', bad);
  }
  say('question', 'Factory, what happened to FCT-12?');
  assert.equal(addressed.at(-1).kind, 'question');
});

test('card corrections invalidate removed caption slots without disturbing ordinary display questions', () => {
  const requests = [], invalidated = [];
  const { heard } = createHearing({ onAddressed: (item) => requests.push(item),
    onCardCorrection: (slot) => invalidated.push(slot) });
  const say = (text) => heard({ id: 'one', text, speaker: 'Person', settled: true });
  say('Factory, show FCT-12. Factory, show FCT-13');
  const slots = requests.map((r) => r.target.slot);
  say('Factory, show FCT-12');
  assert.deepEqual(invalidated, [slots[1]]);
  say('Someone said that in passing.');
  assert.deepEqual(invalidated, [slots[1], slots[0]]);
  say('Factory, show follow-up tasks');
  assert.equal(requests.at(-1).kind, 'question');
});

test('punctuated display verbs route exact card targets and clarify incomplete or mixed targets', () => {
  const requests = [];
  const { heard } = createHearing({ onAddressed: (item) => requests.push(item) });
  for (const [i, text] of ['share: card FCT-12', 'show…card fct-12!', 'share — card FCT-12', 'share | card FCT-12',
    'share: card', 'show, card FCT-', 'share: card FCT-12 then open the screen', 'share -12'].entries()) {
    heard({ id: i, speaker: 'Person', text: 'Factory, ' + text, settled: true });
    assert.deepEqual([requests.at(-1).kind, requests.at(-1).target?.card_key],
      i < 4 ? ['share', 'FCT-12'] : ['share-clarify', undefined], text);
  }
});

test('relabelled self captions invalidate only their previously dispatched card slots', () => {
  for (const speaker of ['You', 'Factory (AI)']) {
    const requests = [], invalidated = [];
    const { heard } = createHearing({ onAddressed: (item) => requests.push(item), onCardCorrection: (slot) => invalidated.push(slot) });
    const text = 'Factory, show FCT-12. Factory, show FCT-13';
    heard({ id: 1, speaker: 'Person', text, settled: true });
    heard({ id: 2, speaker: 'Person', text: 'Factory, show FCT-14', settled: true });
    heard({ id: 1, speaker, text });
    heard({ id: 1, speaker, text });
    assert.deepEqual(invalidated, requests.slice(0, 2).map((item) => item.target.slot));
    assert.equal(requests.length, 3);
  }
});

test('test watch recognizes only the enabled whole addressed request', () => {
  for (const testWatch of [undefined, false, true]) {
    const out = [];
    const { heard } = createHearing({ testWatch, onAddressed: ({ kind, key }) => out.push([kind, key]) });
    const say = (id, text, speaker = 'Owner') => heard({ id, text, speaker, settled: true });
    say('a', 'Factory, tell me when the tests on FCT-12 finish.');
    say('a', 'Factory, Tell me when the tests on fct 12 finish!');
    say('b', 'Factory, Tell me when the tests on fct - 34 finish?');
    say('c', 'Factory, tell me when the tests on FCT-12 finish and email me');
    say('d', 'Factory, run the tests on FCT-12');
    say('e', 'Factory, tell me when the tests on FCT-12 finish.', 'Factory (AI)');
    say('f', 'tell me when the tests on FCT-12 finish.');
    assert.deepEqual(out, [testWatch ? ['watch', 'FCT-12'] : ['question', undefined],
      testWatch ? ['watch', 'FCT-34'] : ['question', undefined], ['question', undefined], ['action', undefined]]);
  }
});

test('a partial question can complete one watch in the same caption slot', () => {
  const clock = fakeClock();
  const out = [];
  const hearing = createHearing({ testWatch: true, clock, onAddressed: ({ kind, key }) => out.push([kind, key]) });
  const edit = (text) => {
    hearing.heard({ id: 'caption', text, speaker: 'Owner' });
    clock.tick(1500);
  };
  const partial = 'Factory, tell me when the tests on FCT-12';
  edit(partial);
  assert.deepEqual(out, [['question', undefined]]);
  edit(partial + ' finish.');
  edit(partial + ' finish!');
  edit(partial.replace('12', '13') + ' finish.');
  assert.deepEqual(out, [['question', undefined], ['watch', 'FCT-12']]);
});

test('stage stop hears one stage and card and preserves the existing kinds when disabled', () => {
  const cases = [
    ['stop the tests on FCT-12', 'stop', 'question', { card_key: 'FCT-12', stage: 'test' }],
    ['cancel the build for FCT 12.', 'stop', 'question', { card_key: 'FCT-12', stage: 'code' }],
    ['please abort planning on card FCT - 7', 'stop', 'question', { card_key: 'FCT-7', stage: 'plan' }],
    ['stop', 'leave', 'leave'], ['stop please', 'leave', 'leave'],
    ['stop sharing', 'question', 'question'], ['stop the investigation', 'question', 'question'],
    ['cancel the share', 'question', 'question'], ['stop that', 'question', 'question'],
    ['why did the build stop on FCT-12?', 'question', 'question'],
    ['stop the tests', 'stop-clarify', 'question'], ['stop FCT-12', 'stop-clarify', 'question'],
    ['cancel that', 'stop-clarify', 'question'], ['abort', 'stop-clarify', 'question'],
    ['stop the tests on FCT-12 and FCT-13', 'stop-clarify', 'question'],
  ];
  for (const stageStop of [undefined, false, true]) {
    const out = [];
    const { heard } = createHearing({ stageStop, onAddressed: item => out.push(item) });
    for (const [id, [text, enabled, disabled, target]] of cases.entries()) {
      heard({ id, text: 'Factory, ' + text, speaker: 'Owner', settled: true });
      assert.equal(out.length, id + 1, text);
      assert.equal(out[id].kind, stageStop ? enabled : disabled, text);
      assert.deepEqual(out[id].target, stageStop ? target : undefined, text);
    }
  }
});

test('one caption can grow from a clarification into exactly one stage stop', () => {
  const clock = fakeClock();
  const out = [];
  const hearing = createHearing({ stageStop: true, clock, captionsMode: true, onAddressed: item => out.push(item) });
  const partial = 'Factory, stop the tests';
  const edit = (text, settled = false) => {
    hearing.heard({ id: 'caption', text, speaker: 'Owner', settled });
    clock.tick(1500);
  };
  edit(partial);
  assert.deepEqual(out.map(item => item.kind), ['stop-clarify']);
  edit(partial + ' on FCT-12');
  edit(partial + ' on FCT-12.', true);
  edit(partial + ' on FCT-13.', true);
  assert.deepEqual(out.map(({ kind, target }) => [kind, target]),
    [['stop-clarify', undefined], ['stop', { card_key: 'FCT-12', stage: 'test' }]]);
});

test('a pre-call caption can gain ordinary commands after joining with watches enabled', () => {
  const kinds = [];
  const hearing = createHearing({ testWatch: true, onAddressed: ({ kind }) => kinds.push(kind) });
  const edit = (text, origin) => hearing.heard({ id: 'same', speaker: 'Owner', settled: true, text, origin });
  edit('Before joining.', null);
  const live = {};
  edit('Factory, what changed?', live);
  edit('Factory, move FCT-12 to ready.', live);
  edit('Factory, tell me when the tests on FCT-12 finish.', live);
  assert.deepEqual(kinds, ['question', 'action']);
});

test('watch and card share dispatch distinct targets even when a caption changes origin', () => {
  const requests = [];
  const { heard } = createHearing({ testWatch: true, onAddressed: (item) => requests.push(item) });
  const live = {};
  const say = (id, text, origin = live) => heard({ id, text, speaker: 'Owner', origin, settled: true });
  say('watch', 'Factory, tell me when the tests on FCT-12 finish.');
  say('card', 'Pre-call caption', null);
  say('card', 'Factory, share card FCT-12');
  say('other', 'Factory, watch the tests on FCT-12');
  assert.deepEqual(requests.map(({ kind, key, origin, target }) => [kind, key, origin, target?.card_key]), [
    ['watch', 'FCT-12', live, undefined],
    ['share', undefined, undefined, 'FCT-12'],
    ['question', undefined, undefined, undefined],
  ]);
});

// #190: one scan report per settle of a woken caption block, with its full text and remainders
test('onScan reports one settled scan per woken caption block', () => {
  const clock = fakeClock();
  const scans = [];
  const requests = [];
  const { heard } = createHearing({ clock, captionsMode: true, onAddressed: (item) => requests.push(item), onScan: (scan) => scans.push(scan) });
  heard({ id: 'b1', speaker: 'Owner', text: 'Hey Factory,' });
  clock.tick(200);
  heard({ id: 'b1', speaker: 'Owner', text: 'Hey Factory, share the board.' });
  clock.tick(1500);
  assert.deepEqual(scans, [{ id: 'b1', text: 'Hey Factory, share the board.', dispatched: true, remainders: ['share the board.'] }]);
  heard({ id: 'b1', speaker: 'Owner', text: 'Hey Factory, share the board.' });
  clock.tick(1500);
  heard({ id: 'b2', speaker: 'Owner', text: 'no wake here' });
  heard({ id: 'b3', speaker: 'Factory (AI)', text: 'Hey Factory, what is next?' });
  clock.tick(1500);
  assert.equal(scans.length, 1);
  heard({ id: 'b4', speaker: 'Owner', text: 'Hey Factory. Hey Factory, what is next?' });
  heard({ id: 'b5', speaker: 'Owner', text: 'Hey Factory,' });
  clock.tick(1500);
  assert.deepEqual(scans.slice(1), [
    { id: 'b4', text: 'Hey Factory. Hey Factory, what is next?', dispatched: true, remainders: ['', 'what is next?'] },
    { id: 'b5', text: 'Hey Factory,', dispatched: false, remainders: [''] }]);
  // a dispatched card share takes the correctionsOnly path on a partial revision: no scan until the window passes
  heard({ id: 'b6', speaker: 'Owner', text: 'Hey Factory, show FCT-12' });
  clock.tick(1500);
  assert.equal(scans.length, 4);
  heard({ id: 'b6', speaker: 'Owner', text: 'Hey Factory, show FCT-12 please' });
  clock.tick(1000);
  assert.equal(scans.length, 4);
  clock.tick(500);
  assert.equal(scans.length, 5);
  assert.deepEqual(scans[4].remainders, ['show FCT-12 please']);
  assert.ok(requests.length >= 3);
});

// #190: Meet's caption recognition can drop the greeting at the start of a fresh caption block
function captionsHeard(text, { captionsMode = true, source, notes = true } = {}) {
  const out = [];
  const hearing = createHearing({ captionsMode, notes, onAddressed: ({ kind, text: said }) => out.push([kind, said]) });
  for (const part of [].concat(text)) hearing.heard({ id: 'a', text: part, speaker: 'Owner', source, settled: true });
  return out;
}

test('#190 captions: a bare Factory opening the block wakes only before a note, share or change', () => {
  for (const [text, expected] of [
    ['Factory action item for Dev. Update the runbook by Friday.', [['note', 'action item for Dev. Update the runbook by Friday.']]],
    ['Factory share the board.', [['share', 'share the board.']]],
    ['Factory decision: we ship Friday.', [['note', 'decision: we ship Friday.']]],
    ['Factory create a card for the login timeout.', [['action', 'create a card for the login timeout.']]],
    ['Factory please, create a card for the login timeout.', [['action', 'please, create a card for the login timeout.']]],
    ['“Factory please note that the runbook is stale.', [['note', 'please note that the runbook is stale.']]],
    ['Factory show FCT-12.', [['share', 'show FCT-12.']]],
    // the live string the greeting kept: "the board." alone is not a share request
    ['Hey Factory, the board.', [['question', 'the board.']]],
  ]) assert.deepEqual(captionsHeard(text), expected, text);
});

test('#235: a misheard note is a note in both listening modes, with or without the greeting in captions', () => {
  const captions = 'police know that action item for Dev update the runbook by Friday';
  const audio = 'please know of an action item for dev, update the runbook by Friday.';
  for (const greeting of ['Hey Factory, ', 'Factory ']) {
    assert.deepEqual(captionsHeard(greeting + captions), [['note', captions]], greeting);
    assert.deepEqual(captionsHeard(greeting + audio), [['note', audio]], greeting);
  }
  assert.deepEqual(captionsHeard('Factory please no decision yet'), []);
  for (const line of [captions, audio])
    assert.deepEqual(captionsHeard(`Hey Factory, ${line}`, { captionsMode: false, source: 'audio' }), [['note', line]], line);
});

test('#190 captions: plain mentions, noun uses and mid-block names stay silent', () => {
  for (const text of [
    'factory in which we build cars is closed.', 'A factory, in which we build cars.', 'The factory, as planned, ships Friday.',
    "Factory's build is red.", 'factory-floor needs a share of the board.', 'factory output was low.', 'factory reset the board.',
    'We reviewed the factory action plan for Dev.', 'Status. Factory action item for Dev.',
    'Factory build is red.', 'Factory test results are in.', 'Factory plan for next year.', 'Factory update was slow.',
    'Factory build this morning failed.', 'Factory change that broke staging is reverted.', 'Factory action plan is late.',
    'Factories action item for Dev.', 'Okay factory action item for Dev.', 'Factory run went fine.',
    // the existing plain-mention strings
    'Factory pipeline is red.', 'We fixed it. Factory pipeline is red.', 'Okay factory builds failed.',
    'factory-floor is closed.', 'Hi. Factory pipeline is red.', 'Hello. Factory builds are slow.', 'Factory -1 is the exit code.',
  ]) assert.deepEqual(captionsHeard(text), [], text);
  // a block that grows: "screen" in a later sentence does not turn the opening into a share
  assert.deepEqual(captionsHeard(['Factory display is broken.', "Factory display is broken. I can't see it on my screen."]), []);
});

test('#190 the bare wake is captions-only: audio text and non-captions mode still need a greeting or separator', () => {
  const text = 'Factory action item for Dev. Update the runbook by Friday.';
  assert.deepEqual(captionsHeard(text, { source: 'audio' }), []);
  assert.deepEqual(captionsHeard(text, { captionsMode: false }), []);
  // with notes off nothing records it, so it does not wake
  assert.deepEqual(captionsHeard(text, { notes: false }), []);
});

test('#190 harness command turns classify as said, with "please" lost and with the greeting lost', () => {
  const { turns } = require('../../desktop/verify/standup.js');
  const commands = [...turns(6, 'platform'), ...turns(6, 'platform', undefined, 'demo')]
    .filter(({ kind }) => ['note', 'share', 'action'].includes(kind));
  assert.deepEqual([...new Set(commands.map(({ text }) => text))], [
    'Hey Factory, please note an action item for Dev: update the runbook by Friday.',
    'Hey Factory, please share the board.',
    'Hey Factory, please show us the issue list.',
    'Hey Factory, please note the decision: we ship the login fix on Friday.',
    'Hey Factory, please create a card for the login timeout.',
  ]);
  for (const { kind, text } of commands) {
    const request = text.slice('Hey Factory, '.length);
    for (const said of [text, `Hey Factory, ${request.replace(/^please /, '')}`, `Factory ${request}`, `Factory ${request.replace(/^please /, '')}`]) {
      assert.deepEqual(captionsHeard(said).map(([k]) => k), [kind], said);
    }
  }
  // why the lead-in is "please" and not "could you": a lost "could" leaves a question
  assert.deepEqual(captionsHeard('Hey Factory, you share the board?'), [['question', 'you share the board?']]);
});

// Two caption texts of one block, each left quiet long enough to dispatch.
function quietThen(first, second) {
  const clock = fakeClock();
  const out = [];
  const { heard } = createHearing({ clock, captionsMode: true, recoverCaptionMoves: true,
    onAddressed: ({ kind, text }) => out.push([kind, text]) });
  for (const text of [first, second]) {
    heard({ id: 'a', speaker: 'Dev', text: `Hey Factory, ${text}` });
    clock.tick(4500);
  }
  return out;
}

test('#192 a quiet partial caption does not block the completed request', () => {
  for (const [first, second, expected] of [
    ['share', 'share the board.', [['question', 'share'], ['share', 'share the board.']]],
    ['share the', 'share the board.', [['question', 'share the'], ['share', 'share the board.']]],
    ['can you', 'can you share the board.', [['question', 'can you'], ['share', 'can you share the board.']]],
    ['create', 'create a card for the timeout', [['action', 'create'], ['action', 'create a card for the timeout']]],
    ['put', 'put the board up', [['action', 'put'], ['share', 'put the board up']]],
    ['move', 'move card FCT-1 to ready', [['action', 'move'], ['action', 'move card FCT-1 to ready']]],
  ]) assert.deepEqual(quietThen(first, second), expected, first);
});

test('#192 a completed request is still not replayed', () => {
  for (const [first, second] of [
    ['share the board', 'share the board please'],
    ['leave', 'leave please'],
    ['standup', 'standup please'],
    ['share the board.', 'share'],
    ['what is blocked?', 'what is blocked? We can cover it in standup.'],
    ["show me what's blocked?", "show me what's blocked? Maybe check the board."],
  ]) assert.equal(quietThen(first, second).length, 1, first);
});

test('#188 delete, remove and archive requests are actions; talk about a delete stays a question', () => {
  for (const [text, kind] of Object.entries({
    'delete card FCT 12': 'action',
    'remove the card about the login timeout': 'action',
    'archive FCT-12': 'action',
    'please delete the card about the login timeout.': 'action',
    'why did you delete that card?': 'question',
  })) {
    const { clock, addressed, heard } = setup();
    heard('a', `Factory, ${text}`);
    clock.tick(1500);
    assert.equal(addressed[0]?.kind, kind, text);
  }
  const clock = fakeClock();
  const addressed = [];
  const { heard } = createHearing({ clock, captionsMode: true, onAddressed: (item) => addressed.push(item) });
  heard({ id: 'a', speaker: 'Owner', text: 'Factory delete the card about the login timeout.' });
  clock.tick(1500);
  assert.equal(addressed[0]?.kind, 'action');
});

test('#51: a build request naming a coding agent is an action, spoken and captions', () => {
  for (const captionsMode of [false, true]) {
    const source = captionsMode ? undefined : 'audio';
    for (const request of ['use Codex to build FCT-12', 'please use Gemini to run FCT-12', 'can you use Claude to build FCT-12',
      'build FCT-12 with Codex']) {
      assert.deepEqual(captionsHeard(`Factory, ${request}`, { captionsMode, source }).map(([kind]) => kind), ['action'], request);
    }
    assert.deepEqual(captionsHeard('Factory, should we use Codex to build it?', { captionsMode, source }).map(([kind]) => kind), ['question']);
  }
  assert.deepEqual(captionsHeard('Factory use Codex to build FCT-12').map(([kind]) => kind), ['action']); // no comma: captions bare wake
});

// #217: comment on a card by voice
const commented = (text, captionsMode = false) => {
  const clock = fakeClock();
  const out = [];
  const hearing = createHearing({ clock, captionsMode, onAddressed: (item) => out.push(item) });
  hearing.heard({ id: 'a', text, speaker: 'Owner' });
  clock.tick(4500);
  return out;
};

test('a spoken comment carries the card and the exact body', () => {
  for (const [text, body] of [
    ['Factory, comment on FCT-12: the build is red.', 'the build is red.'],
    ['Factory, add a comment to card fct 12, please check', 'please check'],
    ['Factory, can you comment on FCT 12 - ship it?', 'ship it?'],
  ]) assert.deepEqual(commented(text).map(({ kind, target }) => [kind, target.card_key, target.body]), [['comment', 'FCT-12', body]], text);
  assert.deepEqual(commented('Factory comment on FCT-12 the build is red', true).map((item) => item.kind), ['comment']);
});

test('a comment with no key or body asks instead, and feature requests stay actions', () => {
  for (const text of ['comment on FCT-12', 'comment on FCT-12.', 'comment on FCT-12:', 'comment on FCT-12 -', 'comment on FCT-12 ?', 'comment on FCT-1,024: red', 'comment on FCT-1.024: red', "comment on FCT-12's build", 'comment on the login card'])
    assert.deepEqual(commented(`Factory, ${text}`).map(({ kind, target }) => [kind, target]), [['comment-clarify', undefined]], text);
  for (const [text, kind] of [['add a comment box to the login card', 'action'], ['add a comment thread feature to the backlog', 'action']])
    assert.equal(commented(`Factory, ${text}`)[0].kind, kind, text);
});

test('a comment is held for its body, and a grown or rewritten body dispatches again in the same slot', () => {
  const clock = fakeClock();
  const out = [];
  const hearing = createHearing({ clock, onAddressed: (item) => out.push(item) });
  const say = (text, wait = 4500) => { hearing.heard({ id: 'a', text, speaker: 'Owner' }); clock.tick(wait); };
  say('Factory, comment on FCT-12:', 3000);
  assert.deepEqual(out, []);
  say('Factory, comment on FCT-12: the build');
  say('Factory, comment on FCT-12: the build is red');
  say('Factory, comment on FCT-12: the build is red. Please look');
  say('Factory, comment on FCT-12: the build is bad. Please look');
  say('Factory, comment on FCT-12: the build is bad, please look!');
  assert.deepEqual(out.map(({ kind, target }) => [kind, target.body]), [
    ['comment', 'the build'], ['comment', 'the build is red'], ['comment', 'the build is red. Please look'],
    ['comment', 'the build is bad. Please look'],
  ]);
  assert.ok(out.every((item) => item.target.slot === out[0].target.slot));
});

test('a comment may follow a clarification in the same slot', () => {
  const clock = fakeClock();
  const out = [];
  const hearing = createHearing({ clock, onAddressed: ({ kind }) => out.push(kind) });
  for (const text of ['Factory, comment on FCT-12', 'Factory, comment on FCT-12: red']) {
    hearing.heard({ id: 'a', text, speaker: 'Owner' });
    clock.tick(4500);
  }
  assert.deepEqual(out, ['comment-clarify', 'comment']);
});

// #218: a change to a waiting plan by voice
test('#218: a spoken plan change carries the card and the exact words', () => {
  for (const [text, change] of [
    ['Factory, ask for a change to the plan for FCT-12: add a rollback step.', 'add a rollback step.'],
    ['Factory, please ask for a change to the plan of card fct 12, use Postgres 16', 'use Postgres 16'],
    ['Factory, can you change the plan on SCT 12 - 2 replicas?', '2 replicas?'],
    ['Factory, change the plan for FCT-12 to use one queue', 'to use one queue'],
  ]) assert.deepEqual(commented(text).map(({ kind, target }) => [kind, target.card_key, target.change, target.body]),
    [['plan-change', 'FCT-12', change, undefined]], text);
  assert.deepEqual(commented('Factory change the plan for FCT-12 use one queue', true).map((item) => item.kind), ['plan-change']);
});

test('#218: a plan change with no card or words asks instead, and other requests keep their kind', () => {
  for (const text of ['ask for a change to the plan for FCT-12', 'ask for a change to the plan for FCT-12:', 'ask for a change',
    'ask for a change to the plan for the login card: be fast', 'change the plan', 'change the plan for FCT-12.', 'change the plan for FCT-1,024: red',
    "change the plan for FCT-12's build"])
    assert.deepEqual(commented(`Factory, ${text}`).map(({ kind, target }) => [kind, target]), [['plan-change-clarify', undefined]], text);
  for (const [text, kind] of [['change the title of FCT-12 to login', 'action'], ['change the plan view colour on the login card', 'action'],
    ['plan FCT-12', 'action'], ['comment on FCT-12: change the plan for FCT-13: x', 'comment'], ['ask Claude what changed', 'question']])
    assert.equal(commented(`Factory, ${text}`)[0].kind, kind, text);
  const out = [];
  createHearing({ stageStop: true, onAddressed: ({ kind }) => out.push(kind) })
    .heard({ id: 'a', text: 'Factory, stop the plan on FCT-12.', speaker: 'Owner', settled: true });
  assert.deepEqual(out, ['stop']);
});

test('#218: a plan change is held for its words, and grown or rewritten words dispatch again in the same slot', () => {
  const clock = fakeClock();
  const out = [];
  const hearing = createHearing({ clock, onAddressed: (item) => out.push(item) });
  const say = (text, wait = 4500) => { hearing.heard({ id: 'a', text: `Factory, ${text}`, speaker: 'Owner' }); clock.tick(wait); };
  say('change the plan for FCT-12:', 3000);
  assert.deepEqual(out, []);
  say('change the plan for FCT-12: add a step');
  say('change the plan for FCT-12: add a step for rollback');
  say('change the plan for FCT-12: add a step, for rollback!');
  say('comment on FCT-12: add a step for rollback');
  assert.deepEqual(out.map(({ kind, target }) => [kind, target.change ?? target.body]),
    [['plan-change', 'add a step'], ['plan-change', 'add a step for rollback'], ['comment', 'add a step for rollback']]);
  assert.ok(out.every((item) => item.target.slot === out[0].target.slot));
});

test('#218: a request corrected to one without words names the slot it takes back, once', () => {
  for (const [full, cut, kind] of [
    ['change the plan for FCT-12: add a step', 'change the plan for FCT-12', 'plan-change-clarify'],
    ['comment on FCT-12: the build is red', 'comment on FCT-12', 'comment-clarify'],
  ]) {
    const clock = fakeClock();
    const out = [];
    const hearing = createHearing({ clock, onAddressed: (item) => out.push(item) });
    for (const text of [full, cut, `${cut}.`, full]) { hearing.heard({ id: 'a', text: `Factory, ${text}`, speaker: 'Owner' }); clock.tick(4500); }
    assert.deepEqual(out.map((item) => item.kind), [kind.replace('-clarify', ''), kind, kind.replace('-clarify', '')], full);
    assert.deepEqual(out[1].target, { slot: out[0].target.slot });
    assert.equal(out[2].target.slot, out[0].target.slot);
  }
});

test('#218: a bare caption without punctuation also takes the earlier request back, but starts nothing alone', () => {
  for (const [full, cut, kind] of [
    ['change the plan for FCT-12 add tests', 'change the plan for FCT-12', 'plan-change'],
    ['comment on FCT-12 the build is red', 'comment on FCT-12', 'comment'],
  ]) {
    const heard = (texts) => {
      const clock = fakeClock(), out = [];
      const hearing = createHearing({ clock, captionsMode: true, onAddressed: (item) => out.push(item) });
      for (const text of texts) { hearing.heard({ id: 'a', text: `Factory ${text}`, speaker: 'Owner' }); clock.tick(4500); }
      return out;
    };
    const out = heard([full, cut]);
    assert.deepEqual(out.map((item) => item.kind), [kind, `${kind}-clarify`]);
    assert.equal(out[1].target.slot, out[0].target.slot);
    assert.deepEqual(heard([cut]), []);
  }
});

test('#239: a card key heard as SCT or car.ct is still the FCT card, other words are not', () => {
  const heardAs = (text) => {
    const out = [];
    createHearing({ testWatch: true, stageStop: true, onAddressed: (item) => out.push(item) })
      .heard({ id: 'a', text: `Hey Factory, ${text}`, speaker: 'Owner', settled: true });
    return out.map(({ kind, key, target }) => [kind, key ?? target?.card_key, target?.body]);
  };
  for (const key of ['card SCT 172', 'sct-172', 'car.ct 172']) {
    assert.deepEqual(heardAs(`comment on ${key}. The login page works.`), [['comment', 'FCT-172', 'The login page works.']], key);
    assert.deepEqual(heardAs(`stop the build on ${key}.`), [['stop', 'FCT-172', undefined]], key);
    assert.deepEqual(heardAs(`stop ${key}`).map(([kind]) => kind), ['stop-clarify'], key);
    assert.deepEqual(heardAs(`tell me when the tests on ${key} finish`),
      key.startsWith('card ') ? [['question', undefined, undefined]] : [['watch', 'FCT-172', undefined]], key);
  }
  for (const key of ['ABC 12', 'act 12', 'caract 12', 'car, ct 12']) {
    assert.deepEqual(heardAs(`comment on ${key}. The login page works.`), [['comment-clarify', undefined, undefined]], key);
    assert.deepEqual(heardAs(`stop the build on ${key}.`).map(([kind]) => kind), ['stop-clarify'], key);
    assert.deepEqual(heardAs(`tell me when the tests on ${key} finish`).map(([kind]) => kind), ['question'], key);
    assert.deepEqual(heardAs(`stop ${key}`).map(([kind]) => kind), ['question'], key);
  }
});

test('#240: sharing, bare requests and unfinished moves treat SCT and car.ct as FCT', () => {
  const heard = (text, options) => {
    const out = [];
    createHearing({ onAddressed: (item) => out.push(item), ...options }).heard({ id: 'a', text, speaker: 'Owner', settled: true });
    return out.map(({ kind, target }) => [kind, target?.card_key]);
  };
  for (const [misheard, key] of [['SCT-172', 'FCT-172'], ['card sct-172', 'card FCT-172'], ['car.ct-172', 'FCT-172'], ['SCT 172', 'FCT 172'], ['car.ct 172', 'FCT 172'],
    ['SCT-172 then click', 'FCT-172 then click']]) {
    assert.deepEqual(heard(`Hey Factory, show ${misheard}.`), heard(`Hey Factory, show ${key}.`), misheard);
  }
  assert.deepEqual(heard('Hey Factory, show SCT-172.'), [['share', 'FCT-172']]);
  assert.deepEqual(heard('Hey Factory, show ABC2-3.'), [['share', 'ABC2-3']]);
  assert.deepEqual(heard('Hey Factory, show SCT2-3.'), [['share', 'SCT2-3']]);
  for (const key of ['SCT 172', 'car.ct 172']) {
    assert.deepEqual(heard(`Factory build ${key}.`, { captionsMode: true }), [['action', undefined]], key);
  }
  assert.deepEqual(heard('Factory build act 12.', { captionsMode: true }), []);

  let run;
  const clock = { setTimeout: (fn) => { run = fn; return 1; }, clearTimeout: () => { run = undefined; } };
  const moves = [];
  const { heard: say } = createHearing({ clock, captionsMode: true, recoverCaptionMoves: true, onAddressed: ({ text }) => moves.push(text) });
  for (const text of ['move car.ct 172', 'move car.ct 172 to', 'move car.ct 172 to ready.']) {
    say({ id: 'm', text: `Hey Factory, ${text}`, speaker: 'Owner' });
    run?.();
  }
  assert.deepEqual(moves, ['move car.ct 172 to ready.']);
});

test('#234: a lone "Hey Factory" is reported once, after about four quiet seconds', () => {
  const run = (steps, options = { captionsMode: true }) => {
    const clock = fakeClock();
    const lone = [], sent = [];
    const { heard } = createHearing({ clock, ...options, onAddressed: ({ kind }) => sent.push(kind),
      onLoneWake: ({ id, cancelled }) => lone.push({ id, cancelled }) });
    for (const step of steps) {
      if (typeof step === 'number') clock.tick(step);
      else heard({ id: 'a', speaker: 'Ana', ...(typeof step === 'string' ? { text: step } : step) });
    }
    return { lone, ids: lone.map(({ id }) => id), sent, heard };
  };
  const all = [1500, 4000];

  // the captions Meet produced for "Hey Factory, goodbye!" on 2026-12-25
  const recorded = run(['K factory.', 1000, 'K factory goodbye?', 1000, 'Hey Factory!', 1500, 3999]);
  assert.deepEqual([recorded.ids, recorded.sent], [[], []]);
  assert.deepEqual(run(['K factory.', 1000, 'K factory goodbye?', 1000, 'Hey Factory!', ...all]).ids, ['a']);

  for (const text of ['Hey Factory', 'Hey, factory...', 'Hey! Factory!', 'The build is red. Hey Factory?', 'K factory.']) assert.deepEqual(run([text, ...all]).ids, ['a'], text);
  for (const text of ['Factory.', 'Hay factories.', 'the factory', 'I said hey factory', 'Hey Factory-floor', "Hey Factory's"]) assert.deepEqual(run([text, ...all]).ids, [], text);
  assert.deepEqual(run([{ text: 'Hey Factory.', settled: true, source: 'audio' }, 4000]).ids, ['a']);
  for (const text of ['K factory.', 'Factory.', 'Hay factories.', 'the factory']) assert.deepEqual(run([{ text, settled: true, source: 'audio' }, 4000]).ids, [], `audio: ${text}`);

  // at most once per caption
  assert.deepEqual(run(['Hey Factory!', ...all, 'Hey Factory!', ...all, 'Hey Factory.', ...all]).ids, ['a']);
  assert.deepEqual(run(['Hey Factory!', 1500, 'Hey Factory! Hey Factory!', ...all]).ids, ['a']);
  // more words, or anyone else's, cancel it
  const more = run(['Hey Factory', 1500, 2000, 'Hey Factory, what is blocked?', ...all]);
  assert.deepEqual([more.ids, more.sent], [[], ['question']]);
  assert.deepEqual(run(['Hey Factory', 1500, 3900, { id: 'b', speaker: 'Ben', text: 'the build is' }, 4000]).ids, []);
  assert.deepEqual(run(['Hey Factory', 1500, { id: 'b', speaker: 'Factory (AI)', text: 'One card is blocked.' }, 4000]).ids, ['a']);
  assert.deepEqual(run(['Hey Factory', 1500, { speaker: 'You', text: 'Hey Factory' }, 4000]).ids, []);
  // a request that was already sent and then lost its words
  assert.deepEqual(run(['Hey Factory, what is blocked?', 1500, 'Hey Factory!', ...all]).ids, []);
  assert.deepEqual(run(['Hey Factory, show FCT-12.', 1500, 'Hey Factory!', ...all]).ids, []);

  const fired = run(['Hey Factory', ...all]);
  assert.equal(fired.lone[0].cancelled(), false);
  fired.heard({ id: 'b', speaker: 'Ben', text: 'so' });
  assert.equal(fired.lone[0].cancelled(), true);
});
