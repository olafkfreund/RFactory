'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createCallManager } = require('../call.js');
const { createVmSpawn } = require('../vm-call.js');
const { createActionManager } = require('../actions.js');
const { createInvestigationManager } = require('../investigations.js');
const { createGrantManager } = require('../grants.js');
const { hashLink } = require('../schedule.js');
const { makeRedactor } = require('../../core/src/redact.js');
const { createCfactorySource } = require('../../core/src/sources/cfactory.js');

const flush = () => new Promise((resolve) => setImmediate(resolve));
const deferred = () => { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };
const audio = (seg, value = seg, extra = {}) => ({ type: 'audio', seg, i: 0, n: 1, at: seg * 800, end: seg * 800 + 200,
  stream: 'person', data: Buffer.from([value, 0]).toString('base64'), ...extra });

function fakeClock() {
  let time = 0, id = 0;
  const timers = new Map();
  return {
    now: () => time,
    setTimeout(fn, delay) { const key = ++id; timers.set(key, { at: time + delay, fn }); return key; },
    clearTimeout(key) { timers.delete(key); },
    tick(ms) {
      const end = time + ms;
      while (true) {
        const due = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        time = due[1].at; timers.delete(due[0]); due[1].fn();
      }
      time = end;
    },
  };
}

function setup({ create = createCallManager, brainTurn, ttsSay, sourceSnapshot, sourceStandup, tts, maleTts, avatar, random, desktop, stt, listen, language, sttUrl, sttSecretFile, extra, standalone } = {}) {
  const clock = fakeClock();
  const children = [], events = [], kills = [], spoken = [], spawnOptions = [];
  const snapshot = { items: [{ id: 'FCT-1', state: 'blocked', title: 'Blocked' }], fetched_at: 'today', newest_update: 'today' };
  const standup = { cards: [{ card_key: 'FCT-2', title: 'Ready card', status: 'ready', acceptance_criteria: ['ready'] }],
    conflicting: 0, freshness: { state: 'current', last_polled_at: 'today' }, fetched_at: 'today' };
  const child = (bin, args, options) => {
    spawnOptions.push(options);
    const c = new EventEmitter();
    c.pid = 100 + children.length;
    c.desktop_id = 'd1';
    c.stdin = new EventEmitter();
    c.stdin.write = (line) => { spoken.push(line); return true; };
    c.stdout = new EventEmitter(); c.stdout.setEncoding = () => {};
    c.stderr = new EventEmitter();
    c.output = (msg) => c.stdout.emit('data', `${JSON.stringify(msg)}\n`);
    c.close = () => c.emit('close', 0);
    children.push(c);
    return c;
  };
  const originalKill = process.kill;
  process.kill = (pid, signal) => { kills.push([pid, signal]); };
  const manager = create({ spawn: child, source: { snapshot: sourceSnapshot || (async () => snapshot), ...(standalone ? {} : { standupData: sourceStandup || (async () => standup) }) },
    brain: { turn: brainTurn || (async () => ({ text: 'FCT-1 is blocked.' })) },
    tts: tts || { voice: 'espeak-ng', say: async (s) => ({ wav: ttsSay ? await ttsSay(s) : Buffer.from(s), voice: 'espeak-ng' }) },
    maleTts, avatar, random, redactor: makeRedactor([]), clock, quietMs: 1500, botCmd: ['fake-bot'], desktop, stt, listen, language, sttUrl, sttSecretFile, ...extra });
  manager.subscribe((event) => events.push(event));
  const restore = () => { process.kill = originalKill; };
  const messages = () => spoken.filter((s) => s.startsWith('{')).map((s) => JSON.parse(s));
  const heard = async (id, text, speaker = 'Person') => {
    children.at(-1).output({ type: 'heard', id, speaker, text, final: true });
    clock.tick(1500); await flush();
  };
  return { manager, children, events, kills, spoken, messages, spawnOptions, clock, heard, restore, snapshot, standup };
}

async function finishSpeech(f, from = 0) {
  let index = from;
  for (let n = 0; n < 10; n++) {
    await flush();
    const message = f.messages().filter((m) => m.type === 'speak')[index];
    if (!message) break;
    f.children[0].output({ type: 'spoke', seq: message.seq, result: 'done' });
    index++;
  }
  await flush();
  return index;
}

function pairingCall(t, config = {}) {
  const link = 'https://teams.microsoft.com/meet/123?p=not-for-the-log';
  const clock = fakeClock();
  const rows = [], speech = [], questions = [], transcriptions = [];
  const slot = config.slot ?? { id: 'slot', ends_at: 500000 };
  const record = { append: async (row) => { rows.push(row); await config.append?.(row); } };
  const grants = createGrantManager({ clock, record, roles: { has: () => true },
    schedule: { match: ({ linkHash, projectId }) => linkHash === hashLink(link) && projectId === (config.projectId ?? null) ? slot : null } });
  const actions = config.actions?.(grants);
  const f = setup({ extra: { clock, grants, actions }, listen: config.listen ?? 'audio', stt: { transcribe: async (pcm) => {
    transcriptions.push(pcm); return { text: '' };
  } }, brainTurn: async (...args) => { questions.push(args); return { text: '' }; },
  ttsSay: async (text) => { speech.push(text); return Buffer.from(text); } });
  t.after(f.restore);
  async function request(email, scope, displayed = true) {
    const child = f.children.at(-1);
    const start = f.messages().length;
    const requested = f.manager.requestPairing(email, scope);
    await flush();
    const { code_id } = f.messages().slice(start).find(({ type }) => type === 'pairing-code') ?? {};
    assert.ok(code_id);
    child.output({ type: 'pairing-result', code_id, displayed });
    return requested;
  }
  return { ...f, request, grants, actions, clock, link, rows, speech, questions, transcriptions };
}

test('pairing follows in-call state, clears the bot tile and speaks activation and revoke once', async (t) => {
  const f = pairingCall(t);
  const { manager } = f;
  const email = 'Approver@Example.com';
  await manager.start(f.link);
  const child = f.children[0];
  for (const state of ['joining', 'lobby']) {
    child.output({ type: 'state', state });
    assert.equal((await manager.requestPairing(email, 'tests')).status, 409);
    assert.equal((await manager.verifyPairing(email, 'BBBBBB')).status, 409);
    assert.equal(manager.revokeGrant(email, 'none').status, 409);
  }
  child.output({ type: 'state', state: 'in-call' });
  child.output({ type: 'pairing-display', ready: true });
  const request = () => f.request(email, 'tests');
  const ipc = () => f.messages().filter(({ type }) => type.startsWith('pairing-'));
  assert.deepEqual(await request(), { status: 200 });
  assert.equal(manager.grantStatus().pending, true);
  await request();
  assert.deepEqual(ipc().map(({ type }) => type), ['pairing-code', 'pairing-clear', 'pairing-code']);
  const wrong = 'submitted-private-text';
  for (let i = 0; i < 3; i++) assert.deepEqual(await manager.verifyPairing(email, wrong), { status: 400, error: 'invalid-code' });
  assert.equal(ipc().at(-1).type, 'pairing-clear');
  assert.equal(manager.grantStatus().pending, false);
  await request();
  f.clock.tick(120000);
  assert.equal(ipc().at(-1).type, 'pairing-clear');
  await request();
  const { code } = ipc().at(-1);
  const { grant } = await manager.verifyPairing(email, code);
  assert.equal(ipc().at(-1).type, 'pairing-clear');
  assert.equal(manager.grantStatus().grant.grant_id, grant.grant_id);
  const granted = f.events.find(({ state }) => state === 'granted');
  assert.deepEqual(granted, { type: 'grant-updated', state: 'granted', ...grant });
  let completed = await finishSpeech(f);
  assert.equal(f.speech.filter((line) => line === 'This call is elevated, scope tests.').length, 1);
  const revoking = manager.revokeGrant(email, grant.grant_id);
  assert.equal(manager.grantStatus().grant, null);
  assert.deepEqual(await revoking, { status: 200, revoked: true });
  completed = await finishSpeech(f, completed);
  assert.equal(f.speech.filter((line) => line === 'Elevated access has ended.').length, 1);
  await request();
  const second = await manager.verifyPairing(email, ipc().at(-1).code);
  assert.equal(second.status, 200);
  completed = await finishSpeech(f, completed);
  f.clock.tick(second.grant.expires_at - f.clock.now());
  await finishSpeech(f, completed);
  assert.equal(manager.grantStatus().grant, null);
  assert.equal(f.speech.filter((line) => line === 'Elevated access has ended.').length, 2);
  await request();
  const stopping = manager.stop();
  assert.equal((await manager.requestPairing(email, 'tests')).status, 409);
  assert.deepEqual(f.messages().slice(-2).map(({ type }) => type), ['pairing-clear', 'leave']);
  child.close();
  await stopping;
  assert.equal(f.questions.length + f.transcriptions.length, 0);
  const publicData = JSON.stringify([f.events, f.rows, f.speech]);
  for (const secret of [code, wrong, f.link, 'not-for-the-log']) assert.ok(!publicData.includes(secret));
});

test('disconnect aborts an in-flight grant, ends a live grant and separates successive project calls', async (t) => {
  const audit = deferred();
  let wait = true;
  const f = pairingCall(t, { projectId: 'project', append: (row) => row.state === 'granted' && wait ? audit.promise : undefined });
  const { manager } = f;
  const begin = async () => {
    await manager.start(f.link, { binding: { projectId: 'project', name: 'Project', repositories: [] } });
    f.children.at(-1).output({ type: 'state', state: 'in-call' });
    f.children.at(-1).output({ type: 'pairing-display', ready: true });
    await f.request('approve@example.com', 'read');
    return f.messages().findLast(({ type }) => type === 'pairing-code').code;
  };
  const close = async () => { f.children.at(-1).close(); await manager.stop(); };
  const code = await begin();
  const verifying = manager.verifyPairing('approve@example.com', code);
  await close();
  audit.resolve();
  assert.equal((await verifying).status, 409);
  assert.equal(f.events.some(({ state }) => state === 'granted'), false);
  wait = false;
  const next = await begin();
  assert.equal((await manager.verifyPairing('approve@example.com', next)).status, 200);
  assert.equal(f.events.find(({ state }) => state === 'granted').generation, 2);
  await close();
  assert.equal(manager.grantStatus().grant, null);
  assert.equal(f.rows.at(-1).state, 'ended');
  assert.notEqual(f.rows[0].session_id, f.rows.at(-1).session_id);
});

test('pairing requires a display and a matching render acknowledgement, and clears failed delivery', async (t) => {
  const f = pairingCall(t);
  const email = 'approve@example.com';
  const unavailable = { status: 409, error: 'display-unavailable' };
  await f.manager.start(f.link);
  const child = f.children[0];
  t.after(() => child.close());
  child.output({ type: 'state', state: 'in-call' });
  assert.equal(f.manager.grantStatus(email).display_ready, false);
  assert.deepEqual(await f.manager.requestPairing(email, 'read'), unavailable);
  assert.deepEqual(f.rows, []);
  child.output({ type: 'pairing-display', ready: true });
  assert.deepEqual(await f.request(email, 'read', false), unavailable);
  assert.equal(f.manager.grantStatus(email).pending, false);
  const requesting = f.manager.requestPairing(email, 'read');
  await flush();
  const { code } = f.messages().findLast(({ type }) => type === 'pairing-code');
  assert.equal(f.manager.grantStatus(email).pending, false);
  assert.deepEqual(await f.manager.verifyPairing(email, code), { status: 409, error: 'busy' });
  child.output({ type: 'pairing-result', code_id: 'stale', displayed: true });
  f.clock.tick(5000);
  assert.deepEqual(await requesting, unavailable);
  assert.equal(f.messages().at(-1).type, 'pairing-clear');
  assert.deepEqual(await f.request(email, 'read'), { status: 200 });
  assert.equal(f.manager.grantStatus(email).can_verify, true);
  child.output({ type: 'pairing-display', ready: false });
  assert.equal(f.manager.grantStatus(email).pending, false);
  assert.equal(f.messages().at(-1).type, 'pairing-clear');
});

test('leaving in-call for the lobby clears pending codes and ends active elevation even after re-entry', async (t) => {
  const audit = deferred();
  let delayGrant = false;
  const f = pairingCall(t, { append: ({ state }) => delayGrant && state === 'granted' ? audit.promise : undefined });
  const email = 'approve@example.com';
  await f.manager.start(f.link);
  const child = f.children[0];
  t.after(() => child.close());
  const state = (state) => child.output({ type: 'state', state });
  child.output({ type: 'pairing-display', ready: true });
  state('in-call');
  await f.request(email, 'read');
  state('lobby');
  assert.equal(f.messages().at(-1).type, 'pairing-clear');
  state('in-call');
  assert.equal(f.manager.grantStatus(email).pending, false);
  await f.request(email, 'read');
  const code = () => f.messages().findLast(({ type }) => type === 'pairing-code').code;
  const { grant } = await f.manager.verifyPairing(email, code());
  const ctx = { sessionId: f.rows.at(-1).session_id, linkHash: hashLink(f.link), projectId: null, scope: 'read' };
  assert.equal(f.grants.check(ctx).ok, true);
  state('joining');
  assert.equal(f.grants.check(ctx).ok, false);
  assert.equal(f.rows.at(-1).grant_id, grant.grant_id);
  assert.equal(f.rows.at(-1).reason, 'joining');
  state('in-call');
  assert.equal(f.manager.grantStatus(email).grant, null);
  await f.request(email, 'read');
  delayGrant = true;
  const activating = f.manager.verifyPairing(email, code());
  state('lobby');
  state('in-call');
  audit.resolve();
  assert.deepEqual(await activating, { status: 409, error: 'activation-stale' });
  assert.equal(f.rows.at(-1).reason, 'call-not-live');
  assert.equal(f.grants.check(ctx).ok, false);
});

test('platform stderr logs replace the current meeting URL including its query', async (t) => {
  const f = pairingCall(t, { listen: 'platform' });
  await f.manager.start(f.link);
  const child = f.children[0];
  t.after(() => child.close());
  child.stderr.emit('data', Buffer.from(`Cannot navigate to ${f.link}`));
  assert.deepEqual(f.events.at(-1), { type: 'log', message: 'Cannot navigate to [redacted]' });
});

test('avatar resolves once per call and the child receives its id only when set', async () => {
  for (const [avatar, random, expected] of [
    [undefined, () => 0, undefined], ['m04', () => 0, 'm04'],
    [['f01', 'm04'], () => 0.99, 'm04'], ['random', () => 0, 'f01'],
  ]) {
    const f = setup({ avatar, random });
    try {
      await f.manager.start('link');
      assert.equal(f.spawnOptions[0].env.RFACTORY_AVATAR, expected);
      assert.equal(Object.hasOwn(f.spawnOptions[0].env, 'RFACTORY_AVATAR'), expected !== undefined);
      const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    } finally { f.restore(); }
  }
});

test('male faces use the male voice; female, absent and missing male voice use default', async () => {
  const female = { voice: 'female', say: async (s) => ({ wav: Buffer.from(s), voice: 'female' }) };
  const male = { voice: 'male', say: async (s) => ({ wav: Buffer.from(s), voice: 'male' }) };
  for (const [avatar, maleTts, voice] of [
    ['m04', male, 'male'], ['f01', male, 'female'], [undefined, male, 'female'], ['m04', undefined, 'female'],
  ]) {
    const f = setup({ avatar, tts: female, maleTts });
    try {
      await f.manager.start('link');
      assert.deepEqual(f.events[0], { type: 'voice', voice });
      f.children[0].output({ type: 'state', state: 'in-call' });
      await flush();
      assert.equal(f.manager.current().find((e) => e.type === 'voice').voice, voice);
      const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    } finally { f.restore(); }
  }
});

test('start, greeting, voice, mic and stopped state', async () => {
  const f = setup();
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij');
    assert.equal(f.manager.running, true);
    assert.equal(f.spoken[0], 'https://meet.google.com/abc-defg-hij\n');
    assert.deepEqual(f.events[0], { type: 'voice', voice: 'espeak-ng' });
    await assert.rejects(f.manager.start('other'), /busy/);
    f.children[0].output({ type: 'state', state: 'in-call' });
    await flush();
    assert.equal(f.messages().find((m) => m.type === 'speak'), undefined);
    assert.deepEqual(f.manager.current().find((e) => e.type === 'hearing'), { type: 'hearing', state: 'captions-off', notConfigured: true });
    f.children[0].output({ type: 'captions', on: true });
    await flush();
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 1);
    assert.equal(f.messages().find((m) => m.type === 'speak').seq, 0);
    assert.equal(f.manager.current().find((e) => e.type === 'hearing').state, 'captions');
    f.children[0].output({ type: 'captions', on: true });
    await flush();
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 1);
    f.children[0].output({ type: 'mic', muted: false });
    f.children[0].output({ type: 'spoke', seq: 0, result: 'done' });
    assert.ok(f.events.some((e) => e.type === 'greeting' && e.result === 'done'));
    assert.ok(f.events.some((e) => e.type === 'mic' && e.muted === false));
    const stopping = f.manager.stop('test');
    assert.equal(f.messages().at(-1).type, 'leave');
    f.children[0].close(); await stopping;
    assert.equal(f.manager.running, false);
    assert.equal(f.events.at(-1).state, 'stopped');
  } finally { f.restore(); }
});

const MEET = 'https://meet.google.com/abc-defg-hij';
const logsOf = (f) => f.events.filter((e) => e.type === 'log').map((e) => e.message);
const speaks = (f) => f.messages().filter((m) => m.type === 'speak');
async function stopNow(f) { const stopping = f.manager.stop(); f.children[0].close(); await stopping; }
const botSpeech = (events) => events.filter((e) => e.type === 'bot-speech');
const speaking = { type: 'bot-speech', state: 'speaking' };
const idle = (result) => ({ type: 'bot-speech', state: 'idle', result });

test('bot speech replays speaking until the answer is acknowledged, then replays idle until stop', async (t) => {
  const f = setup();
  t.after(f.restore);
  await f.manager.start('link');
  await f.heard('1', 'Factory, why is FCT-1 blocked?');
  assert.equal(speaks(f).length, 1);
  assert.deepEqual(botSpeech(f.events), [speaking]);
  assert.deepEqual(botSpeech(f.manager.current()), [speaking]);
  await finishSpeech(f);
  assert.deepEqual(botSpeech(f.events), [speaking, idle('done')]);
  assert.deepEqual(botSpeech(f.manager.current()), [idle('done')]);
  await stopNow(f);
  assert.deepEqual(botSpeech(f.manager.current()), []);
});

test('bot speech stays busy through a held cue and every sentence of a queued answer', async (t) => {
  const pending = deferred();
  const f = setup({ brainTurn: () => pending.promise });
  t.after(f.restore);
  await f.manager.start('link');
  await f.heard('1', 'Factory, why is FCT-1 blocked?');
  f.clock.tick(3000); await flush();
  pending.resolve({ text: 'First. Second.' }); await flush();
  assert.ok(f.events.some((e) => e.type === 'answer'));
  for (const [index, sentence] of ['One moment.', 'First.', 'Second.'].entries()) {
    const messages = speaks(f);
    assert.equal(messages.length, index + 1);
    const { seq, wav } = messages[index];
    assert.equal(Buffer.from(wav, 'base64').toString(), sentence);
    assert.deepEqual(botSpeech(f.events), [speaking]);
    f.children[0].output({ type: 'spoke', seq, result: 'done' });
    await flush();
  }
  assert.deepEqual(botSpeech(f.events), [speaking, idle('done')]);
  await stopNow(f);
});

test('bot speech reports failed when synthesis fails', async (t) => {
  const f = setup({ ttsSay: async () => { throw new Error('synthesis failed'); } });
  t.after(f.restore);
  await f.manager.start('link');
  await f.heard('1', 'Factory, why is FCT-1 blocked?');
  assert.deepEqual(speaks(f), []);
  assert.deepEqual(botSpeech(f.events), [speaking, idle('failed')]);
  await stopNow(f);
});

test('bot speech emits no idle on stop and nothing leaks into a new call', async (t) => {
  const f = setup();
  t.after(f.restore);
  await f.manager.start('link');
  await f.heard('1', 'Factory, why is FCT-1 blocked?');
  const [{ seq }] = speaks(f);
  const child = f.children[0];
  await stopNow(f);
  const stopped = f.events.findIndex((e) => e.type === 'state' && e.state === 'stopped');
  assert.ok(stopped >= 0);
  assert.deepEqual(botSpeech(f.events.slice(0, stopped)), [speaking]);
  await f.manager.start('link');
  child.output({ type: 'spoke', seq, result: 'done' }); await flush();
  assert.deepEqual(botSpeech(f.events.slice(stopped)), []);
  assert.deepEqual(botSpeech(f.manager.current()), []);
  const stopping = f.manager.stop(); f.children[1].close(); await stopping;
});

test('bot speech follows the farewell tail while the previous utterance is still synthesizing', async (t) => {
  const pending = deferred();
  const synthesizing = [];
  const f = setup({ brainTurn: async () => ({ text: 'First.' }), ttsSay: (sentence) => {
    synthesizing.push(sentence);
    return sentence === 'Leaving now.' ? Buffer.from(sentence) : pending.promise;
  } });
  t.after(f.restore);
  await f.manager.start('link');
  await f.heard('1', 'Factory, why is FCT-1 blocked?');
  assert.deepEqual(synthesizing, ['First.']);
  assert.deepEqual(speaks(f), []);
  await f.heard('2', 'Factory, leave.');
  assert.deepEqual(said(f), ['Leaving now.']);
  assert.deepEqual(botSpeech(f.events), [speaking]);
  await finishSpeech(f);
  assert.equal(f.messages().at(-1).type, 'leave');
  const speech = botSpeech(f.events);
  assert.deepEqual(speech, speech.length === 1 ? [speaking] : [speaking, idle('done')]);
  await stopNow(f);
  pending.resolve(Buffer.from('Old answer.')); await flush();
  assert.deepEqual(said(f), ['Leaving now.']);
  assert.deepEqual(botSpeech(f.events), speech);
  assert.deepEqual(botSpeech(f.manager.current()), []);
});

test('Meet captions off holds the greeting; a later on greets once', async () => {
  const f = setup();
  try {
    await f.manager.start(MEET);
    f.children[0].output({ type: 'state', state: 'in-call' });
    f.children[0].output({ type: 'captions', on: false });
    await flush();
    assert.equal(speaks(f).length, 0);
    assert.ok(logsOf(f).some((m) => /^captions off ms=\d+$/.test(m)));
    assert.deepEqual(f.manager.current().find((e) => e.type === 'hearing'), { type: 'hearing', state: 'captions-off', notConfigured: true });
    f.children[0].output({ type: 'captions', on: true });
    f.children[0].output({ type: 'captions', on: true });
    await flush();
    assert.equal(speaks(f).length, 1);
    await stopNow(f);
  } finally { f.restore(); }
});

test('caption timing lines count from in-call and the summary fires 5 s after a heard line', async () => {
  const f = setup();
  try {
    await f.manager.start(MEET);
    f.children[0].output({ type: 'state', state: 'in-call' });
    f.clock.tick(2000);
    f.children[0].output({ type: 'captions', on: true });
    f.clock.tick(1000);
    f.children[0].output({ type: 'heard', id: 1, speaker: 'P', text: 'secret caption words', final: true });
    f.children[0].output({ type: 'heard', id: 2, speaker: 'P', text: 'secret caption words', final: true });
    f.clock.tick(5000);
    await flush();
    const lines = logsOf(f).filter((m) => /caption/.test(m));
    assert.deepEqual(lines, ['captions on ms=2000', 'first caption ms=3000', 'captions heard ms=8000 lines=2']);
    f.children[0].output({ type: 'heard', id: 3, speaker: 'P', text: 'secret caption words', final: true });
    f.clock.tick(5000);
    assert.equal(logsOf(f).filter((m) => m.startsWith('captions heard'))[1], 'captions heard ms=13000 lines=1');
    for (const m of logsOf(f).filter((m) => /^(captions|first caption)/.test(m)))
      assert.match(m, /^((captions (on|off)|first caption) ms=\d+|captions heard ms=\d+ lines=\d+)$/);
    assert.ok(!logsOf(f).some((m) => m.includes('secret')));
    await stopNow(f);
  } finally { f.restore(); }
});

test('Stop clears the pending caption summary', async () => {
  const f = setup();
  try {
    await f.manager.start(MEET);
    f.children[0].output({ type: 'state', state: 'in-call' });
    f.children[0].output({ type: 'captions', on: true });
    f.children[0].output({ type: 'heard', id: 1, speaker: 'P', text: 'hello', final: true });
    const stopping = f.manager.stop();
    f.clock.tick(5000);
    f.children[0].close(); await stopping;
    assert.ok(!logsOf(f).some((m) => m.startsWith('captions heard')));
  } finally { f.restore(); }
});

test('a captions line before in-call is dropped', async () => {
  const f = setup();
  try {
    await f.manager.start(MEET);
    const before = f.events.length;
    f.children[0].output({ type: 'captions', on: true });
    await flush();
    assert.equal(speaks(f).length, 0);
    assert.ok(!f.events.slice(before).some((e) => e.type === 'hearing'));
    assert.ok(!logsOf(f).some((m) => m.startsWith('captions on')));
    await stopNow(f);
  } finally { f.restore(); }
});

test('Meet with listen audio greets on in-call and drops a captions line', async () => {
  const f = setup({ stt: { transcribe: async () => ({ text: '' }) } });
  try {
    await f.manager.start(MEET, { listen: 'audio' });
    f.children[0].output({ type: 'state', state: 'in-call' });
    await flush();
    assert.equal(speaks(f).length, 1);
    const before = f.events.length;
    f.children[0].output({ type: 'captions', on: true });
    await flush();
    assert.ok(!f.events.slice(before).some((e) => e.type === 'hearing'));
    assert.ok(logsOf(f).some((m) => /unknown/.test(m)));
    await stopNow(f);
  } finally { f.restore(); }
});

test('Teams in platform mode greets on in-call and writes no caption timing lines', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    assert.equal(f.manager.current().find((e) => e.type === 'hearing').state, 'captions');
    f.children[0].output({ type: 'state', state: 'in-call' });
    await flush();
    assert.equal(speaks(f)[0].seq, 0);
    f.children[0].output({ type: 'heard', id: 1, speaker: 'P', text: 'hello', final: true });
    f.clock.tick(5000);
    assert.ok(!logsOf(f).some((m) => /first caption|captions heard/.test(m)));
    await stopNow(f);
  } finally { f.restore(); }
});

test('current replays the latest call indicators and clears them after stop', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    assert.deepEqual(f.manager.current().find((e) => e.type === 'state'), { type: 'state', state: 'joining' });
    f.children[0].output({ type: 'state', state: 'lobby' });
    f.children[0].output({ type: 'state', state: 'in-call' });
    f.children[0].output({ type: 'mic', muted: false });
    await finishSpeech(f);
    assert.deepEqual(f.manager.current(), [
      { type: 'voice', voice: 'espeak-ng' }, { type: 'hearing', state: 'captions', notConfigured: true }, { type: 'state', state: 'in-call' },
      idle('done'), { type: 'mic', muted: false }, { type: 'greeting', result: 'done' },
    ]);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    assert.deepEqual(f.manager.current(), []);
  } finally { f.restore(); }
});

test('join-failure logs one fixed line from validated values, in both modes, only before in-call', async () => {
  const valid = { type: 'join-failure', code: 'denied', reason: 'cant-join', attempt: 1, of: 3, retrying: true };
  const malformed = [
    { code: 'ENOENT' }, { code: undefined }, { code: ['denied'] }, { reason: 'secret words' }, { reason: undefined }, { reason: 1 },
    { attempt: 3, of: 2 }, { of: 4 }, { of: 0 }, { attempt: 0 }, { attempt: 1.5 }, { attempt: '1' }, { of: 2.5 }, { of: '3' },
    { retrying: 'true' }, { retrying: undefined }, { attempt: 3, of: 3, retrying: true },
  ];
  for (const listen of ['platform', 'audio']) {
    const f = setup({ stt: { transcribe: async () => ({ text: '' }) } });
    const logs = () => f.events.filter((e) => e.type === 'log').map((e) => e.message);
    try {
      await f.manager.start('https://teams.live.com/meet/123', { listen });
      const [child] = f.children;
      child.output(valid);
      child.output({ ...valid, attempt: 3, retrying: false, detail: 'secret words' });
      child.output({ ...valid, code: 'unknown', reason: 'other' });
      assert.deepEqual(logs(), ['join failed (attempt 1/3, retrying): denied, cant-join',
        'join failed (attempt 3/3): denied, cant-join', 'join failed (attempt 1/3, retrying): unknown, other']);
      for (const extra of malformed) {
        const before = logs().length;
        child.output({ ...valid, ...extra });
        assert.deepEqual(logs().slice(before), ['dropped malformed join-failure'], JSON.stringify(extra));
      }
      child.output({ type: 'state', state: 'in-call' });
      const before = logs().length;
      child.output(valid);
      assert.deepEqual(logs().slice(before), ['dropped malformed join-failure']);
      const stopping = f.manager.stop(); child.close(); await stopping;
    } finally { f.restore(); }
  }
});

test('join-failure in the same chunk as state error is logged before the call stops', async () => {
  const f = setup();
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij');
    const lines = [{ type: 'join-failure', code: 'denied', reason: 'removed', attempt: 3, of: 3, retrying: false },
      { type: 'state', state: 'error', code: 'denied' }];
    f.children[0].stdout.emit('data', lines.map((line) => `${JSON.stringify(line)}\n`).join(''));
    const logs = f.events.filter((e) => e.type === 'log').map((e) => e.message);
    assert.deepEqual(logs, ['join failed (attempt 3/3): denied, removed', 'stopping: error']);
    f.children[0].close(); await f.manager.stop();
  } finally { f.restore(); }
});

test('audio overrides scope, excludes captions, and settles reverse completions in capture order', async () => {
  const first = deferred(), second = deferred();
  const languages = [];
  const f = setup({ stt: { transcribe: (pcm, language) => { languages.push(language); return pcm[0] === 0 ? first.promise : second.promise; } }, language: 'en-GB' });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    assert.equal(f.spawnOptions[0].env.RFACTORY_LISTEN, 'audio');
    assert.equal(f.spawnOptions[0].env.RFACTORY_LANGUAGE, 'en-GB');
    f.children[0].output({ type: 'heard', id: 'caption', speaker: 'Wrong', text: 'Factory, wrong?' });
    f.children[0].output({ type: 'roster', count: 1, name: 'Alice' });
    f.children[0].output(audio(0));
    f.clock.tick(800);
    f.children[0].output(audio(1));
    await flush();
    assert.deepEqual(languages, ['en', 'en']);
    second.resolve({ text: 'what changed?' }); await flush();
    f.clock.tick(1200);
    assert.equal(f.events.filter((e) => e.type === 'question').length, 0);
    first.resolve({ text: 'Factory,' }); await flush();
    assert.deepEqual(f.events.filter((e) => e.type === 'question').map((e) => [e.text, e.speaker]), [['what changed?', 'Participant']]);
    assert.equal(f.manager.current().find((e) => e.type === 'roster').name, 'Alice');
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('speech keeps a wake-word turn open until its later question arrives', async () => {
  const f = setup({ stt: { transcribe: async (pcm) => ({ text: pcm[0] ? 'what changed?' : 'Factory,' }) } });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    f.clock.tick(1000); f.children[0].output(audio(0));
    for (let at = 1200; at <= 3900; at += 300) {
      f.clock.tick(at - f.clock.now()); f.children[0].output({ type: 'speech', stream: 'person' });
    }
    f.clock.tick(400); f.children[0].output(audio(1, 1));
    await flush(); f.clock.tick(1000); await flush();
    assert.deepEqual(f.events.filter((e) => e.type === 'question').map((e) => e.text), ['what changed?']);
    assert.ok(f.events.some((e) => e.type === 'log' && /turn ms=1000 segments=2/.test(e.message)));
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('a later utterance is a separate turn and waits behind earlier STT', async () => {
  const first = deferred();
  const f = setup({ stt: { transcribe: (pcm) => pcm[0] ? Promise.resolve({ text: 'Factory, second?' }) : first.promise } });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    f.clock.tick(1000); f.children[0].output(audio(0)); await flush();
    f.clock.tick(1000); f.clock.tick(3000); f.children[0].output(audio(1, 1)); await flush();
    f.clock.tick(1000); await flush();
    assert.equal(f.events.filter((e) => e.type === 'question').length, 0);
    first.resolve({ text: 'Factory, first?' }); await flush();
    assert.deepEqual(f.events.filter((e) => e.type === 'question').map((e) => e.text), ['first?', 'second?']);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('audio pieces are bounded, duplicate pieces rejected, overflow counted and leave discards results', async () => {
  const pending = deferred();
  const signals = [];
  const f = setup({ stt: { transcribe: (pcm, language, opts) => { signals.push(opts.signal); return pending.promise; } } });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    f.children[0].output(audio(0, 0, { i: 1, n: 2 })); // missing first piece
    f.children[0].output(audio(0, 0, { n: 27 }));
    f.children[0].output(audio(0, 0, { n: 2 }));
    f.children[0].output(audio(0, 0, { n: 2 })); // duplicate i
    f.children[0].output(audio(0, 0, { i: 1, n: 2 }));
    f.children[0].output(audio(1));
    f.children[0].output(audio(2)); // third concurrent request overflows
    await flush();
    assert.equal(signals.length, 2);
    assert.ok(f.manager.current().find((e) => e.type === 'hearing').dropped >= 3);
    const stopping = f.manager.stop();
    assert.ok(signals.every((signal) => signal.aborted));
    pending.resolve({ text: 'Factory, should be ignored?' }); await flush();
    f.clock.tick(5000);
    assert.equal(f.events.filter((e) => e.type === 'question').length, 0);
    f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('reassembly rejects long segments, excess bytes, third incomplete and completed duplicates', async () => {
  const f = setup({ stt: { transcribe: async () => ({ text: '' }) } });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    const child = f.children[0];
    child.output(audio(0, 0, { end: 25001 }));
    child.output(audio(0, 0, { n: 2 }));
    child.output(audio(1, 1, { n: 2 }));
    child.output(audio(2, 2, { n: 2 }));
    child.output(audio(0, 0, { n: 2, i: 1 }));
    child.output(audio(0));
    f.clock.tick(1000); await flush();
    const chunk = Buffer.alloc(32768).toString('base64');
    for (let i = 0; i < 25; i++) child.output(audio(3, 0, { i, n: 26, data: chunk }));
    child.output({ type: 'hearing', state: 'own' });
    assert.equal(f.manager.current().find((e) => e.type === 'hearing').dropped, 5);
    const stopping = f.manager.stop(); child.close(); await stopping;
  } finally { f.restore(); }
});

test('audio log events contain counts and timing but no child or STT canary text', async () => {
  const canary = 'private-canary-phrase';
  const f = setup({ stt: { transcribe: async () => { throw { status: 503, body: canary }; } } });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    f.children[0].output({ type: 'log', message: canary });
    f.children[0].stderr.emit('data', Buffer.from(canary));
    f.children[0].output(audio(0)); await flush(); f.clock.tick(1000); await flush();
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    const logs = f.events.filter((e) => e.type === 'log').map((e) => e.message);
    assert.ok(logs.includes(`child stderr: ${Buffer.byteLength(canary)} bytes`));
    assert.ok(logs.some((line) => /stt ms=\d+ bytes=2/.test(line)));
    assert.ok(logs.some((line) => /stt pending=0 dropped=0/.test(line)));
    assert.ok(logs.every((line) => !line.includes(canary)));
  } finally { f.restore(); }
});

test('VM refusal reaches the call log in audio and platform modes', async () => {
  const runner = { create: async () => ({ status: 409, body: { error: 'capacity', message: 'canary.internal' } }) };
  for (const listen of ['audio', 'platform']) {
    const f = setup({ stt: { transcribe: async () => ({ text: '' }) }, extra: { spawn: createVmSpawn({ runner }) } });
    try {
      await f.manager.start('https://teams.live.com/meet/123', { listen });
      await flush();
      const logs = f.events.filter((e) => e.type === 'log').map((e) => e.message.trim());
      assert.equal(logs.filter((line) => line === 'desktop call failed: runner refused: capacity').length, 1,
        `${listen} logs: ${JSON.stringify(logs)}`);
      assert.ok(logs.every((line) => !/^child stderr: \d+ bytes$/.test(line)));
      assert.ok(!JSON.stringify(f.events).includes('canary.internal'));
    } finally { f.restore(); }
  }
});

test('a failed Zoom join cannot expose the invite passcode in the web call log', async () => {
  const f = setup();
  const passcode = 'dummy-zoom-passcode';
  const link = `https://us02web.zoom.us/j/123456789?pwd=${passcode}`;
  try {
    await f.manager.start(link, { listen: 'platform' });
    const child = f.children[0];
    child.output({ type: 'log', message: `join failed: Could not open ${link}` });
    child.output({ type: 'log', message: `redirect: https://zoom.us/signin?from=${encodeURIComponent(link)}` });
    child.output({ type: 'log', message: `client: https://app.zoom.us/wc/join/123456789?pwd='${passcode}` });
    child.output({ type: 'join-failure', code: 'auth-required', reason: 'other', attempt: 1, of: 3, retrying: false });
    const logs = f.events.filter((e) => e.type === 'log').map((e) => e.message);
    assert.ok(logs.includes('join failed: Could not open [redacted]'));
    assert.ok(logs.includes('redirect: https://zoom.us/signin?from=https%3A%2F%2Fus02web.zoom.us%2Fj%2F123456789%3Fpwd%3D[redacted]'));
    assert.ok(logs.includes('client: https://app.zoom.us/wc/join/123456789?pwd=[redacted]'));
    assert.ok(logs.every((line) => !line.includes(passcode)));
    const stopping = f.manager.stop(); child.close(); await stopping;
  } finally { f.restore(); }
});

test('notice failure remains visible after later own hearing lines', async () => {
  const f = setup({ stt: { transcribe: async () => ({ text: '' }) } });
  try {
    await f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' });
    f.children[0].output({ type: 'hearing', state: 'notice-failed' });
    f.children[0].output({ type: 'hearing', state: 'own' });
    assert.equal(f.manager.current().find((e) => e.type === 'hearing').state, 'notice-failed');
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('Zoom captions mode forwards notice failure and ignores own-transcription hearing events', async () => {
  const f = setup();
  try {
    await f.manager.start('https://zoom.us/j/123456789', { listen: 'platform' });
    const child = f.children[0];
    child.output({ type: 'hearing', state: 'notice-failed' });
    child.output({ type: 'hearing', state: 'own' });
    child.output({ type: 'hearing', state: 'no-audio' });
    assert.deepEqual(f.events.filter((e) => e.type === 'hearing'), [
      { type: 'hearing', state: 'captions', notConfigured: true },
      { type: 'hearing', state: 'notice-failed', listen: 'platform' },
    ]);
    assert.deepEqual(f.manager.current().find((e) => e.type === 'hearing'),
      { type: 'hearing', state: 'notice-failed', listen: 'platform' });
    const stopping = f.manager.stop(); child.close(); await stopping;
  } finally { f.restore(); }
});

test('auto hearing sends Zoom invite hosts to resolveListen as Zoom', async (t) => {
  const scope = require('../../core/src/scope.js');
  const resolveListen = t.mock.method(scope, 'resolveListen');
  const file = require.resolve('../call.js');
  const cached = require.cache[file];
  delete require.cache[file];
  let create;
  try { create = require(file).createCallManager; } finally { require.cache[file] = cached; }
  const f = setup({ create, listen: 'auto' });
  try {
    for (const link of ['https://zoom.us/j/123456789', 'https://us02web.zoom.us/wc/join/123456789']) {
      await f.manager.start(link);
      const stopping = f.manager.stop(); f.children.at(-1).close(); await stopping;
    }
    assert.deepEqual(resolveListen.mock.calls.map(({ arguments: [options] }) => options),
      [{ listen: 'auto', platform: 'zoom', sttConfigured: false }, { listen: 'auto', platform: 'zoom', sttConfigured: false }]);
  } finally { f.restore(); }
});

test('explicit audio requires configuration and auto falls back to captions', async () => {
  const f = setup();
  try {
    await assert.rejects(f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' }), /stt-not-configured/);
    await f.manager.start('https://teams.live.com/meet/123');
    assert.equal(f.spawnOptions[0].env.RFACTORY_LISTEN, 'platform');
    assert.deepEqual(f.manager.current().find((e) => e.type === 'hearing'), { type: 'hearing', state: 'captions', notConfigured: true });
    f.children[0].output(audio(0));
    assert.equal(f.events.some((e) => e.type === 'question'), false);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('STT configuration requires exactly 32 hex characters', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-call-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'secret');
  for (const secret of ['bad', `${'a'.repeat(32)}\n`, 'g'.repeat(32)]) {
    fs.writeFileSync(file, secret);
    const f = setup({ sttUrl: 'http://stt', sttSecretFile: file });
    try {
      assert.equal(f.manager.config.sttConfigured, false);
      await assert.rejects(f.manager.start('https://teams.live.com/meet/123', { listen: 'audio' }), /stt-not-configured/);
      await f.manager.start('https://teams.live.com/meet/123');
      assert.equal(f.spawnOptions[0].env.RFACTORY_LISTEN, 'platform');
      const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    } finally { f.restore(); }
  }
  fs.writeFileSync(file, 'a'.repeat(32));
  const f = setup({ sttUrl: 'http://stt', sttSecretFile: file });
  try { assert.equal(f.manager.config.sttConfigured, true); } finally { f.restore(); }
});

test('Piper fallback reports the new voice to current and live subscribers', async () => {
  const tts = { voice: 'piper:test', say: async (s) => { tts.voice = 'espeak-ng'; return { wav: Buffer.from(s), voice: 'espeak-ng' }; } };
  const f = setup({ tts });
  try {
    await f.manager.start('link');
    f.children[0].output({ type: 'state', state: 'in-call' });
    await flush();
    assert.deepEqual(f.events.filter((e) => e.type === 'voice'), [
      { type: 'voice', voice: 'piper:test' }, { type: 'voice', voice: 'espeak-ng' },
    ]);
    assert.deepEqual(f.manager.current().find((e) => e.type === 'voice'), { type: 'voice', voice: 'espeak-ng' });
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('stop during lobby waits for exit; TERM then KILL are sent to only its group', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    f.children[0].output({ type: 'state', state: 'lobby' });
    const stopping = f.manager.stop('test');
    await assert.rejects(f.manager.start('next'), /busy/);
    f.clock.tick(10000);
    assert.deepEqual(f.kills, [[-100, 'SIGTERM']]);
    f.clock.tick(5000);
    assert.deepEqual(f.kills, [[-100, 'SIGTERM'], [-100, 'SIGKILL']]);
    assert.equal(f.manager.running, true);
    f.children[0].close(); await stopping;
    await f.manager.start('next');
    assert.equal(f.children.length, 2);
    const nextStop = f.manager.stop(); f.children[1].close(); await nextStop;
  } finally { f.restore(); }
});

test('late brain result and playback after stop are dropped', async () => {
  const pending = deferred();
  const f = setup({ brainTurn: () => pending.promise });
  try {
    await f.manager.start('link');
    await f.heard('a', 'Factory, why is FCT-1 blocked?');
    const stopping = f.manager.stop('test');
    f.children[0].close(); await stopping;
    pending.resolve({ text: 'FCT-1 is blocked.' }); await flush();
    assert.equal(f.events.filter((e) => e.type === 'answer').length, 0);
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 0);
  } finally { f.restore(); }
});

test('stop during playback cancels the pending result and sends no later sentence', async () => {
  const f = setup({ brainTurn: async () => ({ text: 'First. Second.' }) });
  try {
    await f.manager.start('link');
    await f.heard('a', 'Factory, stand up.'); await flush();
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 1);
    const stopping = f.manager.stop('test');
    f.children[0].output({ type: 'spoke', seq: 0, result: 'done' });
    await flush();
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 1);
    f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('queue holds two waiting questions and drops the third', async () => {
  const pending = deferred();
  let turns = 0;
  const f = setup({ brainTurn: () => { turns++; return pending.promise; } });
  try {
    await f.manager.start('link');
    for (let i = 1; i <= 4; i++) await f.heard(String(i), `Factory, question ${i}?`);
    assert.equal(turns, 1);
    assert.ok(f.events.some((e) => e.type === 'log' && /queue full/.test(e.message)));
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('leave bypasses two waiting questions, cancels speech and leaves after speaking', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, stand up.');
    await f.heard('2', 'Factory, question two?');
    await f.heard('3', 'Factory, question three?');
    await f.heard('4', 'Factory, leave.');
    await flush();
    assert.ok(f.messages().some((m) => m.type === 'cancel'));
    const leave = f.messages().find((m) => m.type === 'speak' && Buffer.from(m.wav, 'base64').toString() === 'Leaving now.');
    assert.ok(leave);
    f.children[0].output({ type: 'spoke', seq: leave.seq, result: 'done' });
    await flush();
    assert.equal(f.messages().at(-1).type, 'leave');
    f.children[0].close(); await f.manager.stop();
  } finally { f.restore(); }
});

test('leave stops within five seconds when the child never acknowledges speech', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, leave.');
    await flush();
    assert.ok(f.messages().some((m) => m.type === 'speak'));
    f.clock.tick(4999); await flush();
    assert.equal(f.messages().filter((m) => m.type === 'leave').length, 0);
    f.clock.tick(1); await flush();
    assert.equal(f.messages().at(-1).type, 'leave');
    f.children[0].close(); await f.manager.stop();
    assert.equal(f.manager.running, false);
  } finally { f.restore(); }
});

test('manager 60-minute limit sends leave and waits for child exit', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    f.clock.tick(60 * 60 * 1000 - 1);
    assert.equal(f.messages().filter((m) => m.type === 'leave').length, 0);
    f.clock.tick(1);
    assert.equal(f.messages().at(-1).type, 'leave');
    assert.equal(f.manager.running, true);
    f.children[0].close(); await f.manager.stop();
    assert.equal(f.manager.running, false);
    assert.ok(f.events.some((e) => e.type === 'log' && e.message.includes('60-minute limit')));
  } finally { f.restore(); }
});

test('one moment after three seconds, facts check before speech, snapshot on answer', async () => {
  const pending = deferred();
  const f = setup({ brainTurn: () => pending.promise });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(2999); await flush();
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 0);
    f.clock.tick(1); await flush();
    const moment = f.messages().find((m) => m.type === 'speak');
    assert.equal(Buffer.from(moment.wav, 'base64').toString(), 'One moment.');
    f.children[0].output({ type: 'spoke', seq: moment.seq, result: 'done' });
    pending.resolve({ text: 'FCT-1 is done.' }); await flush();
    const answer = f.events.find((e) => e.type === 'answer');
    assert.equal(answer.text, "I couldn't confirm that.");
    assert.deepEqual(answer.snapshot.counts, { done: 0, in_progress: 0, blocked: 1, left: 0, unknown: 0 });
    assert.equal(answer.snapshot.unknown.length, 0);
    const checked = f.messages().find((m) => m.type === 'speak' && m.seq !== moment.seq);
    assert.equal(Buffer.from(checked.wav, 'base64').toString(), "I couldn't confirm that.");
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('sentence two synthesises while sentence one plays', async () => {
  const said = [];
  const f = setup({ brainTurn: async () => ({ text: 'First. Second.' }), ttsSay: async (s) => { said.push(s); return Buffer.from(s); } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?'); await flush();
    assert.deepEqual(said, ['First.', 'Second.']);
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 1);
    f.children[0].output({ type: 'spoke', seq: 0, result: 'done' }); await flush();
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 2);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('snapshot is reused for sixty seconds within a call', async () => {
  let fetches = 0;
  const f = setup({ sourceSnapshot: async () => { fetches++; return { items: f.snapshot.items, fetched_at: 'today' }; } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?'); await flush();
    f.children[0].output({ type: 'spoke', seq: 0, result: 'done' }); await flush();
    await f.heard('2', 'Factory, why is FCT-1 blocked?'); await flush();
    assert.equal(fetches, 1);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('standup speaks a local headline and emits only text and counts', async () => {
  let turns = 0;
  const f = setup({ brainTurn: async () => { turns++; throw new Error('brain-called'); } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, stand up.'); await flush();
    const answer = f.events.find((e) => e.type === 'answer');
    assert.deepEqual(Object.keys(answer).sort(), ['counts', 'text', 'type']);
    assert.deepEqual(answer.counts, { done: 0, now: 0, missing: 0, next: 1, issues: 0, unknown: 0, backlog: 0 });
    assert.match(answer.text, /Ready card/);
    assert.equal(turns, 0);
    await finishSpeech(f);
    assert.ok(f.messages().some((m) => m.type === 'speak' && answer.text.includes(Buffer.from(m.wav, 'base64').toString())));
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('a source without standupData speaks standup and next from its snapshot, never the brain', async () => {
  let turns = 0;
  const f = setup({ standalone: true, brainTurn: async () => { turns++; throw new Error('brain-called'); },
    sourceSnapshot: async () => ({ items: [{ id: 'o/r#1', title: 'First', state: 'left' }], fetched_at: 'F', newest_update: 'N', truncated: true }) });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, stand up.');
    let spoken = await finishSpeech(f);
    const answers = () => f.events.filter((e) => e.type === 'answer');
    assert.equal(answers()[0].text, 'Repository: 0 done, 0 in progress, 0 blocked, 1 left, 0 unknown. The repository has more items than were read.');
    assert.equal(answers()[0].snapshot.items.length, 1);
    await f.heard('2', "Factory, what's next?");
    await finishSpeech(f, spoken);
    assert.equal(answers()[1].text, 'Next: o/r#1: First.');
    assert.equal(turns, 0);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('a github source drops its token_env variable from the bot environment', async () => {
  process.env.RF_TEST_GITHUB_TOKEN = 'synthetic-token-value';
  const f = setup({ extra: { source: { kind: 'github', snapshot: async () => ({ items: [] }) },
    scope: { source: { kind: 'github', token_env: 'RF_TEST_GITHUB_TOKEN' } } } });
  try {
    await f.manager.start('link');
    assert.equal(Object.hasOwn(f.spawnOptions[0].env, 'RF_TEST_GITHUB_TOKEN'), false);
    assert.equal(process.env.RF_TEST_GITHUB_TOKEN, 'synthetic-token-value');
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { delete process.env.RF_TEST_GITHUB_TOKEN; f.restore(); }
});

test('standup cache is separate and a warm question snapshot keeps its read time', async () => {
  let reads = 0, standups = 0;
  const inputs = [];
  const f = setup({
    sourceSnapshot: async () => ({ items: [{ id: 'FCT-1', state: 'blocked', title: 'Blocked' }], fetched_at: `read-${++reads}` }),
    sourceStandup: async () => { standups++; return f.standup; },
    brainTurn: async (snap) => { inputs.push(snap); return { text: 'FCT-1 is blocked.' }; },
  });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    let spoken = await finishSpeech(f);
    const original = structuredClone(inputs[0]);
    f.clock.tick(100);
    await f.heard('2', 'Factory, stand up.');
    spoken = await finishSpeech(f, spoken);
    await f.heard('3', "Factory, what's next?");
    spoken = await finishSpeech(f, spoken);
    assert.equal(standups, 1);
    assert.equal(f.events.filter((e) => e.type === 'answer').at(-1).text, 'Next up: FCT-2: Ready card.');
    f.clock.tick(100);
    await f.heard('4', 'Factory, why is FCT-1 blocked?');
    spoken = await finishSpeech(f, spoken);
    assert.equal(reads, 1);
    assert.deepEqual(inputs[0], original);
    assert.deepEqual(inputs[1], original);
    f.clock.tick(59800); // the original snapshot expires at 60 s, even though the standup was newer
    await f.heard('5', 'Factory, why is FCT-1 blocked?');
    spoken = await finishSpeech(f, spoken);
    assert.equal(reads, 2);
    assert.equal(inputs[2].fetched_at, 'read-2');
    f.clock.tick(100); // the standup fetched at 100 ms has now expired
    await f.heard('6', 'Factory, stand up.');
    await finishSpeech(f, spoken);
    assert.equal(standups, 2);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

for (const command of ['stand up.', "what's next?"]) {
  test(`a slow ${command} read still says One moment after three seconds`, async () => {
    const pending = deferred();
    const f = setup({ sourceStandup: () => pending.promise });
    try {
      await f.manager.start('link');
      await f.heard('1', `Factory, ${command}`);
      f.clock.tick(2999); await flush();
      assert.equal(f.messages().filter((m) => m.type === 'speak').length, 0);
      f.clock.tick(1); await flush();
      const moment = f.messages().find((m) => m.type === 'speak');
      assert.equal(Buffer.from(moment.wav, 'base64').toString(), 'One moment.');
      pending.resolve(f.standup); await flush();
      assert.ok(f.events.some((e) => e.type === 'answer'));
      const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    } finally { f.restore(); }
  });

  test(`failed ${command} reads log only a code and speak the existing fallback`, async () => {
    const f = setup({ sourceStandup: async () => { throw new Error('private-marker'); } });
    try {
      await f.manager.start('link');
      await f.heard('1', `Factory, ${command}`); await flush();
      assert.ok(f.events.some((e) => e.type === 'log' && e.message === 'source failed: source-error'));
      assert.doesNotMatch(JSON.stringify(f.events), /private-marker/);
      assert.equal(f.events.filter((e) => e.type === 'answer').length, 0);
      const fallback = f.messages().find((m) => m.type === 'speak');
      assert.equal(Buffer.from(fallback.wav, 'base64').toString(), "Sorry, I can't answer that right now.");
      const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    } finally { f.restore(); }
  });

  test(`a ${command} result arriving after stop emits no answer`, async () => {
    const pending = deferred();
    let reads = 0;
    const f = setup({ sourceStandup: () => { reads++; return pending.promise; } });
    try {
      await f.manager.start('link');
      await f.heard('1', `Factory, ${command}`);
      assert.equal(reads, 1);
      const stopping = f.manager.stop(); f.children[0].close(); await stopping;
      pending.resolve(f.standup); await flush();
      assert.equal(f.events.filter((e) => e.type === 'answer').length, 0);
      assert.deepEqual(said(f), []);
    } finally { f.restore(); }
  });
}

test('slow source triggers one moment at three seconds and brain failure speaks fallback', async () => {
  const pending = deferred();
  const f = setup({ sourceSnapshot: () => pending.promise, brainTurn: async () => { throw new Error('brain-timeout'); } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(3000); await flush();
    const moment = f.messages().find((m) => m.type === 'speak');
    assert.equal(Buffer.from(moment.wav, 'base64').toString(), 'One moment.');
    pending.resolve(f.snapshot); await flush();
    f.children[0].output({ type: 'spoke', seq: moment.seq, result: 'done' }); await flush();
    const fallback = f.messages().find((m) => m.type === 'speak' && m.seq !== moment.seq);
    assert.equal(Buffer.from(fallback.wav, 'base64').toString(), "Sorry, I can't answer that right now.");
    assert.equal(f.events.find((e) => e.type === 'answer').text, "Sorry, I can't answer that right now.");
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('caption credentials are redacted for brain, events and logs; malformed and oversize lines are safe', async () => {
  const token = `cfk_${'a'.repeat(20)}`;
  let question;
  const f = setup({ brainTurn: async (_snap, opts) => { question = opts.question; return { text: 'Unknown.' }; } });
  try {
    await f.manager.start('link');
    await f.heard('1', `Factory, what is ${token}?`, `Name ${token}`); await flush();
    assert.equal(question, undefined); // #132: refused whole, where main sent it masked
    assert.equal(f.events.find((e) => e.type === 'question').text, '[redacted]');
    assert.ok(!JSON.stringify(f.events).includes(token));
    f.children[0].stdout.emit('data', `{bad ${token}\n`);
    f.children[0].stdout.emit('data', `${'x'.repeat(65537)}${token}\n`);
    f.children[0].output({ type: 'log', message: token });
    assert.ok(!JSON.stringify(f.events).includes(token));
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('#132: a request with a credential split by line breaks or spaces is refused before the brain; ordinary speech is unchanged', async () => {
  const registered = 'synthetic-Registered-0042';
  const body = 'Ab1'.repeat(12);
  const questions = [];
  const f = setup({ brainTurn: async (_snap, opts) => { questions.push(opts.question); return { text: 'Unknown.' }; },
    extra: { redactor: makeRedactor([registered]) } });
  const said = () => f.messages().filter((m) => m.type === 'speak').map((m) => Buffer.from(m.wav, 'base64').toString());
  const refusal = 'That request seems to contain a credential, so I did not pass it on. Please ask again without it.';
  try {
    await f.manager.start('link');
    const split = [`what is synthetic- Registered- 0042 for?`, `what is synthetic-Regis\ntered-0042 for?`,
      `what is ghp_${body.slice(0, 18)}\n${body.slice(18)} for?`, `what is ghp_${body.slice(0, 12)} ${body.slice(12, 24)} ${body.slice(24)} for?`,
      `is the password\n: synthetic-pass right?`, `ask Claude what is synthetic- Registered- 0042 for?`,
      `send bearer ${body.slice(0, 12)} ${body.slice(12, 24)} now`, `is the password: synthetic-pass remainder right?`, `what is ghp_${body} for?`];
    for (const [i, text] of split.entries()) {
      const before = said().length;
      await f.heard(`s${i}`, `Factory, ${text}`); await finishSpeech(f, before);
      assert.equal(said().slice(before).join(' '), refusal, text);
      assert.deepEqual(f.events.filter((e) => e.type === 'question').at(-1).text, '[redacted]');
    }
    // a split credential in the speaker label does not reach the page either
    let before = said().length;
    await f.heard('k1', `Factory, create a card for ghp_${body.slice(0, 12)} ${body.slice(12, 24)} ${body.slice(24)}`, `Ann ghp_${body.slice(0, 12)} ${body.slice(12, 24)} ${body.slice(24)}`);
    await finishSpeech(f, before);
    assert.equal(said().slice(before).join(' '), refusal);
    assert.deepEqual(f.events.filter((e) => e.type === 'question').at(-1), { type: 'question', id: 'k1', speaker: '[redacted]', text: '[redacted]', kind: 'question' });
    // a label that is not a short string is dropped whole
    f.children[0].output({ type: 'heard', id: 'k2', speaker: ['synthetic- Registered- 0042'], text: 'Factory, is synthetic- Registered- 0042 old?', final: true });
    f.clock.tick(1500); await flush(); await finishSpeech(f, before);
    assert.equal(f.events.find((e) => e.type === 'question' && e.id === 'k2').speaker, '[redacted]');
    // several refused requests while one refusal is still being spoken get that one refusal
    before = said().length;
    await f.heard('b1', `Factory, what is synthetic- Registered- 0042? Factory, is synthetic- Registered- 0042 old? Factory, who made synthetic- Registered- 0042?`);
    await f.heard('b2', `Factory, where is synthetic- Registered- 0042?`);
    await finishSpeech(f, before);
    assert.equal(said().slice(before).join(' '), refusal);
    assert.deepEqual(questions, []);
    const events = JSON.stringify(f.events);
    for (const piece of ['Registered-', 'tered-0042', body.slice(0, 12), body.slice(18), 'synthetic-pass', 'remainder']) assert.ok(!events.includes(piece), piece);
    // ordinary speech on one or several lines is unchanged, also when it names a token prefix
    for (const [i, text] of ['what is blocked today?', 'what is blocked\ntoday and who owns it?', 'what does the sk- prefix mean in our redaction rules?'].entries()) {
      const before = said().length;
      await f.heard(`o${i}`, `Factory, ${text}`); await finishSpeech(f, before);
    }
    assert.deepEqual(questions, ['what is blocked today?', 'what is blocked\ntoday and who owns it?', 'what does the sk- prefix mean in our redaction rules?']);
    // a credential cannot keep the bot in the call
    await f.heard('l1', 'Factory, leave. synthetic- Registered- 0042'); await flush();
    assert.ok(said().includes('Leaving now.'));
    assert.ok(!JSON.stringify(f.events).includes('Registered-'));
    f.children[0].close(); await flush();
  } finally { f.restore(); }
});

function fakeActions() {
  const a = { requests: [], started: [], ended: 0, subs: new Set() };
  a.request = async (...args) => { a.requests.push(args); return { status: 202, text: 'Server sentence.' }; };
  a.startCall = (g) => { a.started.push(g); };
  a.endCall = async () => { a.ended++; };
  a.subscribe = (fn) => { a.subs.add(fn); return () => a.subs.delete(fn); };
  return a;
}

test('action utterances go to actions.request and the server sentence is spoken; events replay', async () => {
  const actions = fakeActions();
  const clock = fakeClock();
  const children = [], spoken = [];
  const original = process.kill; process.kill = () => {};
  try {
    const manager = createCallManager({ actions, desktop: { request: async () => { throw new Error('desktop must not be asked'); } },
      source: { snapshot: async () => ({ items: [] }) },
      brain: { turn: async () => { throw new Error('brain must not be asked'); } }, tts: { voice: 'v', say: async (s) => ({ wav: Buffer.from(s), voice: 'v' }) },
      redactor: makeRedactor([]), clock, quietMs: 1500, botCmd: ['fake-bot'],
      spawn: () => {
        const c = new EventEmitter(); c.pid = 7; c.stdin = new EventEmitter(); c.stdin.write = (l) => { spoken.push(l); return true; };
        c.stdout = new EventEmitter(); c.stdout.setEncoding = () => {}; c.stderr = new EventEmitter();
        children.push(c); return c;
      } });
    await manager.start('link');
    assert.deepEqual(actions.started, [1]);
    children[0].stdout.emit('data', `${JSON.stringify({ type: 'heard', id: 1, speaker: 'Eve', text: 'Factory, create a card called Login', final: true })}\n`);
    clock.tick(1500); await flush(); await flush();
    assert.deepEqual(actions.requests, [['create a card called Login', 'Eve', { captionsMode: true }]]);
    const wav = spoken.filter((s) => s.startsWith('{')).map((s) => JSON.parse(s)).find((m) => m.type === 'speak');
    assert.equal(Buffer.from(wav.wav, 'base64').toString(), 'Server sentence.');
    children[0].stdout.emit('data', `${JSON.stringify({ type: 'spoke', seq: wav.seq, result: 'done' })}\n`);
    for (const fn of actions.subs) fn({ type: 'action-result', action: { generation: 1, text: 'FCT-9 changed and work started.' } });
    await flush(); await flush();
    assert.ok(spoken.some((line) => line.startsWith('{') && JSON.parse(line).type === 'speak' &&
      Buffer.from(JSON.parse(line).wav, 'base64').toString() === 'F C T 9 changed and work started.'));
    const event = { type: 'action-pending', action: { id: 'x', state: 'pending' } };
    for (const fn of actions.subs) fn(event);
    for (const fn of actions.subs) fn({ type: 'action-updated', action: { id: 'x', state: 'rejected' } });
    assert.deepEqual(manager.current().filter((e) => e.type.startsWith('action-')), [{ type: 'action-updated', action: { id: 'x', state: 'rejected' } }]);
    const stopping = manager.stop(); children[0].emit('close', 0); await stopping;
    assert.equal(actions.ended, 1);
    const count = spoken.length;
    for (const fn of actions.subs) fn({ type: 'action-result', action: { generation: 1, text: 'Too late.' } });
    await flush();
    assert.equal(spoken.length, count);
  } finally { process.kill = original; }
});

test('build status question with writes on falls back to the spoken question answer', async () => {
  const actions = fakeActions();
  actions.request = async () => ({ status: 200, question: true });
  const clock = fakeClock();
  const originalKill = process.kill;
  process.kill = () => {};
  try {
    const children = [], spoken = [];
    const manager = createCallManager({ actions, source: { snapshot: async () => ({ items: [{ id: 'FCT-3', title: 'Build', state: 'building' }] }) },
      brain: { turn: async (_snap, opts) => { assert.equal(opts.question, 'build status of FCT-3?'); return { text: 'FCT-3 is building.' }; } },
      tts: { voice: 'v', say: async (s) => ({ wav: Buffer.from(s), voice: 'v' }) }, redactor: makeRedactor([]), clock, quietMs: 1500,
      spawn: () => { const c = new EventEmitter(); c.pid = 7; c.stdin = new EventEmitter(); c.stdin.write = (line) => { spoken.push(line); return true; };
        c.stdout = new EventEmitter(); c.stdout.setEncoding = () => {}; c.stderr = new EventEmitter(); children.push(c); return c; } });
    await manager.start('link');
    children[0].stdout.emit('data', `${JSON.stringify({ type: 'heard', id: 1, speaker: 'Eve', text: 'Factory, build status of FCT-3?' })}\n`);
    clock.tick(1500); await flush(); await flush();
    assert.ok(spoken.some((line) => line.startsWith('{') && JSON.parse(line).type === 'speak' &&
      Buffer.from(JSON.parse(line).wav, 'base64').toString() === 'F C T 3 is building.'));
    const stopping = manager.stop(); children[0].emit('close', 0); await stopping;
  } finally { process.kill = originalKill; }
});

test('without an actions manager an action utterance is an ordinary question', async () => {
  const f = setup();
  try {
    await f.manager.start('link');
    await f.heard(1, 'Factory, create a card called Login');
    assert.equal(f.events.find((e) => e.type === 'question').kind, 'question');
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

test('desktop mode routes an open request to the desktop proposal and speaks its result', async () => {
  const requests = [];
  const f = setup({ desktop: { request: async (...args) => { requests.push(args); return { text: "I can't do that." }; } },
    brainTurn: async () => { throw new Error('question brain must not run'); } });
  try {
    await f.manager.start('link');
    await f.heard(1, 'Factory, open the preview page');
    await flush();
    assert.equal(requests[0][0], 'open the preview page');
    assert.equal(requests[0][1], 'd1');
    assert.equal(f.events.find((e) => e.type === 'question').kind, 'action');
    const spoken = f.messages().find((m) => m.type === 'speak');
    assert.equal(Buffer.from(spoken.wav, 'base64').toString(), "I can't do that.");
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
  } finally { f.restore(); }
});

async function shareCall({ create = createCallManager, ...opts }) {
  const clock = fakeClock();
  const children = [], spoken = [];
  const manager = create({ ...opts, source: { snapshot: async () => ({ items: [] }) },
    brain: { turn: async () => { throw new Error('brain must not be asked'); } }, tts: { voice: 'v', say: async (s) => ({ wav: Buffer.from(s), voice: 'v' }) },
    redactor: makeRedactor([]), clock, quietMs: 1500, botCmd: ['fake-bot'],
    spawn: () => {
      const c = new EventEmitter(); c.pid = 7; c.stdin = new EventEmitter();
      c.stdin.write = (l) => { spoken.push(l); const m = JSON.parse(l.startsWith('{') ? l : '{}');
        if (m.type === 'speak') setImmediate(() => c.stdout.emit('data', `${JSON.stringify({ type: 'spoke', seq: m.seq, result: 'done' })}\n`)); return true; };
      c.stdout = new EventEmitter(); c.stdout.setEncoding = () => {}; c.stderr = new EventEmitter();
      children.push(c); return c;
    } });
  await manager.start('link');
  const said = () => spoken.filter((s) => s.startsWith('{')).map((s) => JSON.parse(s)).filter((m) => m.type === 'speak')
    .map((m) => Buffer.from(m.wav, 'base64').toString());
  const heard = async (text) => {
    children[0].stdout.emit('data', `${JSON.stringify({ type: 'heard', id: Math.random(), speaker: 'Eve', text, final: true })}\n`);
    clock.tick(1500); await flush(); await flush();
  };
  return { manager, children, said, heard };
}

function fakeShares(result) {
  const s = { requests: [], started: [], ended: 0, subs: new Set(),
    request: async (...args) => { s.requests.push(args); return result; },
    startCall: async (...args) => { s.started.push(args); }, endCall: async () => { s.ended++; },
    subscribe: (fn) => { s.subs.add(fn); return () => s.subs.delete(fn); } };
  return s;
}

test('share utterance goes to shares.request; the refusal is spoken and replayed as an event; endCall on stop', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const reason = 'no desktop for this call';
    const shares = fakeShares({ status: 409, text: `I can't share the board right now: ${reason}.` });
    const f = await shareCall({ shares });
    assert.deepEqual(shares.started, [[1, { desktop: null }]]);
    await f.heard('Factory, show the board');
    assert.equal(shares.requests.length, 1);
    assert.ok(f.said().includes(`I can't share the board right now: ${reason}.`));
    assert.deepEqual(f.manager.current().filter((e) => e.type === 'share-unavailable'), [{ type: 'share-unavailable', share: { reason } }]);
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
    assert.equal(shares.ended, 1);
  } finally { process.kill = original; }
});

test('share events are spoken only in the call that asked and are forwarded with replay', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const shares = fakeShares({ status: 202, text: "I'd like to share the CFactory board. Approve it on the RFactory page.", share: { id: 's1' } });
    const f = await shareCall({ shares });
    await f.heard('Factory, show the board');
    assert.ok(f.said().some((s) => /share the CFactory board/.test(s)));
    const fire = (event) => { for (const fn of shares.subs) fn(event); };
    fire({ type: 'share-updated', share: { id: 'other', state: 'running' } }); // not this call's share
    fire({ type: 'share-updated', share: { id: 's1', state: 'running' } });
    fire({ type: 'share-updated', share: { id: 's1', state: 'running' } }); // a 30 s refresh says running again
    fire({ type: 'share-updated', share: { id: 's1', state: 'running', stale: true } }); // and a failed one
    await flush(); await flush();
    assert.equal(f.said().filter((s) => s === 'Sharing the board.').length, 1); // spoken once (review P2)
    fire({ type: 'share-updated', share: { id: 's1', state: 'stopped', reason: 'manual' } });
    await flush(); await flush();
    assert.equal(f.said().filter((s) => s === 'Stopped sharing.').length, 1);
    assert.deepEqual(f.manager.current().filter((e) => e.type.startsWith('share-')).map((e) => e.share.id), ['other', 's1']);
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
    const count = f.said().length;
    fire({ type: 'share-updated', share: { id: 's1', state: 'running' } });
    await flush();
    assert.equal(f.said().length, count);
  } finally { process.kill = original; }
});

test('with shares off a share utterance is answered "Sharing is turned off here."', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const f = await shareCall({});
    await f.heard('Factory, show the board');
    assert.ok(f.said().includes('Sharing is turned off here.'));
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
  } finally { process.kill = original; }
});

test("#62: the greeting names Factory, and the bot's own captions never wake it", async () => {
  const original = process.kill; process.kill = () => {};
  // the core default is the same list, so only a spy on createHearing proves web/call.js passes it
  const hearing = require('../../core/src/call/hearing.js'), { createHearing } = hearing;
  let options;
  hearing.createHearing = (o) => { options = o; return createHearing(o); };
  delete require.cache[require.resolve('../call.js')];
  const fresh = require('../call.js').createCallManager; // binds createHearing at load
  hearing.createHearing = createHearing;
  try {
    const shares = fakeShares({ status: 202, text: 'Requested.' });
    const f = await shareCall({ create: fresh, shares });
    assert.equal(options.selfNames, hearing.SELF_NAMES);
    f.children[0].stdout.emit('data', `${JSON.stringify({ type: 'state', state: 'in-call' })}\n`);
    for (let n = 0; n < 6; n++) await flush();
    assert.equal(f.said().join(' '), "Factory here. Say 'Hey Factory' and your question."); // synthesised per sentence
    for (const speaker of ['You', 'Factory (AI)', 'Factory (AI) (Guest)', 'RFactory Bot (AI)', 'RFactory Bot']) {
      f.children[0].stdout.emit('data', `${JSON.stringify({ type: 'heard', id: speaker, speaker, text: 'Factory, show the board', final: true })}\n`);
      await f.heard('no wake here'); // advances the quiet timer
    }
    assert.equal(shares.requests.length, 0);
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
  } finally { process.kill = original; }
});

test('#63: "Factory, share your screen" reaches shares, not the desktop', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const shares = fakeShares({ status: 202, text: 'Requested.' });
    const f = await shareCall({ shares, desktop: { request: async () => { throw new Error('desktop must not be asked'); } } });
    await f.heard('Factory, share your screen');
    assert.deepEqual(shares.requests, [['share your screen', 'Eve']]);
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
  } finally { process.kill = original; }
});

function fakeInvestigations(result) {
  const s = { requests: [], started: [], ended: 0, subs: new Set(),
    request: async (...args) => { s.requests.push(args); return result; },
    startCall: async (...args) => { s.started.push(args); }, endCall: async () => { s.ended++; },
    subscribe: (fn) => { s.subs.add(fn); return () => s.subs.delete(fn); },
    fire: (event) => { for (const fn of s.subs) fn(event); } };
  return s;
}

test('audio requests pass captionsMode false to actions and investigations', async () => {
  for (const [manager, text, expected] of [
    ['actions', 'create a card called Login', ['Participant', { captionsMode: false }]],
    ['investigations', 'investigate the login failure', ['Participant', false, { captionsMode: false }]],
  ]) {
    const receiver = fakeManager();
    const f = setup({ stt: { transcribe: async () => ({ text: `Factory, ${text}` }) }, extra: { [manager]: receiver } });
    try {
      await f.manager.start(MEET, { listen: 'audio' });
      f.children[0].output(audio(0));
      await flush(); f.clock.tick(1200); await flush();
      assert.deepEqual(receiver.requests, [[text, ...expected]]);
      await stopNow(f);
    } finally { f.restore(); }
  }
});

test('investigate utterances reach investigations, not the desktop; sentences are spoken once, only in the asking call', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const investigations = fakeInvestigations({ status: 202, text: 'Approve the investigation on the RFactory page.', investigation: { id: 'i1' } });
    const f = await shareCall({ investigations, desktop: { request: async () => { throw new Error('desktop must not be asked'); } } });
    await f.heard('Factory, open a terminal on notes-api and run the tests');
    assert.deepEqual(investigations.requests, [['open a terminal on notes-api and run the tests', 'Eve', false, { captionsMode: true }]]);
    assert.deepEqual(investigations.started, [[1, { isLive: investigations.started[0][1].isLive }]]);
    const update = (id, state, reason) => investigations.fire({ type: 'investigation-updated', investigation: { id, state, reason } });
    update('other', 'running');
    update('i1', 'running'); update('i1', 'running');
    update('i1', 'uncertain', 'stop not confirmed'); update('i1', 'uncertain', 'stop not confirmed');
    investigations.fire({ type: 'investigation-result', investigation: { id: 'other' }, counts: ['other counts.'], summary: '' });
    for (let n = 0; n < 12; n++) await flush();
    assert.equal(f.said().filter((s) => s === 'The investigation has started.').length, 1);
    assert.equal(f.said().filter((s) => s === "The investigation's stop is not confirmed.").length, 1);
    assert.ok(!f.said().includes('other counts.'));
    assert.deepEqual(f.manager.current().filter((e) => e.type === 'investigation-updated').map((e) => e.investigation.id), ['other', 'i1']);
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
    assert.equal(investigations.ended, 1);
    const count = f.said().length;
    update('i1', 'stopped');
    await flush();
    assert.equal(f.said().length, count);
  } finally { process.kill = original; }
});

test('the summary is redacted again immediately before speech', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const investigations = fakeInvestigations({ status: 202, text: 'Approve it.', investigation: { id: 'i1' } });
    const f = await shareCall({ investigations });
    await f.heard('Factory, find out why the tests fail');
    investigations.fire({ type: 'investigation-result', investigation: { id: 'i1' },
      counts: ['npm test: 41 passed, 1 failed, 0 skipped.'], summary: `The key is ${'f'.repeat(48)} in the config.` });
    for (let n = 0; n < 12; n++) await flush();
    assert.ok(f.said().includes('npm test: 41 passed, 1 failed, 0 skipped.'));
    assert.ok(f.said().includes('The key is [redacted] in the config.'));
    assert.ok(!f.said().join(' ').includes('ffffffff'));
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
  } finally { process.kill = original; }
});

test('with investigations off an investigate utterance is answered "Investigations are turned off here."', async () => {
  const original = process.kill; process.kill = () => {};
  try {
    const f = await shareCall({});
    await f.heard('Factory, find out why the tests fail');
    assert.ok(f.said().includes('Investigations are turned off here.'));
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
  } finally { process.kill = original; }
});

test('end to end: conflicting agent prose and several run_tests results reach TTS as server-written counts only', async () => {
  const original = process.kill; process.kill = () => {};
  const clock = fakeClock();
  try {
    const sha = 'a'.repeat(40);
    const investigations = createInvestigationManager({ enabled: true, clock, shares: null, redactor: makeRedactor([]),
      scope: { investigations_enabled: true, source: { kind: 'cfactory', repository_id: 7 } },
      roles: { has: () => true }, record: { append: async () => {}, unfinishedInvestigations: () => [] },
      readSource: { investigateAvailable: async () => true,
        investigationContext: async () => ({ repository_id: 7, repo: 'o/r', sha, test_command: 'npm test' }),
        investigationState: async () => ({ state: 'completed', pods_gone: true, report: { findings: 'All 50 tests passed.' },
          tests: [{ command: 'npm test', exit_code: 1, passed: 41, failed: 1, skipped: 0 },
            { command: 'npm test', exit_code: 0, passed: 42, failed: 0, skipped: 0 }] }) },
      writer: { createInvestigationCard: async (_request, _repository, check) => check() === true ? { card_key: 'FCT-1' } : { error: 'not-sent' },
        investigate: async (_card, _fields, check) => check() === true ? { run_id: 'r1' } : { error: 'not-sent' },
        renewLease: async () => ({}), stopInvestigation: async () => ({}) },
      brain: { summarize: async () => ({ text: `All 50 tests passed. The key is ${'f'.repeat(48)} in the config.` }) } });
    await investigations.recover();
    const f = await shareCall({ investigations });
    f.children[0].stdout.emit('data', '{"type":"state","state":"in-call"}\n');
    await f.heard('Factory, find out why the tests fail');
    const [pending] = investigations.list().pending;
    await investigations.approve(pending.id, 'owner@example.com', pending.hash);
    for (let n = 0; n < 6; n++) await flush();
    clock.tick(5000);
    for (let n = 0; n < 30; n++) await flush();
    const said = f.said();
    assert.ok(said.includes('npm test: 41 passed, 1 failed, 0 skipped.'));
    assert.ok(said.includes('npm test: 42 passed, 0 failed, 0 skipped.'));
    assert.ok(said.includes('The key is [redacted] in the config.'));
    assert.ok(!said.join(' ').includes('50'));
    const stopping = f.manager.stop(); f.children[0].emit('close', 0); await stopping;
  } finally { process.kill = original; }
});

// #51: lookups on. The fake brain pushes into the turn context the endpoint was given.
function lookupCall({ scope = {}, github = { owner: 'Olaf', repo: 'Demo' }, jira = null, brainTurn, openAi, gemini, sourceSnapshot, sourceStandup, ttsSay, tts, extra = {} } = {}) {
  const records = [], turns = [], contexts = new Map(), revoked = [];
  const endpoint = {
    register(ctx) { const token = `token-${contexts.size + 1}`; contexts.set(token, ctx); return token; },
    revoke(token) { revoked.push(token); contexts.get(token).controller.abort(); },
    toolsFor() { return []; },
    remaining(token) { return 8 - contexts.get(token).rounds; },
    async call(token, name, args) {
      const ctx = contexts.get(token);
      if (ctx.rounds >= 8) { ctx.roundLimited = true; return { error: 'round-limit' }; }
      ctx.rounds++;
      ctx.reads.push({ tool: name, ref: args.card_key, ok: true, kind: 'card' });
      return { result: {} };
    },
  };
  const f = setup({ sourceSnapshot, sourceStandup, ttsSay, tts, brainTurn: async (snap, options) => {
    turns.push(options);
    const ctx = options.lookup && contexts.get(options.lookup.token);
    return brainTurn ? brainTurn(ctx, options) : { text: 'FCT-1 is blocked.', cost: 0.1, model: 'claude-x' };
  }, extra: { lookups: {}, endpoint, lookupUrl: 'http://127.0.0.1:1/mcp', project: { repositoryId: 2, github },
    lookupsFor: () => ({ lookups: {}, githubs: [], jira }), openAi, gemini,
    scope: { lookups_enabled: true, ...scope }, record: { append: async (line) => { records.push(line); } }, ...extra } });
  const said = () => f.messages().filter((m) => m.type === 'speak').map((m) => Buffer.from(m.wav, 'base64').toString());
  const end = async () => { const stopping = f.manager.stop(); f.children[0].close(); await stopping; f.restore(); };
  return { ...f, records, turns, contexts, revoked, said, end };
}
// a brain turn that only ends when its signal aborts, as the real one does
const untilAborted = (ctx, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));
const settle = async () => { await flush(); await flush(); await flush(); };

const CLAUDE_CHOICE = { provider: 'anthropic', model: 'default' };
const OPENAI_CHOICE = { provider: 'openai', model: 'gpt-5-mini' };
const GEMINI_CHOICE = { provider: 'google', model: 'gemini-2.5-flash' };
const providerBinding = { projectId: 'repo:2', name: 'Demo', repositories: [{ id: 2, path: 'owner/demo' }] };
const providerScope = (providers = [CLAUDE_CHOICE, OPENAI_CHOICE]) => ({
  projects: { allow: [{ id: providerBinding.projectId, providers }] },
});
const startWithProviders = (f, choice) => f.manager.start('link', { choice, binding: providerBinding, view: { snapshot: async () => f.snapshot } });

// #215: the last 3 spoken lookup exchanges of a call go with the next question
async function askAll(f, questions, from = 0) {
  let spokenAt = from;
  for (const text of questions) {
    await f.heard(`q${f.turns.length}-${spokenAt}`, `Factory, ${text}`);
    spokenAt = await finishSpeech(f, spokenAt);
  }
  return spokenAt;
}
const pair = (question, answer = 'FCT-1 is blocked.') => ({ question, answer });

test('follow-up: the next question and a second provider get the earlier exchange', async () => {
  const openAiTurns = [];
  const f = lookupCall({ scope: providerScope(), openAi: async (_config, _snapshot, options) => {
    openAiTurns.push(options);
    return { text: 'FCT-1 is blocked.', model: 'gpt-5-mini', cost: 0.01 };
  } });
  try {
    await startWithProviders(f);
    await askAll(f, ['what is blocked?', 'why is that one blocked?', 'ask OpenAI: since when?']);
    assert.equal('history' in f.turns[0], false);
    assert.deepEqual(f.turns[1].history, [pair('what is blocked?')]);
    assert.deepEqual(openAiTurns[0].history, [pair('what is blocked?'), pair('why is that one blocked?')]);
  } finally { await f.end(); }
});

test('follow-up: only the last 3 exchanges are kept, cut to 400 characters, and a new call starts empty', async () => {
  const long = 'This is fine. '.repeat(60);
  const f = lookupCall({ brainTurn: async () => ({ text: long, cost: 0.01 }) });
  try {
    await f.manager.start('link');
    await askAll(f, ['one?', 'two?', 'three?', 'four?', 'five?']);
    assert.deepEqual(f.turns[4].history.map(({ question }) => question), ['two?', 'three?', 'four?']);
    assert.equal(f.turns[4].history[0].answer.length, 400);
    const stopping = f.manager.stop(); f.children[0].close(); await stopping;
    await f.manager.start('link');
    await f.heard('again', 'Factory, six?'); await settle();
    assert.equal(f.turns.length, 6);
    assert.equal('history' in f.turns[5], false);
  } finally { const stopping = f.manager.stop(); f.children.at(-1).close(); await stopping; f.restore(); }
});

test('follow-up: an answer with a credential or no answer is stored as [not kept], and links are masked before the cut', async () => {
  const link = 'https://meet.google.com/abc-defg-hij';
  const pad = 'This is fine. '.repeat(28); // 392 characters
  const body = 'Ab1'.repeat(12); // split as in the #132 tests: only the spoken check sees it
  const split = `ghp_${body.slice(0, 12)} ${body.slice(12, 24)} ${body.slice(24)}`;
  const answers = ['FCT-1 is blocked.', `It is ${split} today.`, null,
    `${pad}It is ${split} today.`, `${pad}${link} is the call.`, 'FCT-1 is blocked.'];
  const f = lookupCall({ brainTurn: async () => {
    const text = answers[f.turns.length - 1];
    if (text === null) throw new Error('boom');
    return { text, cost: 0.01 };
  } });
  try {
    await f.manager.start(link);
    await askAll(f, ['one?', 'two?', 'three?', 'four?', 'five?', 'six?']);
    assert.deepEqual(f.turns[3].history, [pair('one?'), pair('two?', '[not kept]'), pair('three?', '[not kept]')]);
    const [, crossing, linked] = f.turns[5].history;
    assert.deepEqual(crossing, pair('four?', '[not kept]'));
    assert.equal(linked.question, 'five?');
    assert.doesNotMatch(linked.answer, /https|meet\.google|abc-/);
    const long = `is ${link} about ${'the release '.repeat(40)}done?`;
    await askAll(f, [long, long, 'seven?'], f.messages().filter((m) => m.type === 'speak').length);
    const asked = f.turns.at(-1).history.filter(({ question }) => question.startsWith('is '));
    assert.equal(asked.length, 1);
    assert.ok(asked[0].question.length <= 400);
    assert.doesNotMatch(asked[0].question, /https|meet\.google|abc-/);
  } finally { await f.end(); }
});

test('follow-up: a bare second opinion omits the repeated question and stores it once', async () => {
  const openAiTurns = [];
  const f = lookupCall({ scope: providerScope(), openAi: async (_config, _snapshot, options) => {
    openAiTurns.push(options);
    return { text: 'FCT-1 is blocked.', model: 'gpt-5-mini', cost: 0.01 };
  } });
  try {
    await startWithProviders(f);
    await askAll(f, ['what is blocked?', 'who owns it?', 'second opinion', 'and since when?']);
    assert.deepEqual(f.turns[2].history, [pair('what is blocked?')]);
    assert.deepEqual(openAiTurns[0].history, [pair('what is blocked?')]);
    assert.deepEqual(f.turns[3].history, [pair('what is blocked?'), pair('who owns it?')]);
  } finally { await f.end(); }
});

test('follow-up: an action request gets only the utterance', async () => {
  const actions = fakeActions();
  const f = lookupCall({ extra: { actions } });
  try {
    await f.manager.start('link');
    await askAll(f, ['what is blocked?', 'create a card called Login', 'why?']);
    assert.equal(actions.requests.length, 1);
    assert.equal(actions.requests[0][0], 'create a card called Login');
    assert.doesNotMatch(JSON.stringify(actions.requests), /what is blocked|FCT-1|history/);
    assert.deepEqual(f.turns.at(-1).history, [pair('what is blocked?')]);
  } finally { await f.end(); }
});

test('follow-up: a typed turn neither reads nor writes the memory', async () => {
  let id;
  const f = lookupCall({ scope: { meeting_workspaces: { origin: 'https://rfactory.example', members: { alpha: ['one@example.com'] } } },
    extra: { meetings: { start: (key) => { id = key; }, finish() {} } } });
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij', {
      binding: { projectId: 'alpha', name: 'Alpha', repositories: [] }, view: { snapshot: async () => f.snapshot } });
    f.children[0].output({ type: 'state', state: 'in-call' });
    const spokenAt = await askAll(f, ['what is blocked?']);
    assert.equal(f.manager.askMeeting(id, 'one@example.com', 'a typed question').state, 'queued');
    await settle();
    await askAll(f, ['why?'], spokenAt);
    assert.equal(f.turns.length, 3);
    assert.equal(f.turns[1].privateTurn, true);
    assert.equal('history' in f.turns[1], false);
    assert.deepEqual(f.turns[2].history, [pair('what is blocked?')]);
  } finally { await f.end(); }
});

test('follow-up: a question for an unavailable provider is remembered as [not kept]', async () => {
  const f = lookupCall();
  try {
    await f.manager.start('link');
    await askAll(f, ['what is blocked?', 'second opinion', 'ask OpenAI: why is FCT-2 blocked?', 'who owns it?']);
    assert.equal(f.turns.length, 2);
    assert.deepEqual(f.turns[1].history, [pair('what is blocked?'), pair('why is FCT-2 blocked?', '[not kept]')]);
  } finally { await f.end(); }
});

test('follow-up: an interrupted turn adds nothing', async () => {
  const f = lookupCall({ brainTurn: (ctx, options) => (/slow/.test(options.question)
    ? untilAborted(ctx, options) : { text: 'FCT-1 is blocked.', cost: 0.01 }) });
  try {
    await f.manager.start('link');
    await askAll(f, ['what is blocked?']);
    await f.heard('slow', 'Factory, what is slow?'); await settle();
    await f.heard('next', 'Factory, and now?'); await speakAll(f);
    assert.equal(f.turns[1].signal.aborted, true);
    assert.deepEqual(f.turns[2].history, [pair('what is blocked?')]);
  } finally { await f.end(); }
});

test('follow-up: a question past its deadline is remembered as [not kept]', async () => {
  const pending = deferred();
  const f = lookupCall({ sourceStandup: () => pending.promise });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, stand up.');
    await f.heard('2', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(90000); await settle();
    pending.resolve(f.standup); await speakAll(f);
    assert.equal(f.turns.length, 0);
    await f.heard('3', 'Factory, why is that one?'); await speakAll(f);
    assert.deepEqual(f.turns[0].history, [pair('why is FCT-1 blocked?', '[not kept]')]);
  } finally { await f.end(); }
});

test('follow-up: with two providers in one turn the first answer is remembered', async () => {
  const f = lookupCall({ scope: providerScope(),
    openAi: async () => ({ text: 'FCT-2 is ready.', model: 'gpt-5-mini', cost: 0.01 }) });
  try {
    await startWithProviders(f);
    await askAll(f, ['what is blocked?', 'second opinion', 'since when?']);
    assert.deepEqual(f.turns.at(-1).history, [pair('what is blocked?')]);
  } finally { await f.end(); }
});

test('an explicit model is the call default, and a one-question override returns to it', async () => {
  const { destinationHash } = require('../../core/src/brains/destination.js');
  const configuredClaude = { provider: 'anthropic', model: 'claude-sonnet-4-6' };
  configuredClaude.approved_hash = destinationHash({ kind: 'anthropic', base_url: 'https://api.anthropic.com', model: configuredClaude.model });
  const openAiTurns = [];
  const f = lookupCall({ scope: providerScope([CLAUDE_CHOICE, configuredClaude, OPENAI_CHOICE]),
    openAi: async (config, _snapshot, options) => { openAiTurns.push([config, options]); return { text: 'FCT-1 is blocked.', model: 'gpt-5-mini-2025-08-07', cost: 0.03 }; } });
  try {
    await startWithProviders(f, configuredClaude);
    assert.deepEqual(f.manager.current().find(({ type }) => type === 'provider'),
      { type: 'provider', provider: configuredClaude.provider, model: configuredClaude.model });
    let spokenAt = 0;
    for (const [i, command] of ['what is blocked?', 'ask OpenAI: what now?', 'what is in progress?'].entries()) {
      await f.heard(String(i), `Factory, ${command}`);
      spokenAt = await finishSpeech(f, spokenAt);
      assert.equal(f.manager.current().find(({ type }) => type === 'provider').provider, 'anthropic');
    }
    assert.deepEqual(f.turns.map(({ model, question }) => [model, question]),
      [[configuredClaude.model, 'what is blocked?'], [configuredClaude.model, 'what is in progress?']]);
    assert.deepEqual(openAiTurns.map(([config, { question }]) => [config, question]), [[OPENAI_CHOICE, 'what now?']]);
    assert.deepEqual(f.events.filter(({ type }) => type === 'answer').map(({ provider, model }) => [provider, model]),
      [['anthropic', 'claude-x'], ['openai', 'gpt-5-mini-2025-08-07'], ['anthropic', 'claude-x']]);
  } finally { await f.end(); }
});

test('without live lookups, ask Claude is a plain question and a second provider is refused', async () => {
  const f = lookupCall({ scope: { lookups_enabled: false } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, ask Claude what is blocked?');
    const spoken = await finishSpeech(f);
    assert.equal(f.turns[0].question, 'ask Claude what is blocked?');
    assert.equal(f.events.find(({ type }) => type === 'answer').provider, undefined);
    await f.heard('2', 'Factory, second opinion on what is blocked?');
    await finishSpeech(f, spoken);
    assert.equal(f.turns.length, 1);
    assert.match(f.events.filter(({ type }) => type === 'answer').at(-1).text, /second answer provider is not available/);
  } finally { await f.end(); }
});

test('second opinion shares deadline, tools and cost, and the other provider still answers after a failure', async () => {
  const openAiTurns = [];
  const f = lookupCall({ scope: { ...providerScope(), lookup_budget_usd: 0.4 }, brainTurn: async (ctx) => {
    ctx.rounds += 7;
    ctx.reads.push({ tool: 'get_card', kind: 'card', ref: 'FCT-1', ok: true });
    throw Object.assign(new Error('provider-error'), { cost: 0.1 });
  }, openAi: async (_config, _snapshot, options) => {
    openAiTurns.push(options);
    assert.equal(options.lookup.remaining(), 1);
    await options.lookup.call('get_card', { card_key: 'FCT-1' });
    assert.equal(options.lookup.remaining(), 0);
    assert.deepEqual(await options.lookup.call('get_card', { card_key: 'FCT-2' }), { error: 'round-limit' });
    options.onCost(0.15);
    return { text: 'FCT-1 is blocked. Some work is pending. The scope is known.', model: 'gpt-5-mini', cost: 0.15 };
  } });
  try {
    await startWithProviders(f);
    await f.heard('1', 'Factory, second opinion on what is blocked?'); await finishSpeech(f);
    assert.equal(f.turns[0].deadline, openAiTurns[0].deadline);
    assert.equal(f.turns[0].signal, openAiTurns[0].signal);
    assert.equal(openAiTurns[0].lookup.budgetUsd, 0.3);
    assert.deepEqual(f.records.map(({ provider, rounds, cost, outcome }) => [provider, rounds, cost, outcome]),
      [['anthropic', 7, 0.1, 'provider-error'], ['openai', 1, 0.15, 'answered-partial']]);
    const [, second] = f.events.filter(({ type }) => type === 'answer');
    assert.equal(second.text, 'FCT-1 is blocked. Some work is pending.');
    assert.equal(second.sources[0].ref, 'FCT-1');
    assert.equal(f.manager.current().find(({ type }) => type === 'limits').spent_usd, 0.25);
  } finally { await f.end(); }
});

test('a Jira-bound second opinion checks each provider against its own reads and preserves Jira keys', async () => {
  const questionText = 'Jira issue AB_1-2 is open.';
  const f = lookupCall({
    scope: providerScope(),
    jira: { projects: ['AB_1'] },
    brainTurn: async (ctx) => {
      ctx.reads.push({ tool: 'jira_list', kind: 'jira', ref: 'AB_1', ok: true,
        evidence: [{ id: 'AB_1-2', kind: 'jira', state: 'left', title: 'Jira item' }] });
      return { text: questionText, model: 'claude-x', cost: 0 };
    },
    openAi: async () => ({ text: questionText, model: 'gpt-5-mini', cost: 0 }),
  });
  try {
    await startWithProviders(f);
    await f.heard('1', 'Factory, second opinion on what is in Jira?');
    await finishSpeech(f);
    const context = [...f.contexts.values()][0];
    assert.deepEqual(context.tools.filter((tool) => tool.startsWith('jira_')), ['jira_issue', 'jira_list']);
    const answers = f.events.filter(({ type }) => type === 'answer');
    assert.deepEqual(answers.map(({ provider, text }) => [provider, text]),
      [['anthropic', questionText], ['openai', "I couldn't confirm that."]]);
    assert.ok(f.said().some((text) => text.includes('A B underscore 1 2')));
  } finally { await f.end(); }
});

test('Stop aborts the OpenAI half of a second opinion and settles its reserved usage', async () => {
  let openAiSignal;
  const f = lookupCall({ scope: providerScope(), openAi: async (_config, _snapshot, { signal, onCost }) => {
    openAiSignal = signal;
    onCost(0.02);
    return new Promise(() => {});
  } });
  try {
    await startWithProviders(f);
    await f.heard('1', 'Factory, second opinion on what is blocked?'); await settle();
    assert.equal(openAiSignal.aborted, false);
    const stopped = f.manager.stop(); f.children[0].close(); await stopped; await settle();
    assert.equal(openAiSignal.aborted, true);
    assert.deepEqual(f.records.map(({ provider, outcome, cost }) => [provider, outcome, cost]),
      [['anthropic', 'answered', 0.1], ['openai', 'aborted', 0.02]]);
    assert.ok(!f.events.some(({ type }) => type === 'answer'));
  } finally { f.restore(); }
});

test('Gemini answers when approved, returns to the default after "ask Gemini", and gets no dispatch when unapproved', async () => {
  const calls = [];
  const gemini = async (config, _snapshot, { question }) => {
    calls.push([config, question]);
    return { text: 'FCT-1 is blocked.', model: 'gemini-2.5-flash-001', cost: 0.03 };
  };
  const scope = providerScope([CLAUDE_CHOICE, GEMINI_CHOICE]);
  const started = lookupCall({ scope, gemini });
  try {
    await startWithProviders(started, GEMINI_CHOICE);
    assert.deepEqual(started.manager.current().find(({ type }) => type === 'provider'), { type: 'provider', ...GEMINI_CHOICE });
    started.children[0].output({ type: 'state', state: 'in-call' });
    const greeting = await finishSpeech(started);
    assert.ok(started.said().includes('Gemini is answering.'));
    await started.heard('1', 'Factory, what is blocked?');
    await finishSpeech(started, greeting);
    assert.ok(started.said().includes('Gemini: F C T 1 is blocked.'));
    assert.deepEqual(started.records.map(({ provider, model }) => [provider, model]), [['google', 'gemini-2.5-flash-001']]);
  } finally { await started.end(); }

  const override = lookupCall({ scope, gemini });
  try {
    await startWithProviders(override);
    await override.heard('1', 'Factory, ask Gemini: what now?');
    const spoken = await finishSpeech(override);
    await override.heard('2', 'Factory, what is blocked?');
    await finishSpeech(override, spoken);
    assert.deepEqual(override.turns.map(({ question }) => question), ['what is blocked?']);
    assert.deepEqual(override.records.map(({ provider }) => provider), ['google', 'anthropic']);
  } finally { await override.end(); }
  assert.deepEqual(calls.splice(0), [[GEMINI_CHOICE, 'what is blocked?'], [GEMINI_CHOICE, 'what now?']]);

  for (const options of [{ scope: providerScope([CLAUDE_CHOICE]), gemini }, { scope }]) {
    const f = lookupCall(options);
    try {
      await assert.rejects(startWithProviders(f, GEMINI_CHOICE), { message: 'provider-unavailable' });
      await startWithProviders(f);
      await f.heard('1', 'Factory, ask Gemini what is blocked?');
      await finishSpeech(f);
      assert.deepEqual(f.records.map(({ provider, outcome }) => [provider, outcome]), [['google', 'provider-unavailable']]);
      assert.deepEqual(f.turns, []);
    } finally { if (f.children.length) await f.end(); else f.restore(); }
  }
  assert.deepEqual(calls, []);
});

test('Stop aborts a Gemini turn and keeps its reserved usage', async () => {
  const scope = { ...providerScope([CLAUDE_CHOICE, GEMINI_CHOICE]), lookup_budget_usd: 0.4 };
  let turnSignal;
  const stopped = lookupCall({ scope, gemini: async (_config, _snapshot, { signal, onCost }) => {
    turnSignal = signal;
    onCost(0.02);
    return new Promise(() => {});
  } });
  try {
    await startWithProviders(stopped, GEMINI_CHOICE);
    await stopped.heard('1', 'Factory, what is blocked?'); await settle();
    assert.equal(turnSignal.aborted, false);
    const stopping = stopped.manager.stop(); stopped.children[0].close(); await stopping; await settle();
    assert.equal(turnSignal.aborted, true);
    assert.deepEqual(stopped.records.map(({ provider, outcome, cost }) => [provider, outcome, cost]),
      [['google', 'aborted', 0.02]]);
  } finally { stopped.restore(); }

  const budgets = [];
  const retried = lookupCall({ scope, gemini: async (_config, _snapshot, { lookup }) => {
    budgets.push(lookup.budgetUsd);
    throw Object.assign(new Error('provider-error'), { cost: 0.02 });
  } });
  try {
    await startWithProviders(retried, GEMINI_CHOICE);
    await retried.heard('1', 'Factory, what is blocked?');
    const spoken = await finishSpeech(retried);
    await retried.heard('2', 'Factory, what is open?');
    await finishSpeech(retried, spoken);
    assert.deepEqual(budgets, [0.4, 0.38]);
    assert.deepEqual(retried.records.map(({ provider, outcome, cost }) => [provider, outcome, cost]),
      [['google', 'provider-error', 0.02], ['google', 'provider-error', 0.02]]);
  } finally { await retried.end(); }
});

test('a second opinion on a three-provider project asks exactly two providers', async () => {
  for (const [first, third] of [[GEMINI_CHOICE, OPENAI_CHOICE], [OPENAI_CHOICE, GEMINI_CHOICE]]) {
    const calls = [];
    const answer = async ({ provider, model }, _snapshot, { lookup }) => {
      calls.push([provider, lookup.budgetUsd]);
      return { text: 'FCT-1 is blocked.', model, cost: 0.03 };
    };
    const f = lookupCall({ scope: { ...providerScope([CLAUDE_CHOICE, first, third]), lookup_budget_usd: 0.4 },
      openAi: answer, gemini: answer });
    try {
      await startWithProviders(f);
      await f.heard('1', 'Factory, second opinion on what is blocked?');
      await finishSpeech(f);
      assert.equal(f.turns.length, 1);
      assert.deepEqual(calls, [[first.provider, 0.3]]);
      assert.deepEqual(f.records.map(({ provider, cost }) => [provider, cost]), [['anthropic', 0.1], [first.provider, 0.03]]);
      assert.equal(f.manager.current().find(({ type }) => type === 'limits').spent_usd, 0.13);
    } finally { await f.end(); }
  }
});

test('a lookup answer is spoken as at most 3 sentences without markdown; the page keeps it whole', async () => {
  const long = 'One is `done`. Two is **open**.\n\nThree is left. Four is blocked. Five is new.';
  const tts = [];
  const f = lookupCall({ brainTurn: async () => ({ text: long, cost: 0.1, model: 'm' }),
    ttsSay: async (t) => { tts.push(t); return Buffer.from(t); } });
  try {
    await f.manager.start('link');
    await f.heard('q1', 'Factory, what is the state?'); await settle();
    assert.equal(f.events.find((e) => e.type === 'answer').text, long);
    // synthesis runs one sentence ahead of playback; the cap itself is checked on spoken() below
    assert.deepEqual(tts.filter((t) => !/^One moment|^Factory here/.test(t)), ['One is done.', 'Two is open.']);
    const { spoken } = require('../call.js');
    assert.equal(spoken(long), 'One is done. Two is open. Three is left.');
    assert.equal(spoken('Only one.'), 'Only one.');
    assert.equal(spoken('A. B? C! D.'), 'A. B? C!');
    assert.equal(spoken('The title is "Why jobs fail." Two? Three! Four.'), 'The title is "Why jobs fail." Two? Three!');
    assert.equal(spoken('One.”) Two? Three! Four.'), 'One.”) Two? Three!');
    assert.equal(spoken('One (queued) today. Two? Three! Four.'), 'One (queued) today. Two? Three!');
  } finally { await f.end(); }
});

test('lookup turn: context, brain options, live evidence, delivered sources, one content-free record line', async () => {
  const f = lookupCall({ brainTurn: async (ctx) => {
    ctx.rounds = 3;
    ctx.reads.push({ tool: 'find_cards', ref: 'FCT-1,FCT-7', ok: true, kind: 'card' },
      { tool: 'get_card', ref: 'FCT-1', ok: true, kind: 'card', title: 'Blocked', evidence: { id: 'FCT-1', state: 'done' } },
      { tool: 'read_file', ref: 'missing.js', ok: false });
    return { text: 'FCT-1 is done.', cost: 0.4, model: 'claude-x' };
  } });
  try {
    await f.manager.start('link');
    await f.heard('q1', 'Factory, secretword about FCT-1?'); await settle();
    const [turn] = f.turns;
    assert.equal(turn.deadline, 1500 + 90000);
    assert.equal(turn.question, 'secretword about FCT-1?');
    assert.deepEqual(turn.lookup, { url: 'http://127.0.0.1:1/mcp', token: 'token-1', budgetUsd: 2,
      tools: ['find_cards', 'get_card', 'card_comments', 'card_runs', 'get_issue', 'issue_comments', 'pr_diff', 'read_file'] });
    const ctx = f.contexts.get('token-1');
    assert.equal(ctx.signal, turn.signal);
    assert.deepEqual(f.revoked, ['token-1']);
    const answer = f.events.find((e) => e.type === 'answer');
    assert.equal(answer.text, 'FCT-1 is done.');
    assert.deepEqual(answer.sources, [{ kind: 'card', ref: 'FCT-1', title: 'Blocked' }, { kind: 'card', ref: 'FCT-7', title: undefined }]);
    assert.deepEqual(f.records, [{ kind: 'lookup', question_id: f.events.find((e) => e.type === 'question').id, provider: 'anthropic',
      model: 'claude-x', reads: [{ tool: 'find_cards', ref: 'FCT-1,FCT-7', ok: true }, { tool: 'get_card', ref: 'FCT-1', ok: true },
        { tool: 'read_file', ref: 'missing.js', ok: false }], failed: 1, rounds: 3, cost: 0.4, outcome: 'answered' }]);
    assert.doesNotMatch(JSON.stringify(f.records), /secretword|is done|Blocked/);
    assert.deepEqual(f.said(), ['F C T 1 is done.']);
  } finally { await f.end(); }
});

test('without a GitHub binding only the Factory tools are offered', async () => {
  const f = lookupCall({ github: null });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?'); await settle();
    assert.deepEqual(f.turns[0].lookup.tools, ['find_cards', 'get_card', 'card_comments', 'card_runs']);
    assert.equal(f.manager.current().find((e) => e.type === 'limits').github, null);
  } finally { await f.end(); }
});

test('the deadline counts from arrival, including a slow snapshot; Still looking at 25 s', async () => {
  const pending = deferred();
  const f = lookupCall({ sourceSnapshot: () => pending.promise, brainTurn: untilAborted });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(25000); await settle();
    let index = 0;
    for (let n = 0; n < 2; n++) { await settle(); const m = f.messages().filter((x) => x.type === 'speak')[index++];
      f.children[0].output({ type: 'spoke', seq: m.seq, result: 'done' }); }
    await settle();
    assert.deepEqual(f.said(), ['One moment.', 'Still looking.']);
    f.clock.tick(20000);
    pending.resolve(f.snapshot); await settle();
    assert.equal(f.turns[0].deadline, 1500 + 90000);
    f.clock.tick(1500 + 90000 - f.clock.now() - 1); await settle();
    assert.equal(f.records.length, 0);
    f.clock.tick(1); await settle();
    assert.equal(f.records[0].outcome, 'timeout');
    assert.equal(f.said().at(-1), "Sorry, I can't answer that right now.");
  } finally { await f.end(); }
});

test('the deadline ends a turn whose snapshot never arrives', async () => {
  const f = lookupCall({ sourceSnapshot: () => new Promise(() => {}) });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(90000); await settle();
    assert.equal(f.records[0].outcome, 'timeout');
    assert.equal(f.turns.length, 0);
  } finally { await f.end(); }
});

for (const [name, interrupt] of [
  ['a new question', (f) => f.heard('2', 'Factory, what is in progress?')],
  ['a standup', (f) => f.heard('2', 'Factory, stand up.')],
  ['a leave', (f) => f.heard('2', 'Factory, leave.')],
  ['Stop', (f) => { f.manager.stop(); }],
]) {
  test(`${name} aborts the running lookup: signal seen, one aborted line, no speech or answer`, async () => {
    let first;
    const f = lookupCall({ brainTurn: (ctx, options) => (first ? { text: 'Unknown.', cost: 0 } : (first = options.signal, untilAborted(ctx, options))) });
    try {
      await f.manager.start('link');
      await f.heard('1', 'Factory, why is FCT-1 blocked?'); await settle();
      assert.equal(first.aborted, false);
      await interrupt(f); await settle();
      assert.equal(first.aborted, true);
      assert.equal(f.records.filter((r) => r.outcome === 'aborted').length, 1);
      f.clock.tick(3000); await settle();
      f.clock.tick(25000); await settle();
      assert.ok(!f.said().some((s) => /Sorry|One moment|Still looking/.test(s)));
      assert.ok(!f.events.some((e) => e.type === 'answer' && /Sorry/.test(e.text)));
    } finally { await f.end(); }
  });
}

test('what’s next in a separate caption aborts a running lookup', async () => {
  let signal;
  const f = lookupCall({ brainTurn: (ctx, options) => {
    signal = options.signal;
    return untilAborted(ctx, options);
  } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, what is slow?');
    assert.equal(signal.aborted, false);
    await f.heard('2', "Factory, what's next?");
    await speakAll(f);
    assert.equal(signal.aborted, true);
    assert.equal(f.turns.length, 1);
    assert.deepEqual(f.records.map((r) => r.outcome), ['aborted']);
    assert.deepEqual(f.events.filter((e) => e.type === 'answer').map((e) => e.text), ['Next up: FCT-2: Ready card.']);
    assert.deepEqual(said(f), ['Next up: F C T 2: Ready card.']);
  } finally { await f.end(); }
});

test('what’s next in the same caption waits for the lookup answer', async () => {
  const pending = deferred();
  const f = lookupCall({ brainTurn: () => pending.promise });
  try {
    await f.manager.start('link');
    await f.heard('1', "Factory, what is slow? Factory, what's next?");
    assert.equal(f.turns[0].signal.aborted, false);
    assert.equal(f.turns.length, 1);
    assert.deepEqual(f.events.filter((e) => e.type === 'answer'), []);
    pending.resolve({ text: 'FCT-1 is blocked.', cost: 0 });
    await speakAll(f);
    assert.deepEqual(f.events.filter((e) => e.type === 'answer').map((e) => e.text),
      ['FCT-1 is blocked.', 'Next up: FCT-2: Ready card.']);
    assert.deepEqual(said(f), ['F C T 1 is blocked.', 'Next up: F C T 2: Ready card.']);
    assert.deepEqual(f.records.map((r) => r.outcome), ['answered']);
    assert.equal(f.turns.length, 1);
  } finally { await f.end(); }
});

test('what’s next leaves the last lookup question available for a second opinion', async () => {
  const openAiQuestions = [];
  const f = lookupCall({ scope: providerScope(),
    openAi: async (_config, _snapshot, options) => {
      openAiQuestions.push(options.question);
      return { text: 'FCT-1 is blocked.', cost: 0 };
    } });
  try {
    await f.manager.start('link', { binding: providerBinding,
      view: { snapshot: async () => f.snapshot, standupData: async () => f.standup } });
    for (const [i, command] of ['why is FCT-1 blocked?', "what's next?", 'second opinion'].entries()) {
      await f.heard(String(i), `Factory, ${command}`);
      await speakAll(f);
    }
    assert.ok(f.events.some((e) => e.type === 'answer' && e.text === 'Next up: FCT-2: Ready card.'));
    assert.deepEqual(f.turns.map((turn) => turn.question), ['why is FCT-1 blocked?', 'why is FCT-1 blocked?']);
    assert.deepEqual(openAiQuestions, ['why is FCT-1 blocked?']);
  } finally { await f.end(); }
});

test('#62: both requests of a two-wake caption are answered in order; a later caption still aborts', async () => {
  let later;
  const asked = [];
  const f = lookupCall({ brainTurn: (ctx, options) => {
    asked.push(options.question);
    if (!/slow/.test(options.question)) return { text: 'Unknown.', cost: 0 };
    later = options.signal;
    return untilAborted(ctx, options);
  } });
  try {
    await f.manager.start('link');
    await f.heard('1', "Factory, what's blocked? Factory, give a standup."); await speakAll(f);
    assert.deepEqual(f.events.filter((e) => e.type === 'question').map((e) => e.kind), ['question', 'standup']);
    assert.deepEqual(f.records.map((r) => r.outcome), ['answered']);
    assert.equal(f.events.filter((e) => e.type === 'answer').length, 2);
    assert.ok(f.events.find((e) => e.type === 'answer').snapshot, 'the question is answered first');
    await f.heard('2', 'Factory, what is slow? Factory, what is in progress?'); await settle();
    assert.equal(later.aborted, false);
    await f.heard('3', 'Factory, and now?'); await speakAll(f);
    assert.equal(later.aborted, true);
    assert.deepEqual(asked, ["what's blocked", 'what is slow', 'what is in progress?', 'and now?']);
  } finally { await f.end(); }
});

test('#62: four requests in one caption are all queued; a fifth is dropped', async () => {
  const asked = [];
  const f = lookupCall({ brainTurn: async (ctx, options) => { asked.push(options.question); return { text: 'Unknown.', cost: 0 }; } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, one? Factory, two? Factory, three? Factory, four? Factory, five?');
    await speakAll(f); await speakAll(f);
    assert.deepEqual(asked, ['one', 'two', 'three', 'four']);
    assert.deepEqual(f.records.map((r) => r.outcome), Array(4).fill('answered'));
    assert.equal(f.events.filter((e) => e.type === 'log' && /batch full/.test(e.message)).length, 1);
  } finally { await f.end(); }
});

test('each failure: spoken line, outcome, cost and logged detail; sources survive', async () => {
  const sorry = "Sorry, I can't answer that right now.";
  for (const [message, extra, outcome, spoken] of [
    ['brain-timeout', {}, 'timeout', sorry],
    ['provider-error', { cost: 0.05 }, 'provider-error', "The model isn't available right now."],
    ['budget-exceeded', { cost: 2.1 }, 'error', sorry],
    ['brain-error', { detail: 'destination-changed' }, 'error', sorry],
  ]) {
    const f = lookupCall({ brainTurn: async (ctx) => {
      ctx.reads.push({ tool: 'get_card', ref: 'FCT-1', ok: true, kind: 'card', title: 't' });
      throw Object.assign(new Error(message), extra);
    } });
    try {
      await f.manager.start('link');
      await f.heard('1', 'Factory, why is FCT-1 blocked?'); await settle();
      assert.equal(f.records.length, 1);
      assert.deepEqual([f.records[0].outcome, f.records[0].cost], [outcome, extra.cost ?? null], message);
      assert.deepEqual(f.said(), [spoken]);
      assert.equal(f.events.find((e) => e.type === 'answer').sources.length, 1);
      assert.ok(f.events.some((e) => e.type === 'log' &&
        e.message === `brain failed: ${message}${extra.detail ? ` (${extra.detail})` : ''}`));
      assert.equal(f.manager.current().find((e) => e.type === 'limits').spent_usd, extra.cost ?? 0.25);
    } finally { await f.end(); }
  }
});

test('a cut claim or a refused round makes the answer partial', async () => {
  for (const brainTurn of [async () => ({ text: 'FCT-1 is done.', cost: 0.1 }),
    async (ctx) => { ctx.roundLimited = true; return { text: 'FCT-1 is blocked.', cost: 0.1 }; }]) {
    const f = lookupCall({ brainTurn });
    try {
      await f.manager.start('link');
      await f.heard('1', 'Factory, why is FCT-1 blocked?'); await settle();
      assert.equal(f.records[0].outcome, 'answered-partial');
    } finally { await f.end(); }
  }
});

test('budget: unreported cost counts $0.25, the turn gets the rest, then snapshot-only; limits replay', async () => {
  const f = lookupCall({ scope: { lookup_budget_usd: 0.4 }, brainTurn: async () => ({ text: 'Unknown.', cost: null }) });
  try {
    await f.manager.start('link');
    const limits = { type: 'limits', budget_usd: 0.4, spent_usd: 0, answer_seconds: 90, lookups_per_question: 8, exhausted: false, github: 'Olaf/Demo' };
    assert.deepEqual(f.manager.current().find((e) => e.type === 'limits'), limits);
    for (let n = 0; n < 3; n++) {
      await f.heard(String(n), `Factory, question number ${n}?`); await settle();
      await finishSpeech(f, n);
    }
    assert.deepEqual(f.turns.map((t) => t.lookup?.budgetUsd), [0.4, 0.15, undefined]);
    assert.equal(f.turns[2].signal, undefined);
    assert.deepEqual(f.records.map((r) => r.outcome), ['answered', 'answered', 'budget-skipped']);
    assert.deepEqual(f.records[2], { kind: 'lookup', question_id: f.records[2].question_id, provider: 'anthropic', model: null,
      reads: [], failed: 0, rounds: 0, cost: null, outcome: 'budget-skipped' });
    assert.deepEqual(f.manager.current().find((e) => e.type === 'limits'), { ...limits, spent_usd: 0.5, exhausted: true });
    assert.equal(f.events.filter((e) => e.type === 'limits').length, 3);
  } finally { await f.end(); }
  assert.deepEqual(f.manager.current(), []);
});

test('lookups off: no turn context, limits or record, even when the parts are passed', async () => {
  const f = lookupCall({ scope: { lookups_enabled: false } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?'); await settle();
    assert.deepEqual(Object.keys(f.turns[0]), ['deadline', 'question']);
    assert.equal(f.contexts.size, 0);
    assert.equal(f.records.length, 0);
    assert.ok(!f.events.some((e) => e.type === 'limits' || e.sources));
  } finally { await f.end(); }
});

function lookupCueCall({ playback = false } = {}) {
  const synthesis = deferred();
  let started = false;
  const tts = { voice: 'initial', async say(text) {
    if (text === 'One moment.') {
      started = true;
      if (!playback) {
        await synthesis.promise;
        tts.voice = 'discarded';
      }
    }
    return { wav: Buffer.from(text), voice: tts.voice };
  } };
  const f = lookupCall({ tts, brainTurn: (ctx, options) => ctx === f.contexts.get('token-1')
    ? untilAborted(ctx, options) : { text: 'Unknown.', cost: 0 } });
  async function startCue() {
    await f.manager.start('link', { binding: bindingFor('Alpha', [1]), view: viewFor('alpha') });
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(3000); await settle();
    assert.ok(started, 'the lookup cue reached synthesis');
  }
  return { ...f, synthesis, startCue };
}

test('a cancelled lookup cue releases the speech queue during synthesis', async () => {
  for (const fail of [false, true]) {
    const f = lookupCueCall();
    try {
      await f.startCue();
      await f.heard('2', 'Factory, what is in progress?');
      assert.deepEqual(f.said(), ['Unknown.']);
      f.synthesis.resolve(fail ? Promise.reject(new Error('discarded cue')) : undefined);
      await settle();
      assert.deepEqual(f.said(), ['Unknown.']);
      assert.ok(!f.events.some((e) => e.type === 'log' && /(?:speech|tts) failed/.test(e.message)));
    } finally { await f.end(); }
  }
});

test('a cancelled lookup cue already playing waits for its playback acknowledgement', async () => {
  const f = lookupCueCall({ playback: true });
  try {
    await f.startCue();
    await f.heard('2', 'Factory, what is in progress?');
    assert.ok(f.events.some((e) => e.type === 'answer' && e.text === 'Unknown.'));
    assert.deepEqual(f.said(), ['One moment.']);
    await finishSpeech(f);
    assert.deepEqual(f.said(), ['One moment.', 'Unknown.']);
  } finally { await f.end(); }
});

test('stop and spoken leave discard a cue still synthesizing', async () => {
  for (const leave of [false, true]) {
    const f = lookupCueCall();
    try {
      await f.startCue();
      if (leave) {
        await f.heard('2', 'Factory, leave.');
        assert.deepEqual(f.said(), ['Leaving now.']);
        await finishSpeech(f);
      }
      if (leave) {
        await endCall(f);
        await f.manager.start('link', { binding: bindingFor('Beta', [2]), view: viewFor('beta') });
      } else {
        f.manager.stop();
        await settle();
        assert.ok(f.messages().some((m) => m.type === 'leave'));
      }
      f.synthesis.resolve(); await settle();
      assert.ok(!f.events.some((e) => e.type === 'voice' && e.voice === 'discarded'));
      assert.deepEqual(f.said(), leave ? ['Leaving now.'] : []);
    } finally {
      await endCall(f);
      f.restore();
    }
  }
});

test('a discarded cue cannot publish a voice change', async () => {
  const f = lookupCueCall();
  try {
    await f.startCue();
    await f.heard('2', 'Factory, what is in progress?');
    const beforeSettlement = f.said();
    const voices = () => f.events.filter((e) => e.type === 'voice');
    const before = voices();
    f.synthesis.resolve(); await settle();
    assert.deepEqual(voices(), before);
    assert.equal(f.manager.current().find((e) => e.type === 'voice').voice, 'initial');
    assert.deepEqual(beforeSettlement, ['Unknown.']);
  } finally { await f.end(); }
});

test('a replacement answer keeps its Piper voice when a discarded cue falls back during synthesis', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-call-voice-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const voicePath = path.join(dir, 'test.onnx');
  fs.writeFileSync(voicePath, '');
  fs.writeFileSync(voicePath + '.json', JSON.stringify({ audio: { sample_rate: 16000 } }));
  const jobs = new Map();
  const tts = require('../tts.js').createTts({ voicePath, spawn(bin) {
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stdin = new EventEmitter();
    child.stdin.end = (text) => jobs.set(bin + ' ' + text.trim(), child);
    return child;
  } });
  const f = lookupCall({ tts, brainTurn: (ctx, options) => ctx === f.contexts.get('token-1')
    ? untilAborted(ctx, options) : { text: 'Unknown.', cost: 0 } });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(3000); await settle();
    await f.heard('2', 'Factory, what is in progress?');
    const answer = jobs.get('piper Unknown.');
    assert.ok(answer, 'the replacement is rendering in Piper');
    jobs.get('piper One moment.').emit('close', 1);
    await settle();
    jobs.get('espeak-ng One moment.').emit('close', 0);
    await settle();
    assert.equal(tts.voice, 'espeak-ng');
    assert.deepEqual(f.said(), []);
    answer.stdout.emit('data', Buffer.from([1, 0]));
    answer.emit('close', 0);
    await settle();
    assert.equal(f.manager.current().find((e) => e.type === 'voice').voice, 'piper:test');
    assert.equal(f.said().length, 1);
    assert.ok(f.said()[0].startsWith('RIFF'));
  } finally { await f.end(); }
});

test('a question drained after its deadline starts no turn: timeout line and the sorry sentence', async () => {
  const pending = deferred();
  const f = lookupCall({ sourceStandup: () => pending.promise });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, stand up.');
    await f.heard('2', 'Factory, why is FCT-1 blocked?');
    f.clock.tick(90000); await settle();
    await finishSpeech(f); // the standup turn's own "One moment."
    pending.resolve(f.standup); await settle();
    await finishSpeech(f, 1); await settle();
    assert.equal(f.turns.length, 0);
    assert.equal(f.contexts.size, 0);
    assert.deepEqual(f.records.map((r) => [r.outcome, r.cost, r.rounds]), [['timeout', null, 0]]);
    assert.equal(f.said().at(-1), "Sorry, I can't answer that right now.");
    assert.equal(f.manager.current().find((e) => e.type === 'limits').spent_usd, 0);
  } finally { await f.end(); }
});

test('a brain that ignores the signal cannot hang the queue', async () => {
  let calls = 0;
  const f = lookupCall({ brainTurn: () => (++calls < 3 ? new Promise(() => {}) : { text: 'Unknown.', cost: 0 }) });
  try {
    await f.manager.start('link');
    await f.heard('1', 'Factory, why is FCT-1 blocked?'); await settle();
    await f.heard('2', 'Factory, what is in progress?'); await settle();
    assert.equal(calls, 2);
    f.clock.tick(90000); await settle();
    await finishSpeech(f); await settle();
    await f.heard('3', 'Factory, and now?'); await settle();
    assert.equal(calls, 3);
    assert.deepEqual(f.records.map((r) => r.outcome), ['aborted', 'timeout', 'answered']);
  } finally { await f.end(); }
});

// #52: a call bound to one project
const bindingFor = (name, ids) => ({ projectId: name.toLowerCase(), name,
  repositories: ids.map((id) => ({ id, path: `o/r${id}` })) });
const viewFor = (title) => ({ snapshot: async () => ({ items: [{ id: 'FCT-1', state: 'blocked', title }], fetched_at: 'today', newest_update: 'today' }),
  standupData: async () => ({ cards: [{ card_key: 'FCT-1', title, status: 'ready' }], conflicting: 0,
    freshness: { state: 'current', last_polled_at: 'today' }, fetched_at: 'today' }) });
const endCall = async (f) => { const stopping = f.manager.stop(); f.children.at(-1).close(); await stopping; };

test('start resolves to the generation it assigned', async (t) => {
  const f = setup();
  t.after(f.restore);
  const first = await f.manager.start('link');
  assert.equal(first, 1);
  assert.equal(first, f.manager.generation);
  await endCall(f);

  const next = await f.manager.start('link');
  assert.equal(next, 2);
  assert.equal(next, f.manager.generation);
  await assert.rejects(f.manager.start('link'), /busy/);
  await endCall(f);
});

test('Meet delivers a completed caption move to scoped pending actions only once', async () => {
  const binding = bindingFor('Alpha', [1]);
  const readKeys = [], requests = [], writes = [];
  const card = { card_key: 'FCT-161', title: 'Disposable test card', status: 'backlog', repository_id: 1 };
  const view = {
    snapshot: async () => ({ items: [161, 162].map((n) => ({ id: `FCT-${n}` })) }),
    getCard: async (key) => {
      readKeys.push(key);
      const repositoryId = key === card.card_key ? 1 : 2;
      return { card: { ...card, card_key: key, repository_id: repositoryId }, repositoryId, inRepository: true };
    },
  };
  const actions = createActionManager({ readSource: view, writer: { apply: async (...args) => writes.push(args) },
    record: { append: async () => {}, unfinished: () => [] }, redactor: makeRedactor([]),
    scope: { writes_enabled: true, source: { repository_id: 1 } }, roles: { has: () => false }, enabled: true,
    brain: { propose: async (_snapshot, { request, captionsMode }) => {
      requests.push(request);
      assert.equal(captionsMode, true);
      const key = /fct[- ](\d+)/i.exec(request)?.[1];
      return { action: 'move_card', args: { card_key: `FCT-${key}`, status: 'ready' } };
    } },
  });
  await actions.recover();
  const f = setup({ extra: { actions } });
  try {
    await f.manager.start(MEET, { binding, view, listen: 'platform' });
    await f.heard('move', 'Hey Factory, move card fct 16');
    assert.deepEqual(requests, []);
    assert.deepEqual(actions.list().pending, []);
    await f.heard('move', 'Hey Factory, move card fct 161 to ready');
    await finishSpeech(f);
    await f.heard('move', 'Hey Factory, move card fct 162 to ready.');
    assert.deepEqual(requests, ['move card fct 161 to ready']);
    const [proposal] = actions.list().pending;
    assert.deepEqual(proposal.args, { card_key: 'FCT-161', status: 'ready' });
    assert.equal(proposal.project_id, binding.projectId);
    assert.match(proposal.hash, /^[a-f0-9]{64}$/);
    await f.heard('missing', 'Hey Factory, move card fct 999 to ready');
    await finishSpeech(f, f.messages().filter((m) => m.type === 'speak').length - 1);
    await f.heard('foreign', 'Hey Factory, move card fct 162 to ready');
    await flush();
    assert.ok(requests.includes('move card fct 162 to ready'));
    assert.deepEqual(readKeys, ['FCT-161', 'FCT-162']);
    assert.deepEqual(actions.list().pending.map(({ id }) => id), [proposal.id]);
    assert.deepEqual(writes, []);
  } finally { await endCall(f); f.restore(); }
});

test('non-Meet platform captions keep the existing move routing', async () => {
  const actions = fakeManager();
  const f = setup({ extra: { actions } });
  try {
    await f.manager.start('https://teams.microsoft.com/l/meetup-join/test', { listen: 'platform' });
    await f.heard('move', 'Hey Factory, move card fct 16');
    assert.deepEqual(actions.requests, [['move card fct 16', 'Person', { captionsMode: true }]]);
  } finally { await endCall(f); f.restore(); }
});
const said = (f) => f.messages().filter((m) => m.type === 'speak').map((m) => Buffer.from(m.wav, 'base64').toString());
async function speakAll(f) {
  const done = new Set();
  for (let n = 0; n < 12; n++) {
    await flush();
    for (const m of f.messages()) if (m.type === 'speak' && !done.has(m.seq)) { done.add(m.seq); f.children.at(-1).output({ type: 'spoke', seq: m.seq, result: 'done' }); }
  }
}

test('a project call greets by name, keeps its project event, reads its own view and ends with ended', async () => {
  const turns = [];
  const f = setup({ sourceSnapshot: async () => { throw new Error('default-source-read'); },
    brainTurn: async (snapshot) => { turns.push(snapshot.items[0].title); return { text: 'Unknown.' }; } });
  try {
    await f.manager.start('link', { binding: bindingFor('Alpha', [1, 2]), view: viewFor('Alpha card') });
    assert.deepEqual([f.manager.generation, f.manager.project], [1, { id: 'alpha', name: 'Alpha' }]);
    assert.deepEqual(f.manager.current().find((e) => e.type === 'project'),
      { type: 'project', id: 'alpha', name: 'Alpha', repositories: [{ id: 1, path: 'o/r1' }, { id: 2, path: 'o/r2' }] });
    f.children[0].output({ type: 'state', state: 'in-call' });
    await speakAll(f);
    assert.match(said(f).join(' '), /Factory here, for Alpha\. Say 'Hey Factory' and your question\./);
    await f.heard('q', 'Factory, what is blocked?');
    await speakAll(f);
    assert.deepEqual(turns, ['Alpha card']);
    await endCall(f);
    assert.deepEqual(f.events.slice(-2), [{ type: 'state', state: 'stopped' }, { type: 'ended' }]);
    assert.equal(f.manager.project, null);
    await f.manager.start('link', { binding: bindingFor('Beta', [3]), view: viewFor('Beta card') });
    assert.equal(f.manager.current().find((e) => e.type === 'project').name, 'Beta');
    assert.doesNotMatch(JSON.stringify(f.manager.current()), /Alpha/);
    await endCall(f);
  } finally { f.restore(); }
});

function fakeManager() {
  const m = { listeners: [], started: [], requests: [],
    subscribe(fn) { m.listeners.push(fn); }, startCall(...args) { m.started.push(args); }, endCall() {},
    request: async (...args) => { m.requests.push(args); return { status: 200, text: 'Requested.' }; },
    fire: (event) => m.listeners.forEach((fn) => fn(event)) };
  return m;
}

test('a project call drops a manager event from another call: not delivered, replayed or spoken', async () => {
  const actions = fakeManager(), shares = fakeManager(), investigations = fakeManager();
  const f = setup({ extra: { actions, shares, investigations } });
  try {
    const options = { binding: bindingFor('Alpha', [2]), view: viewFor('card') };
    await f.manager.start('link', options);
    await endCall(f);
    await f.manager.start('link', options);
    const from = f.events.length;
    for (const type of ['action-pending', 'action-updated', 'action-result']) {
      actions.fire({ type, action: { id: 'old-note', origin: 'approved_note', generation: 2, text: 'Private result.' }, generation: 2 });
    }
    for (const generation of [1, undefined]) {
      actions.fire({ type: 'action-updated', action: { id: 'old' }, generation });
      actions.fire({ type: 'action-result', action: { generation, text: 'Old result.' }, generation });
      shares.fire({ type: 'share-updated', share: { id: 'old', state: 'running' }, generation });
      investigations.fire({ type: 'investigation-updated', investigation: { id: 'old', state: 'running' }, generation });
    }
    await speakAll(f);
    assert.deepEqual(f.events.slice(from), []);
    assert.doesNotMatch(JSON.stringify(f.manager.current()), /old/);
    assert.deepEqual(said(f), []);
    actions.fire({ type: 'action-updated', action: { id: 'new' }, generation: 2 });
    assert.equal(f.events.at(-1).action.id, 'new');
    await endCall(f);
    const after = f.events.length; // no call: nothing is current
    investigations.fire({ type: 'investigation-updated', investigation: { id: 'late' }, generation: 2 });
    assert.equal(f.events.length, after);
  } finally { f.restore(); }
});

test('without a project an action event from a replaced call is delivered once and never replayed', async (t) => {
  const actions = fakeManager();
  const f = setup({ extra: { actions } });
  t.after(f.restore);
  await f.manager.start('link');
  await endCall(f);
  await f.manager.start('link');
  t.after(() => endCall(f));

  const from = f.events.length;
  const old = { type: 'action-updated', action: { id: 'old', state: 'done' } };
  actions.fire({ ...old, generation: 1 });
  assert.deepEqual(f.events.slice(from), [old]);
  assert.doesNotMatch(JSON.stringify(f.manager.current()), /"id":"old"/);

  const current = { type: 'action-updated', action: { id: 'new', state: 'done' } };
  const recovered = { type: 'action-updated', action: { id: 'recovered', state: 'uncertain' } };
  actions.fire({ ...current, generation: 2 });
  actions.fire(recovered);
  assert.deepEqual(f.events.slice(from), [old, current, recovered]);
  assert.deepEqual(f.manager.current().filter((event) => event.type === 'action-updated'), [current, recovered]);
});

test('without a project an action event after a call ends is still delivered and replayed', async (t) => {
  const actions = fakeManager();
  const f = setup({ extra: { actions } });
  t.after(f.restore);
  await f.manager.start('link');
  await endCall(f);

  const from = f.events.length;
  const late = { type: 'action-updated', action: { id: 'late', state: 'done' } };
  actions.fire({ ...late, generation: 1 });
  assert.deepEqual(f.events.slice(from), [late]);
  assert.deepEqual(f.manager.current().filter((event) => event.type === 'action-updated'), [late]);
});

test('writes: a project without the default repository takes an action like any other', async () => {
  const actions = fakeManager();
  const f = setup({ extra: { actions } });
  try {
    const options = { binding: bindingFor('Alpha', [3]), view: viewFor('card') };
    await f.manager.start('link', options);
    await f.heard('a', 'Factory, create a card called Login');
    await speakAll(f);
    assert.equal(actions.requests.length, 1);
    assert.deepEqual(actions.started, [[1, { ...options, grantCtx: actions.started[0][1].grantCtx }]]);
    assert.equal(actions.started[0][1].grantCtx.projectId, options.binding.projectId);
    assert.doesNotMatch(said(f).join(' '), /Changes aren't available/);
    await endCall(f);
  } finally { f.restore(); }
});

test('spoken investigation follows the live call without a project', async () => {
  const investigations = fakeManager();
  const f = setup({ extra: { investigations } });
  try {
    await f.manager.start('link');
    const [[generation, target]] = investigations.started;
    assert.equal(generation, 1);
    assert.equal(target.binding, undefined);
    f.children[0].output({ type: 'state', state: 'in-call' });
    assert.equal(target.isLive(), true);
    const stopping = f.manager.stop();
    assert.equal(target.isLive(), false);
    f.children[0].close();
    await stopping;
  } finally { f.restore(); }
});

test('writes: every project proposes actions, shares, investigations and desktop requests for its own call', async () => {
  for (const ids of [[2], [3]]) {
    const actions = fakeManager(), shares = fakeManager(), investigations = fakeManager(), desktop = fakeManager();
    const f = setup({ desktop, extra: { actions, shares, investigations } });
    try {
      const options = { binding: bindingFor('Alpha', ids), view: viewFor('card') };
      await f.manager.start('link', options);
      for (const [id, text] of [['a', 'create a card called Login'], ['s', 'show the board'], ['i', 'investigate the login failure'], ['d', 'open the settings page']]) {
        await f.heard(id, `Factory, ${text}`);
        await speakAll(f);
      }
      assert.deepEqual([actions, shares, investigations, desktop].map((m) => m.requests.length), [1, 1, 1, 1]);
      assert.deepEqual(actions.started, [[1, { ...options, grantCtx: actions.started[0][1].grantCtx }]]);
      assert.equal(actions.started[0][1].grantCtx.projectId, options.binding.projectId);
      const [[generation, target]] = investigations.started;
      assert.equal(generation, 1);
      assert.equal(target.binding, options.binding);
      assert.equal(target.view, options.view);
      f.children.at(-1).output({ type: 'state', state: 'in-call' });
      assert.equal(target.isLive(), true);
      assert.deepEqual(target.grantCtx && { ...target.grantCtx, isLive: target.grantCtx.isLive() },
        { ...actions.started[0][1].grantCtx, isLive: true }); // #216: the same pairing binding actions get
      assert.equal(shares.started[0][1].binding, options.binding);
      assert.equal(shares.started[0][1].view, options.view);
      assert.equal(f.manager.projectCall.binding, options.binding);
      assert.doesNotMatch(said(f).join(' '), /Changes aren't available/);
      const stopping = f.manager.stop();
      assert.equal(target.isLive(), false);
      f.children.at(-1).close();
      await stopping;
    } finally { f.restore(); }
  }
});

test('a project lookup uses that call\'s repositories, GitHub only with the default one, and records the set', async () => {
  const made = [], contexts = [], records = [];
  const endpoint = { register: (ctx) => { contexts.push(ctx); return `token-${contexts.length}`; }, revoke: () => {} };
  const f = setup({ brainTurn: async () => ({ text: 'Unknown.', cost: 0 }), extra: { lookups: {}, endpoint, lookupUrl: 'url',
    lookupsFor: (binding) => { const own = { ids: binding.repositories.map((r) => r.id) }; made.push(own);
      return { lookups: own, githubs: own.ids.includes(2) ? [{ repositoryId: 2, owner: 'Olaf', repo: 'Demo' }] : [] }; },
    project: { repositoryId: 2, github: { owner: 'Olaf', repo: 'Demo' } },
    scope: { lookups_enabled: true }, record: { append: async (line) => { records.push(line); } } } });
  try {
    for (const [n, binding] of [bindingFor('Alpha', [1, 2]), bindingFor('Beta', [3])].entries()) {
      await f.manager.start('link', { binding, view: viewFor('card') });
      await f.heard(`q${n}`, 'Factory, what is blocked?');
      await speakAll(f);
      assert.equal(f.manager.current().find((e) => e.type === 'limits').github, binding.repositories.some((r) => r.id === 2) ? 'Olaf/Demo' : null);
      await endCall(f);
    }
    assert.deepEqual(made.map((m) => m.ids), [[1, 2], [3]]);
    assert.deepEqual(contexts.map((c) => c.lookups), made);
    assert.deepEqual(contexts.map((c) => c.tools.includes('read_file')), [true, false]);
    assert.deepEqual(contexts.map((c) => c.project.github), [{ repositoryId: 2, owner: 'Olaf', repo: 'Demo' }, null]);
    assert.deepEqual(records.map((r) => [r.project_id, r.repository_ids]), [['alpha', [1, 2]], ['beta', [3]]]);
  } finally { f.restore(); }
});

test('two bound repositories offer GitHub tools and keep same-number and same-path sources distinct across calls', async () => {
  const contexts = [], made = [], rows = [];
  const endpoint = { register: (ctx) => { contexts.push(ctx); return `token-${contexts.length}`; }, revoke: () => {} };
  const f = setup({ brainTurn: async () => {
    const reads = contexts.at(-1).reads;
    for (const repo of ['Owner/One', 'Owner/Two']) for (const [kind, ref] of [['issue', '7'], ['file', 'src/a.js']])
      reads.push({ tool: kind, ok: true, kind, ref, repo, title: ref });
    return { text: 'Unknown.', cost: 0 };
  }, extra: { lookups: {}, endpoint, lookupUrl: 'url', scope: { lookups_enabled: true },
    project: { repositoryId: 9, github: null }, record: { append: async (row) => rows.push(row) },
    lookupsFor: (binding) => { const result = { lookups: { call: () => {} }, githubs: binding.projectId === 'alpha'
      ? [{ repositoryId: 1, owner: 'Owner', repo: 'One' }, { repositoryId: 2, owner: 'Owner', repo: 'Two' }] : [] };
    made.push(result); return result; } } });
  try {
    for (const binding of [bindingFor('Alpha', [1, 2]), bindingFor('Beta', [3])]) {
      await f.manager.start('link', { binding, view: viewFor('card') });
      await f.heard(`q${made.length}`, 'Factory, what happened?'); await speakAll(f);
      const limits = f.manager.current().find((e) => e.type === 'limits');
      assert.deepEqual(limits.githubs, binding.projectId === 'alpha' ? ['Owner/One', 'Owner/Two'] : []);
      assert.equal(limits.github, null);
      const answer = f.events.filter((e) => e.type === 'answer').at(-1);
      assert.equal(answer.sources.length, 4);
      assert.deepEqual(answer.sources.map((s) => s.repo), ['Owner/One', 'Owner/One', 'Owner/Two', 'Owner/Two']);
      await endCall(f);
    }
    assert.notEqual(made[0].lookups, made[1].lookups);
    assert.deepEqual(contexts.map((c) => c.tools.includes('get_issue')), [true, false]);
    assert.equal(rows.length, 2);
  } finally { f.restore(); }
});

test('Jira-bound project call advertises Jira tools, keeps colliding card/Jira sources distinct, and checks facts', async () => {
  const contexts = [];
  const endpoint = { register: (ctx) => { contexts.push(ctx); return `token-${contexts.length}`; }, revoke: () => {} };
  const f = setup({
    brainTurn: async () => {
      const reads = contexts.at(-1).reads;
      reads.push({ tool: 'jira_list', ok: false, ref: '' });
      reads.push({ tool: 'get_card', ok: true, kind: 'card', ref: 'FCT-1', title: 'Card',
        evidence: { id: 'FCT-1', kind: 'card', state: 'blocked', title: 'Card' } });
      reads.push({ tool: 'jira_issue', ok: true, kind: 'jira', ref: 'FCT-1', title: 'Jira item',
        evidence: { id: 'FCT-1', kind: 'jira', state: 'done', title: 'Jira item' } });
      reads.push({ tool: 'jira_issue', ok: true, kind: 'jira', ref: 'AB_1-2', title: 'Other Jira item',
        evidence: { id: 'AB_1-2', kind: 'jira', state: 'left', title: 'Other Jira item' } });
      return { text: 'Factory card FCT-1 is blocked. Jira issue FCT-1 is done. Jira issue AB_1-2 is open. 1 blocked.', cost: 0 };
    },
    extra: {
      lookups: {}, endpoint, lookupUrl: 'url', scope: { lookups_enabled: true },
      project: { repositoryId: 9, github: null },
      lookupsFor: (binding) => ({
        lookups: { call: () => {} },
        githubs: [],
        jira: binding.projectId === 'alpha' ? { projects: ['FCT', 'AB_1'] } : null,
      }),
    },
  });
  try {
    await f.manager.start('link', { binding: bindingFor('Alpha', [1]), view: viewFor('card') });
    await f.heard('q1', 'Factory, what happened?');
    await speakAll(f);
    assert.deepEqual(contexts[0].tools.filter((t) => t.startsWith('jira_')), ['jira_issue', 'jira_list']);
    const answer = f.events.filter((e) => e.type === 'answer').at(-1);
    assert.equal(answer.text, 'Factory card FCT-1 is blocked. Jira issue FCT-1 is done. Jira issue AB_1-2 is open. 1 blocked.');
    assert.ok(said(f).includes('Jira issue F C T 1 is done.'));
    assert.ok(said(f).includes('Jira issue A B underscore 1 2 is open.'));
    assert.deepEqual(answer.sources, [
      { kind: 'card', ref: 'FCT-1', title: 'Card' },
      { kind: 'jira', ref: 'FCT-1', title: 'Jira item' },
      { kind: 'jira', ref: 'AB_1-2', title: 'Other Jira item' },
    ]);
    await endCall(f);

    await f.manager.start('link', { binding: bindingFor('Beta', [2]), view: viewFor('card') });
    await f.heard('q2', 'Factory, what happened?');
    await speakAll(f);
    assert.deepEqual(contexts[1].tools.filter((t) => t.startsWith('jira_')), []);
    await endCall(f);
  } finally { f.restore(); }
});

test('an earlier call\'s farewell, Leave timer and STT cannot stop or log into the next call', async () => {
  const farewell = deferred(), heard = deferred();
  const f = setup({ ttsSay: async (s) => { if (s === 'Leaving now.') await farewell.promise; return Buffer.from(s); },
    stt: { transcribe: () => heard.promise } });
  try {
    await f.manager.start('https://teams.live.com/meet/1', { listen: 'audio' });
    f.children[0].output(audio(0));
    await flush();
    await endCall(f);
    await f.manager.start('link', { listen: 'platform' }); // this one asks to leave, then ends first
    await f.heard('bye', 'Factory, leave.');
    await endCall(f);
    await f.manager.start('link', { listen: 'platform' });
    const from = f.events.length;
    farewell.resolve();
    heard.resolve({ text: 'late words' });
    await flush(); f.clock.tick(6000); await flush();
    assert.equal(f.manager.running, true);
    assert.deepEqual(f.events.slice(from).filter((e) => e.type === 'log' || e.type === 'state'), []);
    await endCall(f);
  } finally { f.restore(); }
});

test('a call that cannot be set up after its child exists is torn down and frees the slot', async () => {
  const actions = { subscribe() {}, startCall() { if (!actions.ok) throw new Error('setup-failed'); }, endCall() {} };
  const f = setup({ extra: { actions } });
  try {
    const killed = [];
    process.kill = (pid, signal) => { killed.push(signal); }; // restore() puts the real one back
    let settled = false;
    const failing = f.manager.start('link').finally(() => { settled = true; });
    const rejected = assert.rejects(failing, /setup-failed/);
    await flush();
    assert.deepEqual([settled, f.manager.running, killed], [false, true, ['SIGKILL']]); // held until the child has gone
    f.children[0].close();
    await rejected;
    assert.equal(f.manager.running, false);
    assert.equal(f.events.at(-1).state, 'stopped');
    actions.ok = true;
    await f.manager.start('link');
    assert.equal(f.manager.running, true);
    await endCall(f);
  } finally { f.restore(); }
});

test('without a project the managers\' events reach the page without the generation tag', async () => {
  const actions = fakeManager(), shares = fakeManager(), investigations = fakeManager();
  const f = setup({ extra: { actions, shares, investigations } });
  try {
    await f.manager.start('link');
    actions.fire({ type: 'action-updated', action: { id: 'a' }, generation: 1 });
    shares.fire({ type: 'share-updated', share: { id: 's', state: 'running' }, generation: 1 });
    investigations.fire({ type: 'investigation-updated', investigation: { id: 'i', state: 'running' }, generation: 1 });
    assert.deepEqual(f.events.slice(-3).map((e) => Object.keys(e).sort()), [['action', 'type'], ['share', 'type'], ['investigation', 'type']]);
    assert.doesNotMatch(JSON.stringify(f.manager.current()), /generation/);
    await endCall(f);
  } finally { f.restore(); }
});

test('a project standup is read from the call\'s own view', async () => {
  const read = [];
  const view = viewFor('Own card');
  const f = setup({ sourceStandup: async () => { throw new Error('default-source-read'); } });
  try {
    await f.manager.start('link', { binding: bindingFor('Alpha', [1]), view: { ...view, standupData: () => { read.push('view'); return view.standupData(); } } });
    await f.heard('s', 'Factory, standup');
    await speakAll(f);
    assert.deepEqual(read, ['view']);
    assert.ok(f.events.some((e) => e.type === 'answer' && e.counts));
    await endCall(f);
  } finally { f.restore(); }
});

test('what’s next reads only the bound project and speaks the first three ready cards in board order', async (t) => {
  const secret = 'ghp_' + 'A'.repeat(36);
  const cards = [
    { card_key: 'OTH-9', title: 'Foreign card', repository_id: 2 },
    { card_key: 'ALP-9', title: 'Conflicting card', repository_id: 1, issue_ref: 'owner/other#9' },
    ...[['ALP-4', 'Zebra task'], ['ALP-2', `Alpha ${secret}`], ['ALP-1', 'Middle task'], ['ALP-3', 'Beta task']]
      .map(([card_key, title]) => ({ card_key, title, repository_id: 1 })),
  ].map((card) => ({ ...card, status: 'ready' }));
  const replies = {
    cfactory_list_git_repositories: { repositories: [{ id: 1, project: 'owner/alpha' }, { id: 2, project: 'owner/other' }] },
    cfactory_list_cards: { cards },
    cfactory_card_sync_state: { repositories: [{ repository_id: 1, stale: false, last_polled_at: 'today' }] },
  };
  const client = { async callTool({ name }) {
    assert.ok(Object.hasOwn(replies, name), name);
    return { content: [{ type: 'text', text: JSON.stringify(replies[name]) }] };
  } };
  const alphaView = createCfactorySource({ client, repositoryId: 2 }).forRepositories([1], { name: 'Alpha' });
  let defaultReads = 0, brainCalls = 0, lookupCalls = 0;
  const f = setup({
    sourceStandup: async () => { defaultReads++; return { ...f.standup, cards: [cards[0]] }; },
    sourceSnapshot: async () => { defaultReads++; throw new Error('default-source-read'); },
    brainTurn: async () => { brainCalls++; throw new Error('brain-called'); },
    extra: { scope: { lookups_enabled: true }, lookups: {},
      lookupsFor: () => ({ lookups: {}, githubs: [] }),
      endpoint: { register() { lookupCalls++; throw new Error('lookup-called'); } } },
  });
  t.after(f.restore);
  await f.manager.start('link', { binding: bindingFor('Alpha', [1]), view: alphaView });
  t.after(() => endCall(f));
  await f.heard('1', "Factory, what's next?");
  await speakAll(f);
  assert.deepEqual([defaultReads, brainCalls, lookupCalls], [0, 0, 0]);
  const answer = f.events.find((event) => event.type === 'answer');
  assert.ok(answer, 'the ready queue emits an answer');
  assert.deepEqual(Object.keys(answer).sort(), ['counts', 'text', 'type']);
  assert.equal(answer.counts.next, 4);
  assert.equal(answer.text, 'Next up: ALP-4: Zebra task; ALP-2: Alpha [redacted]; ALP-1: Middle task.');
  assert.deepEqual(said(f), ['Next up: A L P 4: Zebra task; A L P 2: Alpha [redacted]; A L P 1: Middle task.']);
  assert.doesNotMatch(JSON.stringify(f.events), /ALP-3|OTH-9|ALP-9|Beta task|Foreign card|Conflicting card|ghp_/);
});

test('what’s next redacts secret-shaped card keys and titles in events and speech', async (t) => {
  const secret = 'ghp_' + 'A'.repeat(36);
  const f = setup({ sourceStandup: async () => ({ ...f.standup,
    cards: [{ card_key: secret, status: 'ready', title: `Ship ${secret}` }] }) });
  t.after(f.restore);
  await f.manager.start('link');
  t.after(() => endCall(f));
  await f.heard('1', "Factory, what's next?");
  await speakAll(f);
  const expected = 'Next up: [redacted]: Ship [redacted].';
  assert.equal(f.events.find((event) => event.type === 'answer')?.text, expected);
  assert.deepEqual(said(f), [expected]);
  assert.doesNotMatch(JSON.stringify([f.events, said(f)]), /ghp_/);
});

for (const [state, withCard, expected] of [
  ['current', false, ['No ready cards on the board.']],
  ['stale', false, ['Ready queue could not be confirmed.', 'Issue data is stale.']],
  ['unavailable', false, ['Ready queue could not be confirmed.', 'Issue data is unavailable.']],
  ['stale', true, ['Next up: F C T 2: Ready card.', 'Issue data is stale.']],
  ['unavailable', true, ['Next up: F C T 2: Ready card.', 'Issue data is unavailable.']],
]) {
  test(`what’s next speaks the ${withCard ? 'non-empty' : 'empty'} ready queue with ${state} issue data`, async (t) => {
    const f = setup({ sourceStandup: async () => ({ ...f.standup,
      freshness: { state, last_polled_at: null }, cards: withCard ? f.standup.cards : [] }) });
    t.after(f.restore);
    await f.manager.start('link');
    t.after(() => endCall(f));
    await f.heard('1', "Factory, what's next?");
    await speakAll(f);
    assert.deepEqual(said(f), expected);
    assert.equal(f.events.find((e) => e.type === 'answer')?.text, expected.join(' ').replace('F C T 2', 'FCT-2'));
  });
}

// #58: standup notes
function fakeNotes({ count = 0 } = {}) {
  const m = { listeners: [], started: [], added: [], closed: 0, ended: 0, count: () => count,
    subscribe(fn) { m.listeners.push(fn); }, startCall(...args) { m.started.push(args); },
    closeIntake() { m.closed++; }, endCall() { m.ended++; },
    headline: () => 'I noted 1 decision. The list is on the page.',
    note(raw, options) { if (m.closed) return { dropped: true }; m.added.push([raw, options]); return { text: 'Noted as a decision.' }; },
    fire: (event) => m.listeners.forEach((fn) => fn(event)) };
  return m;
}
const noteBrain = (note) => ({ turn: async () => ({ text: 'FCT-1 is blocked.' }), note });

test('a note request speaks the server sentence, passes the call count, and a notes event reaches the page', async () => {
  const notes = fakeNotes();
  const asked = [];
  const f = setup({ extra: { notes, brain: noteBrain(async (snap, options) => { asked.push([snap.items[0].id, options.request]); return { kind: 'decision', text: 'Ship it.' }; }) } });
  try {
    await f.manager.start('link');
    assert.deepEqual(notes.started, [[1, { project: null, writable: false }]]);
    f.children[0].output({ type: 'state', state: 'in-call' });
    await f.heard('n', 'Factory, note that we ship Friday.', 'Eve');
    await speakAll(f);
    assert.deepEqual(asked, [['FCT-1', 'note that we ship Friday.']]);
    assert.deepEqual(notes.added[0][0], { kind: 'decision', text: 'Ship it.' });
    assert.equal(notes.added[0][1].generation, 1);
    assert.equal(notes.added[0][1].speaker, 'Eve');
    assert.ok(said(f).includes('Noted as a decision.'));
    notes.fire({ type: 'notes', set: { id: 's1' } });
    assert.deepEqual(f.events.filter((e) => e.type === 'notes'), [{ type: 'notes', set: { id: 's1' } }]);
    assert.deepEqual(f.manager.current().filter((e) => e.type === 'notes'), [{ type: 'notes', set: { id: 's1' } }]);
    await endCall(f);
    assert.equal(notes.closed, 1);
    assert.equal(notes.ended, 1);
  } finally { f.restore(); }
});

test('a brain answer of none falls through to a question answer', async () => {
  const notes = fakeNotes();
  const turns = [];
  const g = setup({ extra: { notes, brain: { turn: async (snap, o) => { turns.push(o.question); return { text: 'FCT-1 is blocked.' }; },
    note: async () => ({ note: 'none' }) } } });
  try {
    await g.manager.start('link');
    g.children[0].output({ type: 'state', state: 'in-call' });
    await g.heard('n', 'Factory, note the blocker count on FCT-1');
    await speakAll(g);
    assert.equal(notes.added.length, 0);
    assert.equal(turns.length, 1);
    assert.match(said(g).join(' '), /F C T 1 is blocked\./);
    await endCall(g);
  } finally { g.restore(); }
});

test('a brain result after stop adds nothing', async () => {
  const notes = fakeNotes();
  const pending = deferred();
  const f = setup({ extra: { notes, brain: noteBrain(() => pending.promise) } });
  try {
    await f.manager.start('link');
    await f.heard('n', 'Factory, note that we ship Friday.');
    await flush();
    await endCall(f);
    pending.resolve({ kind: 'decision', text: 'Ship it.' }); await flush();
    assert.equal(notes.added.length, 0);
    assert.equal(f.messages().filter((m) => m.type === 'speak').length, 0);
  } finally { f.restore(); }
});

test('a brain error logs its code only and speaks the failure sentence', async () => {
  const notes = fakeNotes();
  const f = setup({ extra: { notes, brain: noteBrain(async () => { throw new Error('brain-timeout: secret detail of the sentence'); }) } });
  try {
    await f.manager.start('link');
    f.children[0].output({ type: 'state', state: 'in-call' });
    await f.heard('n', 'Factory, note that we ship Friday.');
    await speakAll(f);
    assert.ok(f.events.some((e) => e.type === 'log' && e.message === 'note failed: brain-timeout'));
    assert.doesNotMatch(JSON.stringify(f.events), /secret detail/);
    assert.ok(said(f).includes("Sorry, I couldn't note that."));
    await endCall(f);
  } finally { f.restore(); }
});

test('what did you note speaks the headline and calls no brain', async () => {
  const notes = fakeNotes();
  const f = setup({ brainTurn: async () => { throw new Error('turn must not run'); },
    extra: { notes, brain: noteBrain(async () => { throw new Error('note must not run'); }) } });
  try {
    await f.manager.start('link');
    f.children[0].output({ type: 'state', state: 'in-call' });
    await f.heard('n', 'Factory, what did you note?');
    await speakAll(f);
    assert.match(said(f).join(' '), /I noted 1 decision\. The list is on the page\./);
    assert.equal(f.events.filter((e) => e.type === 'log').length, 0);
    await endCall(f);
  } finally { f.restore(); }
});

test('leave with notes says the headline first and waits 15 seconds; without notes it says only Leaving now', async () => {
  const withNotes = fakeNotes({ count: 1 });
  const f = setup({ extra: { notes: withNotes, brain: noteBrain(async () => ({ note: 'none' })) } });
  try {
    await f.manager.start('link');
    await f.heard('l', 'Factory, leave.');
    await flush();
    assert.equal(withNotes.closed, 1);
    assert.equal(said(f)[0], 'I noted 1 decision.');
    f.clock.tick(14999); await flush();
    assert.equal(f.messages().filter((m) => m.type === 'leave').length, 0);
    await speakAll(f);
    assert.equal(said(f).join(' '), 'I noted 1 decision. The list is on the page. Leaving now.');
    assert.equal(f.messages().at(-1).type, 'leave');
    f.children[0].close(); await f.manager.stop();
  } finally { f.restore(); }
  const none = fakeNotes();
  const g = setup({ extra: { notes: none } });
  try {
    await g.manager.start('link');
    await g.heard('l', 'Factory, leave.');
    await flush();
    assert.deepEqual(said(g), ['Leaving now.']);
    g.clock.tick(5000); await flush();
    assert.equal(g.messages().at(-1).type, 'leave');
    g.children[0].close(); await g.manager.stop();
  } finally { g.restore(); }
});

test('a note dictated while the bot says goodbye is not added', async () => {
  const notes = fakeNotes({ count: 1 });
  const f = setup({ extra: { notes, brain: noteBrain(async () => ({ kind: 'decision', text: 'Late.' })) } });
  try {
    await f.manager.start('link');
    await f.heard('l', 'Factory, leave.');
    await f.heard('n', 'Factory, note that it is late.');
    await flush();
    assert.equal(notes.added.length, 0);
    f.children[0].close(); await f.manager.stop();
  } finally { f.restore(); }
});

test('with notes null a note request is handled exactly as today', async () => {
  const turns = [];
  const f = setup({ brainTurn: async (snap, o) => { turns.push(o.question); return { text: 'FCT-1 is blocked.' }; } });
  try {
    await f.manager.start('link');
    f.children[0].output({ type: 'state', state: 'in-call' });
    await f.heard('n', 'Factory, note that we ship Friday.');
    await speakAll(f);
    assert.deepEqual(turns, ['note that we ship Friday.']);
    assert.equal(f.events.find((e) => e.type === 'question' && e.id === 'n').kind, 'question');
    await endCall(f);
  } finally { f.restore(); }
});

test('in a project call a notes event from another generation is not forwarded; a new call replays no earlier set', async () => {
  const notes = fakeNotes();
  const f = setup({ extra: { notes, actions: fakeManager() } });
  try {
    await f.manager.start('link', { binding: { ...bindingFor('Alpha', [2]), writable: false }, view: viewFor('card') });
    assert.deepEqual(notes.started[0], [1, { project: { id: 'alpha', name: 'Alpha', repositories: [{ id: 2, path: 'o/r2' }] }, writable: false }]);
    notes.fire({ type: 'notes', set: { id: 'old' }, generation: 99 });
    notes.fire({ type: 'notes', set: { id: 'mine' }, generation: 1 });
    assert.deepEqual(f.events.filter((e) => e.type === 'notes').map((e) => e.set.id), ['mine']);
    assert.deepEqual(f.manager.current().filter((e) => e.type === 'notes').map((e) => e.set.id), ['mine']);
    await endCall(f);
    notes.fire({ type: 'notes', set: { id: 'late' }, generation: 1 });
    assert.equal(f.events.filter((e) => e.type === 'notes').length, 1);
    await f.manager.start('link', { binding: { ...bindingFor('Beta', [1, 2]), writable: true }, view: viewFor('card') });
    assert.deepEqual(notes.started[1], [2, { project: { id: 'beta', name: 'Beta',
      repositories: [{ id: 1, path: 'o/r1' }, { id: 2, path: 'o/r2' }] }, writable: true }]);
    assert.deepEqual(f.manager.current().filter((e) => e.type === 'notes'), []);
    await endCall(f);
  } finally { f.restore(); }
});

test('the call project id reaches all three proposal managers', async () => {
  const actions = fakeManager(), shares = fakeManager(), investigations = fakeManager();
  const f = setup({ extra: { actions, shares, investigations } });
  try {
    await f.manager.start('link', { binding: bindingFor('Alpha', [1]), view: viewFor('card') });
    for (const manager of [actions, investigations, shares]) {
      assert.equal(manager.started[0][1].binding.projectId, 'alpha');
    }
    await endCall(f);
  } finally { f.restore(); }
});

test('workspace typed turns stay read-only and private to their requester', async (t) => {
  const pending = deferred();
  const inputs = [];
  let id;
  const f = setup({
    brainTurn: async (_snap, options) => {
      inputs.push(options);
      return pending.promise;
    },
    extra: {
      scope: { meeting_workspaces: { origin: 'https://rfactory.example', members: { alpha: ['one@example.com', 'two@example.com'] } } },
      meetings: { start: (key) => { id = key; }, finish() {} },
    },
  });
  t.after(f.restore);
  await f.manager.start('https://meet.google.com/abc-defg-hij', {
    binding: { projectId: 'alpha', name: 'Alpha', repositories: [] },
    view: { snapshot: async () => f.snapshot },
  });
  assert.equal(f.spoken[0], 'https://meet.google.com/abc-defg-hij\n');
  assert.deepEqual(f.messages()[0], { type: 'meeting-workspace', url: `https://rfactory.example/meetings/${id}` });
  assert.equal(f.manager.askMeeting(id, 'one@example.com', 'Move FCT-1 to Ready').error, 'stale-meeting');
  const child = f.children[0];
  child.output({ type: 'state', state: 'in-call' });
  const first = f.manager.askMeeting(id, 'ONE@example.com', 'Move FCT-1 to Ready');
  assert.equal(first.state, 'queued');
  assert.equal(f.manager.askMeeting(id, 'one@example.com', 'another question').error, 'question-pending');
  await flush();
  assert.equal(f.manager.meetingState(id, 'one@example.com').question.state, 'working');
  assert.equal(f.manager.meetingState(id, 'two@example.com').question, undefined);
  pending.resolve({ text: 'Private answer.' });
  await flush();
  assert.equal(inputs[0].privateTurn, true);
  assert.equal(f.manager.meetingState(id, 'one@example.com').question.answer, 'Private answer.');
  assert.equal(f.manager.meetingState(id, 'two@example.com').question, undefined);
  assert.doesNotMatch(JSON.stringify(f.events), /Move FCT-1|Private answer/);
  assert.equal(f.messages().filter(({ type }) => type === 'speak').length, 0);
  assert.equal(f.manager.askMeeting(id, 'one@example.com', "Factory, what's next?").state, 'queued');
  await flush();
  assert.equal(inputs[1].question, "Factory, what's next?");
  assert.equal(inputs[1].privateTurn, true);
  assert.equal(f.manager.meetingState(id, 'one@example.com').question.answer, 'Private answer.');
  assert.equal(f.events.some((e) => e.kind === 'next' || e.type === 'answer'), false);
  assert.deepEqual(said(f), []);
  const stopping = f.manager.stop();
  child.close();
  await stopping;
  assert.equal(f.manager.askMeeting(id, 'one@example.com', 'too late').error, 'stale-meeting');
});

async function cardMeeting(t, flag, resolver, desktop) {
  const { createShareManager } = require('../shares.js');
  const { createCfactorySource } = require('../../core/src/sources/cfactory.js');
  const rows = [{ card_key: 'FCT-12', repository_id: 2, status: 'ready', title: 'Fix build', description: 'MEMBER-ONLY' },
    { card_key: 'FCT-1', repository_id: 2, status: 'done', title: 'NEIGHBOUR' }];
  const secret = 'cfk_abcdefghijklmnopqrstuvwx';
  const name = '😀'.repeat(75) + secret + 'tail';
  const binding = { ...bindingFor(name, [2]), projectId: 'full-project-' + 'a'.repeat(100) };
  const reads = [], binds = [], sent = [], opened = [], entries = [];
  const client = { async callTool({ name }) {
    reads.push(name);
    const data = name === 'cfactory_list_cards' ? { cards: rows } : { repositories: [{ id: 2, project: 'o/r2' }], default_repository_id: 2 };
    return { content: [{ text: JSON.stringify(data) }] };
  } };
  const redactor = makeRedactor([secret]);
  const view = createCfactorySource({ client, repositoryId: 2, redactor }).forRepositories([2], { name });
  if (resolver) view.resolveShareCard = resolver;
  const clock = fakeClock();
  const shares = createShareManager({ scope: { shares_enabled: true, ...(flag === undefined ? {} : { card_shares_enabled: flag }) },
    enabled: true, approvers: { has: () => true }, clock, redactor,
    record: { append: async (row) => entries.push(row), unfinishedShares: () => [] },
    rebind: async (id) => { binds.push(id); return binding; } });
  await shares.recover();
  const runner = { list: async () => ({ status: 200, body: { desktops: [{ desktop_id: 'd1', nonce: 'chrome', sharing: true }] } }),
    call: async (route, body) => { sent.push([route, body]); return { status: 200, body: { ok: true } }; } };
  const start = shares.startCall;
  shares.startCall = (generation, options) => {
    const open = options.desktop.openView;
    options.desktop.openView = (...args) => { opened.push(args); return open(...args); };
    return start(generation, options);
  };
  const f = setup({ desktop, extra: { runner, shares } });
  t.after(async () => { try { await endCall(f); } finally { f.restore(); } });
  await f.manager.start('link', { binding, view });
  return { ...f, shares, rows, reads, binds, binding, opened, sent, entries, shareClock: clock };
}

test('card share travels from hearing to the exact approved guest frame and tagged refresh', async (t) => {
  const at = '2026-12-12T12:00:00.000Z';
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(at) });
  const f = await cardMeeting(t, true);
  const id = '00000000-0000-4000-8000-000000000012', nonce = '00000000-0000-4000-8000-000000000013';
  const issued = [id, nonce];
  t.mock.method(require('node:crypto'), 'randomUUID', () => issued.shift());
  await f.heard('a', 'Factory, show FCT-12');
  const [p] = f.shares.list().pending;
  assert.equal(p?.view, 'card'); assert.deepEqual(f.sent, []);
  const project = '😀'.repeat(75) + '[reda';
  assert.equal(p.project, project);
  assert.equal(p.approval_text, `Share live CFactory card FCT-12 in ${project} (repository #2), refreshed every 30 seconds.`);
  const frame = { project, repository_id: 2, at, card: { key: 'FCT-12', title: 'Fix build', column: 'ready', priority: null, tier: null,
    stages: { plan: 'none', code: 'none', test: 'none' } } };
  await f.shares.approve(p.id, 'owner', p.hash); await flush();
  assert.equal(f.opened.length, 1);
  assert.equal(p.id, id);
  assert.deepEqual(f.opened, [[id, nonce, frame, 'card']]);
  const expected = { desktop_id: 'd1', share_id: p.id, view: 'card', data: frame };
  assert.deepEqual(f.sent[0], ['view-open', { ...expected, nonce: 'chrome' }]);
  f.rows[0].title = 'Updated build';
  f.shareClock.tick(30000); await flush();
  assert.deepEqual(f.sent.at(-1), ['view-data', { ...expected, data: { ...frame, card: { ...frame.card, title: 'Updated build' } } }]);
  assert.deepEqual(f.binds, Array(3).fill(f.binding.projectId));
  assert.doesNotMatch(JSON.stringify(f.sent), /MEMBER-ONLY|NEIGHBOUR/);
  assert.doesNotMatch(JSON.stringify([f.entries, f.events.filter((e) => e.type.startsWith('share-'))]), /MEMBER-ONLY|NEIGHBOUR|Fix build|Updated build/);
});

for (const flag of [undefined, false]) test('card share off at call boundary preserves board and log: ' + flag, async (t) => {
  const f = await cardMeeting(t, flag);
  await f.heard('a', 'Factory, show FCT-12');
  assert.ok(f.events.some((e) => e.type === 'share-unavailable' && /turned off/.test(e.share.reason)));
  assert.deepEqual([f.reads, f.binds, f.entries, f.sent], [[],[],[],[]]);
  await finishSpeech(f);
  await f.heard('b', 'Factory, show the board');
  const [p] = f.shares.list().pending; assert.equal(p.view, 'board');
  await f.shares.approve(p.id, 'owner', p.hash); await flush();
  await f.shares.stop('owner');
  assert.equal((await f.shares.openFor('owner', { view: 'log', provider: async () => ({
    at: '2026-12-12T00:00:00Z', repo: 'o/r2', sha: 'a'.repeat(40), lines: ['ok'] }) })).status, 200);
  await flush();
  assert.deepEqual(f.opened.map((args) => args[3]), ['board','log']);
});

for (const revision of ['published','old-last','unavailable']) test('card caption correction: ' + revision, async (t) => {
  const old = deferred(), next = deferred(), keys = [];
  const f = await cardMeeting(t, true, async (key) => {
    keys.push(key);
    if (key === 'FCT-1' && revision === 'old-last') await old.promise;
    if (key === 'FCT-12') { await next.promise; if (revision === 'unavailable') throw Error('unavailable'); }
    return { card_key: key, repository_id: 2 };
  });
  await f.heard('one', 'Factory, show FCT-1');
  const first = f.shares.list().pending[0];
  if (revision !== 'old-last') assert.equal(first?.card_key, 'FCT-1');
  // The old ID must already be invalid while the revised caption is settling.
  f.children[0].output({ type: 'heard', id: 'one', speaker: 'Person', text: 'Factory, show FCT-12', final: true });
  if (first) assert.equal((await f.shares.approve(first.id, 'owner', first.hash)).status, 409);
  f.clock.tick(1500); await flush();
  next.resolve(); await flush(); old.resolve(); await flush();
  await f.heard('one', 'Factory, show FCT-12!');
  assert.deepEqual(keys, ['FCT-1','FCT-12']);
  const pending = f.shares.list().pending;
  if (revision === 'unavailable') assert.deepEqual(pending, []);
  else {
    assert.deepEqual(pending.map((p) => p.card_key), ['FCT-12']);
    const p = pending[0];
    assert.equal((await f.shares.approve(p.id, 'owner', p.hash)).status, 200);
    assert.equal((await f.shares.approve(p.id, 'owner', p.hash)).status, 409);
  }
});

for (const enabled of [true, false]) test('punctuated share on a desktop call uses the card gate: ' + enabled, async (t) => {
  const desktop = fakeManager();
  const f = await cardMeeting(t, enabled, undefined, desktop);
  await f.heard('punct', 'Factory, share: card FCT-12');
  assert.deepEqual(desktop.requests, []);
  assert.deepEqual(f.sent, []);
  if (enabled) {
    const [proposal] = f.shares.list().pending;
    assert.deepEqual([proposal?.view, proposal?.card_key, proposal?.repository_id], ['card', 'FCT-12', 2]);
  } else {
    assert.ok(f.events.some((event) => event.type === 'share-unavailable' && /turned off/.test(event.share.reason)));
    assert.deepEqual([f.reads, f.binds, f.entries], [[], [], []]);
  }
});

for (const action of ['code_card', 'run_card']) {
  test('spoken ' + action + ' follows the live call grant', async (t) => {
    const email = 'approve@example.com';
    const rows = [], writes = [];
    const slot = { id: 'slot', ends_at: 500000 };
    const f = pairingCall(t, { slot, listen: 'platform', actions: (grants) => createActionManager({
      enabled: true, grants, scope: { writes_enabled: true, elevated_builds_enabled: true },
      roles: { has: () => true }, redactor: makeRedactor([]),
      record: { append: async (row) => rows.push(row), unfinished: () => [] },
      brain: { propose: async () => ({ action, args: { card_key: 'FCT-1' } }) },
      writer: { apply: async (...args) => { writes.push(args); return { outcome: 'done (started)' }; } },
      readSource: { snapshot: async () => ({ items: [{ id: 'FCT-1' }] }),
        getCard: async () => ({ inRepository: true, card: { updated_at: 'today' } }) },
    }) });
    await f.actions.recover();
    await f.manager.start(f.link);
    const child = f.children[0];
    t.after(() => child.close());
    const state = (state) => child.output({ type: 'state', state });
    state('in-call');
    child.output({ type: 'pairing-display', ready: true });
    let turn = 0;
    const ask = async () => {
      child.output({ type: 'heard', id: String(++turn), speaker: 'Caller', final: true,
        text: 'Factory, ' + (action === 'run_card' ? 'run' : 'build') + ' FCT-1' });
      f.clock.tick(1500);
      await speakAll(f);
    };
    const refused = async () => {
      const start = f.speech.length;
      await ask();
      assert.equal(rows.at(-1).state, 'refused');
      assert.match(f.speech.slice(start).join(' '), /Needs elevation/);
      assert.deepEqual(f.actions.list().pending, []);
    };
    const pair = async (scope) => {
      await f.request(email, scope);
      const { code } = f.messages().findLast(({ type }) => type === 'pairing-code');
      const result = await f.manager.verifyPairing(email, code);
      assert.equal(result.status, 200);
      return result.grant;
    };
    await refused();
    const tests = await pair('tests');
    await refused();
    await f.manager.revokeGrant(email, tests.grant_id);
    const grant = await pair('branch-write');
    await ask();
    const [item] = f.actions.list().pending;
    assert.equal(item?.grant_id, grant.grant_id);
    assert.equal(Object.hasOwn(item, 'project_id'), false);
    assert.equal((await f.actions.approve(item.id, email, item.hash)).status, 200);
    await f.manager.revokeGrant(email, grant.grant_id);
    await refused();
    const expiring = await pair('branch-write');
    f.clock.tick(expiring.expires_at - f.clock.now());
    await refused();
    slot.ends_at = f.clock.now() + 500000;
    await pair('branch-write');
    state('lobby');
    state('in-call');
    await refused();
    await pair('branch-write');
    await ask();
    const [last] = f.actions.list().pending;
    await endCall(f);
    assert.equal((await f.actions.approve(last.id, email, last.hash)).status, 403);
    assert.equal(writes.length, 1);
    assert.equal(JSON.stringify(rows).includes(f.link), false);
    for (const { code } of f.messages().filter(({ type }) => type === 'pairing-code')) {
      assert.equal(JSON.stringify(rows).includes(code), false);
    }
  });
}

const watchRequest = 'Factory, tell me when the tests on FCT-12 finish.';

const stopRequest = 'Factory, stop the tests on FCT-12';

function stageStopCall(t, options = {}) {
  const submissions = [], requests = [], generations = [], speech = [], questions = [];
  const actions = options.noManager ? undefined : {
    subscribe() {}, startCall(generation) { generations.push(generation); }, endCall() {},
    async request(...args) { requests.push(args); return await options.ordinary?.() || { text: 'Ordinary action.' }; },
    async submit(...args) { submissions.push(args); return await options.reply || { text: 'Stop proposal ready.' }; },
  };
  const f = setup({ listen: 'platform',
    brainTurn: async (_snapshot, { question }) => { questions.push(question); return { text: 'Ordinary answer.' }; },
    ttsSay: text => { speech.push(text); return Buffer.from(text); },
    extra: { scope: { stage_stop_enabled: options.enabled ?? true }, actions, redactor: makeRedactor(options.secrets || []) },
  });
  t.after(f.restore);
  async function start(name = 'Alpha', snapshot = async () => ({ ...f.snapshot,
    items: [{ id: 'FCT-12', state: 'blocked', title: 'Card' }] })) {
    await f.manager.start('link', { binding: bindingFor(name, [1]), view: { ...viewFor('Card'), snapshot } });
    f.children.at(-1).output({ type: 'state', state: 'in-call' });
    await speakAll(f);
  }
  return { ...f, start, submissions, requests, generations, speech, questions };
}

test('a heard stop submits the exact stage and call generation with keys from the project view', async t => {
  const f = stageStopCall(t);
  await f.start();
  await f.heard('stop', stopRequest, 'Owner');
  assert.deepEqual(f.generations, [1]);
  assert.deepEqual(f.submissions, [[{ action: 'stop_stage', args: { card_key: 'FCT-12', stage: 'test' } }, 'Owner',
    { generation: 1, snapshotKeys: new Set(['FCT-12']), defaultRepositoryOnly: false, stageStop: true }]]);
  assert.deepEqual(f.requests, []);
  assert.deepEqual(f.questions, []);
  assert.ok(f.speech.includes('Stop proposal ready.'));
  await endCall(f);
});

for (const noManager of [false, true]) {
  test(noManager ? 'stops without a manager speak the unavailable reply' : 'unclear stops ask for one stage and card', async t => {
    const f = stageStopCall(t, { noManager });
    await f.start();
    await f.heard('stop', noManager ? stopRequest : 'Factory, stop the tests');
    assert.ok(f.speech.includes(noManager ? "Stopping work isn't available here."
      : 'Please name one stage and one card, for example: stop the tests on F C T 12.'));
    assert.deepEqual([f.submissions, f.requests, f.questions], [[], [], []]);
    await endCall(f);
  });
}

test('the ordinary credential refusal protects a heard stop', async t => {
  const f = stageStopCall(t, { secrets: ['FCT-12345'] });
  let reads = 0;
  await f.start('Alpha', async () => { reads++; return f.snapshot; });
  await f.heard('stop', stopRequest.replace('12', '12345'));
  assert.ok(f.speech.some(text => text.includes('seems to contain a credential')));
  assert.equal(reads, 0);
  assert.deepEqual([f.submissions, f.requests, f.questions], [[], [], []]);
  await endCall(f);
});

test('ending the call while its stop reply is pending drops the speech', async t => {
  const reply = deferred();
  const f = stageStopCall(t, { reply: reply.promise });
  await f.start();
  await f.heard('stop', stopRequest);
  assert.equal(f.submissions.length, 1);
  await endCall(f);
  reply.resolve({ text: 'Stale stop reply.' });
  await flush();
  assert.ok(!f.speech.includes('Stale stop reply.'));
});

test('a refused spoken request is spoken and logged; an accepted one logs nothing', async t => {
  const replies = [{ status: 400, text: 'Which repository: alpha or beta?' }, { status: 202, text: 'Proposal ready.' }];
  const f = stageStopCall(t, { ordinary: () => replies.shift() });
  await f.start();
  await f.heard('a1', 'Factory, create a card called Login'); await speakAll(f);
  await f.heard('a2', 'Factory, create a card called Logout'); await speakAll(f);
  assert.ok(f.speech.includes('Which repository: alpha or beta?'));
  assert.ok(f.speech.includes('Proposal ready.'));
  assert.deepEqual(f.events.filter(e => e.type === 'log' && e.message.startsWith('action ')).map(e => e.message),
    ['action refused (400): Which repository: alpha or beta?']);
  await endCall(f);
});

for (const noManager of [false, true]) {
  test(`a refused stop request is logged${noManager ? ' without a manager' : ''}`, async t => {
    const f = stageStopCall(t, { noManager, reply: { status: 409, text: 'Nothing to stop.' } });
    await f.start();
    await f.heard('stop', stopRequest);
    assert.ok(f.events.some(e => e.type === 'log' && e.message === (noManager
      ? "action refused (403): Stopping work isn't available here."
      : 'action refused (409): Nothing to stop.')));
    await endCall(f);
  });
}

test('a refusal that resolves after the call has left is not logged', async t => {
  const reply = deferred();
  const f = stageStopCall(t, { ordinary: () => reply.promise });
  await f.start();
  await f.heard('a1', 'Factory, create a card called Login');
  assert.equal(f.requests.length, 1);
  await endCall(f);
  await f.start('Beta');
  reply.resolve({ status: 400, text: 'Which repository: alpha or beta?' });
  await flush();
  assert.ok(!JSON.stringify(f.events).includes('action refused'));
  await endCall(f);
});

test('a replacement call during the stop snapshot cannot receive the old proposal', async t => {
  const snapshot = deferred();
  let reads = 0;
  const f = stageStopCall(t);
  await f.start('Alpha', () => { reads++; return snapshot.promise; });
  await f.heard('stop', stopRequest);
  assert.equal(reads, 1);
  await endCall(f);
  await f.start('Beta');
  assert.deepEqual(f.generations, [1, 2]);
  snapshot.resolve({ ...f.snapshot, items: [{ id: 'FCT-12' }] });
  await flush();
  assert.deepEqual([f.submissions, f.requests, f.questions], [[], [], []]);
  assert.ok(!f.speech.includes('Stop proposal ready.'));
  await endCall(f);
});

test('a heard stop follows the ordinary question path when stage stop is disabled', async t => {
  const f = stageStopCall(t, { enabled: false });
  await f.start();
  await f.heard('stop', stopRequest);
  assert.deepEqual(f.questions, ['stop the tests on FCT-12']);
  assert.deepEqual([f.submissions, f.requests], [[], []]);
  assert.ok(f.speech.includes('Ordinary answer.'));
  await endCall(f);
});

const watchResult = (status, card_key = 'FCT-12') => ({ card_key, stage_runs: { test: { status, log: 'private details' } } });
const verdict = 'The recorded test status for F C T 12 is passed.';

function watchCall(t, { scope = { test_watch_enabled: true }, ...options } = {}) {
  const f = setup({ listen: 'platform', ...options, extra: { scope, ...options.extra } });
  t.after(f.restore);
  async function start(name = 'Alpha') {
    const binding = name && bindingFor(name, [1]);
    const reads = [];
    const view = { ...viewFor('Card'), lookupCard(key, signal) {
      const pending = Promise.withResolvers();
      reads.push({ ...pending, key, signal });
      return pending.promise;
    } };
    await f.manager.start('https://meet.google.com/abc-defg-hij', { binding, view });
    const child = f.children.at(-1);
    const writes = [];
    child.stdin.write = (line) => { writes.push(JSON.parse(line)); return true; };
    const state = (state) => child.output({ type: 'state', state });
    state('in-call');
    let id = 0;
    const request = (text = watchRequest) => f.heard(++id, text);
    const speech = () => writes.filter(m => m.type === 'speak').map(m => Buffer.from(m.wav, 'base64').toString());
    const ack = () => child.output({ type: 'spoke', seq: writes.filter(m => m.type === 'speak').at(-1).seq, result: 'done' });
    return { binding, reads, child, state, request, writes, speech, ack };
  }
  const tick = async (ms) => { await flush(); f.clock.tick(ms); await flush(); };
  return { ...f, start, tick };
}

test('#132: a watch whose card key spells a registered secret is refused before any card read', async (t) => {
  const f = watchCall(t, { extra: { redactor: makeRedactor(['FCT-12345', '87654321']) } });
  const a = await f.start();
  await a.request('Factory, tell me when the tests on FCT - 12345 finish.'); await flush();
  assert.equal(a.reads.length, 0);
  assert.ok(a.speech().join(' ').includes('seems to contain a credential'));
  assert.ok(!JSON.stringify(f.events).includes('12345'));
  a.ack(); await flush();
  await a.request('Factory, tell me when the tests on FCT 12345 finish.'); await flush(); // the key is rebuilt with its hyphen
  assert.equal(a.reads.length, 0);
  a.ack(); await flush();
  a.child.output({ type: 'heard', id: 87654321, speaker: 'Person', text: 'Factory, is 8765 4321 old?', final: true }); // a numeric id is a label too
  f.clock.tick(1500); await flush();
  assert.equal(f.events.filter((e) => e.type === 'question').at(-1).id, '[redacted]');
  assert.ok(!JSON.stringify(f.events).includes('4321'));
  a.ack(); await flush();
  await a.request(); // an ordinary watch still reads its card
  assert.equal(a.reads.length, 1);
  const stopped = f.manager.stop(); a.child.close(); await stopped;
});

for (const project of ['Alpha', 'Beta']) {
  test(`test watch isolates late reads when the replacement project is ${project}`, async (t) => {
    const f = watchCall(t);
    const a = await f.start();
    await a.request();
    assert.equal(a.reads.length, 1, 'first scoped read');
    const stopped = f.manager.stop();
    assert.ok(a.reads[0].signal.aborted);
    a.child.close(); await stopped;
    const b = await f.start(project);
    await b.request();
    assert.equal(b.reads.length, 1);
    a.reads[0].resolve(watchResult('passed')); await flush();
    assert.deepEqual([a.speech(), b.speech()], [[], []]);
    await b.request();
    assert.equal(b.reads.length, 1);
    b.reads[0].resolve(watchResult('passed')); await flush();
    assert.deepEqual([a.speech(), b.speech()], [[], [verdict]]);
    b.ack(); await f.tick(60000);
    assert.equal(b.reads.length, 1);
  });
}

test('test watch polls from settlement and coalesces duplicate and busy requests', async (t) => {
  const f = watchCall(t), c = await f.start();
  await c.request(); await c.request(); await c.request(watchRequest.replace('12', '13'));
  assert.deepEqual(c.speech(), ['Already watching another card.']); c.ack();
  await f.tick(60000);
  assert.deepEqual(c.reads.map(r => r.key), ['FCT-12']);
  c.reads[0].resolve(watchResult('running'));
  await f.tick(14999); assert.equal(c.reads.length, 1);
  await f.tick(1); assert.equal(c.reads.length, 2);
  c.reads[1].reject(new Error('timeout')); await f.tick(15000);
  c.reads[2].resolve(watchResult(' PASSED ')); await flush();
  await c.request(); assert.equal(c.reads.length, 3);
  assert.deepEqual(c.speech(), ['Already watching another card.', verdict]); c.ack();
  await f.tick(60000); assert.equal(c.reads.length, 3);
});

for (const error of ['card-out-of-scope', 'source-error: repository-missing']) {
  test(`test watch retires on established ${error}`, async (t) => {
    const f = watchCall(t), c = await f.start();
    await c.request(); c.reads[0].resolve(watchResult('running')); await f.tick(15000);
    c.reads[1].reject(new Error(error)); await f.tick(60000);
    assert.deepEqual(c.speech(), []); assert.equal(c.reads.length, 2);
  });
}

test('test watch handles foreign cards, initial errors and unknown states', async (t) => {
  const f = watchCall(t), c = await f.start();
  for (const reject of [true, false]) {
    await c.request();
    const read = c.reads.at(-1);
    if (reject) read.reject(new Error('private details'));
    else read.resolve(watchResult('failed', 'FCT-13'));
    await flush(); assert.equal(c.speech().at(-1), 'The test status is unavailable.'); c.ack(); await flush();
  }
  await c.request();
  for (const status of [undefined, 'almost done']) {
    c.reads.at(-1).resolve(watchResult(status)); await f.tick(15000);
    assert.equal(c.speech().length, 2);
  }
  c.reads.at(-1).resolve(watchResult(' Done ')); await flush();
  assert.equal(c.speech().at(-1), 'The recorded test status for F C T 12 is done.'); c.ack();
  for (const status of ['failed', 'error', 'failure']) {
    await flush(); await c.request();
    c.reads.at(-1).resolve(watchResult(status)); await flush();
    assert.equal(c.speech().at(-1), `The recorded test status for F C T 12 is ${status}.`); c.ack();
  }
});

test('test watch releases its slot after a changed binding or child exit', async (t) => {
  const f = watchCall(t), c = await f.start();
  await c.request(); c.binding.projectId = 'other';
  c.reads[0].resolve(watchResult('passed')); await f.tick(60000);
  assert.deepEqual(c.speech(), []); assert.equal(c.reads.length, 1);
  c.binding.projectId = 'alpha'; await c.request();
  c.child.close(); assert.ok(c.reads[1].signal.aborted);
  c.reads[1].resolve(watchResult('passed')); await f.tick(60000);
  assert.deepEqual(c.speech(), []); assert.equal(c.reads.length, 2);
});

test('test watch closes intake before scanning the rest of the leave caption', async (t) => {
  const f = watchCall(t), c = await f.start();
  await c.request('Factory, leave. ' + watchRequest); await c.request();
  assert.deepEqual(c.speech(), ['Leaving now.']); assert.equal(c.reads.length, 0); c.ack();
});

test('test watch rejects a caption from the previous presence', async (t) => {
  const f = watchCall(t), c = await f.start();
  c.child.output({ type: 'heard', id: 1, text: watchRequest, speaker: 'Owner' });
  c.child.output({ type: 'heard', id: 'self', text: watchRequest, speaker: 'Factory (AI)' });
  c.state('lobby'); c.state('in-call'); await f.tick(1500);
  assert.equal(c.reads.length, 0);
  await f.heard(1, watchRequest);
  await f.heard(1, watchRequest.replace('12', '13'));
  await f.heard('self', watchRequest, 'Owner');
  assert.equal(c.reads.length, 0);
  await f.heard(2, watchRequest);
  assert.deepEqual(c.reads.map(read => read.key), ['FCT-12']);
});

test('a reused caption ID after re-entry dispatches leave and suppresses the stale watch', async (t) => {
  const f = watchCall(t), c = await f.start();
  await f.heard('reused', 'The tests are running.');
  c.state('lobby');
  c.state('in-call');
  await f.heard('reused', watchRequest + ' Factory, leave.');
  assert.equal(c.reads.length, 0);
  assert.deepEqual(c.speech(), ['Leaving now.']);
  c.ack();
});

test('replayed leave caption preserves the farewell already playing', async (t) => {
  const f = watchCall(t), c = await f.start();
  await f.heard('leave', 'Factory, leave.');
  assert.deepEqual(c.speech(), ['Leaving now.']);
  const writes = c.writes.slice();
  await f.heard('leave', 'Factory, leave!');
  await f.heard('leave', 'Factory, please leave.');
  assert.deepEqual(c.writes, writes);
  c.ack();
});

test('test watch binding mismatch cancels playback before acknowledgement', async (t) => {
  const f = watchCall(t), c = await f.start();
  await c.request();
  c.reads[0].resolve(watchResult('passed')); await flush();
  assert.deepEqual(c.speech(), [verdict]);
  c.binding.projectId = 'other';
  await c.request();
  assert.deepEqual(c.writes.map(msg => msg.type), ['speak', 'cancel']);
  assert.equal(c.reads.length, 1);
  assert.deepEqual(botSpeech(f.events), [speaking]);
  const { seq } = c.writes.find((msg) => msg.type === 'speak');
  c.child.output({ type: 'spoke', seq, result: 'cancelled' }); await flush();
  assert.deepEqual(botSpeech(f.events), [speaking, idle('cancelled')]);
  c.binding.projectId = 'alpha';
  await c.request(); assert.equal(c.reads.length, 2);
});

test('test watch rejects audio transcribed after re-entry', async (t) => {
  const pending = deferred();
  const f = watchCall(t, { listen: 'audio', stt: { transcribe: () => pending.promise } }), c = await f.start();
  c.child.output(audio(1)); await flush(); c.state('lobby'); c.state('in-call');
  pending.resolve({ text: watchRequest }); await f.tick(1000); assert.equal(c.reads.length, 0);
  c.child.output(audio(2)); await f.tick(1000); assert.equal(c.reads.length, 1);
});

for (const event of ['stop', 'lobby']) {
  test(`test watch cancels unacknowledged child playback synchronously on ${event}`, async (t) => {
    const hold = deferred();
    const actions = { subscribe() {}, startCall() {}, endCall: () => hold.promise };
    const f = watchCall(t, { extra: { actions } }), c = await f.start();
    await c.request(); c.reads[0].resolve(watchResult('passed')); await flush();
    assert.deepEqual(c.speech(), [verdict]);
    const stopping = event === 'stop' ? f.manager.stop() : c.state('lobby');
    assert.deepEqual(c.writes.map(m => m.type), ['speak', 'cancel']);
    hold.resolve(); c.ack(); c.child.close(); await stopping;
  });
}

for (const delay of ['synthesis', 'queue']) {
  test(`test watch suppresses stale speech delayed by ${delay}`, async (t) => {
    const hold = deferred();
    const f = watchCall(t, { ttsSay: text => delay === 'synthesis' ? hold.promise : Buffer.from(text) });
    const c = await f.start();
    if (delay === 'queue') await c.request('Factory, what is blocked?');
    await c.request(); c.reads[0].resolve(watchResult('passed')); await flush();
    const before = c.speech();
    c.state('lobby'); c.state('in-call');
    if (delay === 'queue') c.ack();
    else hold.resolve(Buffer.from(verdict));
    await flush(); assert.deepEqual(c.speech(), before);
  });
}

for (const scope of [{}, { test_watch_enabled: false }, { test_watch_enabled: true }]) {
  test(`test watch skips reads with switch ${scope.test_watch_enabled} and binding ${!scope.test_watch_enabled}`, async (t) => {
    let questions = 0, polls = 0;
    const f = watchCall(t, { scope, brainTurn: async () => { questions++; return { text: 'Answer.' }; } });
    const schedule = f.clock.setTimeout;
    f.clock.setTimeout = (fn, delay) => { if (delay === 15000) polls++; return schedule(fn, delay); };
    const c = await f.start(scope.test_watch_enabled ? null : 'Alpha');
    await c.request(); await f.tick(60000);
    if (!scope.test_watch_enabled) assert.equal(questions, 1);
    assert.equal(c.reads.length, 0); assert.equal(polls, 0);
  });
}

// #185: with a project's hearing_capture switch on, each settled audio turn is reported with its text
const CAPTURE_SCOPE = { projects: { allow: [{ id: 'project', hearing_capture: true }] } };
const SECRET = 'synthetic-capture-secret-0185';
function captureCall(texts, { scope = CAPTURE_SCOPE, listen = 'audio' } = {}) {
  return setup({ listen, stt: { transcribe: async (pcm) => ({ text: texts[pcm[0]] }) },
    extra: { scope, redactor: makeRedactor([SECRET]) } });
}
const captureBinding = { projectId: 'project', name: 'Project', repositories: [] };
async function sayTurn(f, seg) { f.children[0].output(audio(seg)); await flush(); f.clock.tick(1000); await flush(); }
const heardEvents = (f) => f.events.filter((e) => e.type === 'heard');

test('hearing capture reports each audio turn and whether it was addressed', async () => {
  const f = captureCall(['Hey Factory, what changed?', 'factory and which of those is the oldest?']);
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij', { listen: 'audio', binding: captureBinding, view: viewFor('Blocked') });
    await sayTurn(f, 0); await sayTurn(f, 1);
    assert.deepEqual(heardEvents(f), [
      { type: 'heard', id: 'audio-0', text: 'Hey Factory, what changed?', addressed: true },
      { type: 'heard', id: 'audio-1', text: 'factory and which of those is the oldest?', addressed: false }]);
    assert.deepEqual(f.events.filter((e) => e.type === 'question').map((e) => e.text), ['what changed?']);
    assert.ok(!f.manager.current().some((e) => e.type === 'heard'));
    await endCall(f);
  } finally { f.restore(); }
});

test('hearing capture redacts and bounds the text', async () => {
  const long = 'the build is fine '.repeat(23); // 414 characters of words: a long single token reads as a credential
  const f = captureCall([long, `please use ${SECRET} now`, `${long.slice(0, 294)} ${SECRET}`]);
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij', { listen: 'audio', binding: captureBinding, view: viewFor('Blocked') });
    await sayTurn(f, 0); await sayTurn(f, 1); await sayTurn(f, 2);
    assert.deepEqual(heardEvents(f).map((e) => e.text), [long.slice(0, 300), '[redacted]', '[redacted]']);
    assert.ok(!JSON.stringify(f.events).includes(SECRET.slice(0, 12)));
    await endCall(f);
  } finally { f.restore(); }
});

test('hearing capture is off without the project switch or without a project', async () => {
  const cases = [
    { scope: { projects: { allow: [{ id: 'project' }] } }, binding: captureBinding },
    { scope: { projects: { allow: [{ id: 'project', hearing_capture: false }] } }, binding: captureBinding },
    { scope: CAPTURE_SCOPE, binding: null },
    // #190: captions mode follows the same switch
    { scope: { projects: { allow: [{ id: 'project' }] } }, binding: captureBinding, listen: 'platform' },
    { scope: { projects: { allow: [{ id: 'project', hearing_capture: false }] } }, binding: captureBinding, listen: 'platform' },
    { scope: CAPTURE_SCOPE, binding: null, listen: 'platform' },
  ];
  for (const { scope, binding, listen = 'audio' } of cases) {
    const f = captureCall(['Hey Factory, what changed?'], { scope, listen });
    try {
      await f.manager.start('https://meet.google.com/abc-defg-hij', { listen, binding, view: binding ? viewFor('Blocked') : null });
      if (listen === 'audio') await sayTurn(f, 0);
      else { f.children[0].output({ type: 'heard', id: 'c1', speaker: 'Alice', text: 'Hey Factory, what changed?' }); f.clock.tick(2000); await flush(); }
      assert.equal(heardEvents(f).length, 0, JSON.stringify({ scope, binding: !!binding, listen }));
      assert.deepEqual(f.events.filter((e) => e.type === 'question').map((e) => e.text), ['what changed?']);
      await endCall(f);
    } finally { f.restore(); }
  }
});

// #190: in captions mode, one event per settle of a woken caption block, with what the hearing kept after the wake
const caption = (f, id, text) => f.children[0].output({ type: 'heard', id, speaker: 'Alice', text });
test('hearing capture reports a settled caption block once with its remainders', async () => {
  const f = captureCall([], { listen: 'platform' });
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij', { listen: 'platform', binding: captureBinding, view: viewFor('Blocked') });
    caption(f, 'c1', 'Hey Factory,'); await flush(); f.clock.tick(200);
    caption(f, 'c1', 'Hey Factory, share the board.'); await flush(); f.clock.tick(2000); await flush();
    assert.deepEqual(heardEvents(f), [
      { type: 'heard', id: 'caption-c1', text: 'Hey Factory, share the board.', addressed: true, remainders: ['share the board.'] }]);
    assert.ok(!f.manager.current().some((e) => e.type === 'heard'));
    caption(f, 'c2', `Hey Factory, use ${SECRET} now`); await flush(); f.clock.tick(2000); await flush();
    const long = 'the build is fine '.repeat(23);
    caption(f, 'c3', `Hey Factory, ${long}`); await flush(); f.clock.tick(2000); await flush();
    caption(f, SECRET, 'Hey Factory, what changed?'); await flush(); f.clock.tick(2000); await flush();
    const [, secret, big, secretId] = heardEvents(f);
    assert.deepEqual([secret.text, secret.remainders], ['[redacted]', ['[redacted]']]);
    assert.deepEqual([big.text.length, big.remainders[0].length], [300, 300]);
    assert.equal(secretId.id, 'caption-[redacted]');
    assert.ok(!JSON.stringify(f.events).includes(SECRET.slice(0, 12)));
    await endCall(f);
  } finally { f.restore(); }
});

test('hearing capture emits nothing for a caption that settles after the call stops', async () => {
  const f = captureCall([], { listen: 'platform' });
  try {
    await f.manager.start('https://meet.google.com/abc-defg-hij', { listen: 'platform', binding: captureBinding, view: viewFor('Blocked') });
    caption(f, 'c1', 'Hey Factory, what changed?'); await flush();
    await endCall(f);
    f.clock.tick(2000); await flush();
    assert.equal(heardEvents(f).length, 0);
  } finally { f.restore(); }
});

const PARTIAL_NOTE = ' I only read part of the change.';
const REVIEW = 'web/server.js line 42 leaves two open handles. core/src/github_read.js:7 drops an error. web/call.js line 9 skips a check.';
const reviewTurn = (partial) => async (ctx) => {
  ctx.reads.push({ tool: 'pr_diff', ref: 7, ok: true, kind: 'pr', partial,
    files: ['web/server.js', 'core/src/github_read.js', 'web/call.js'] });
  return { text: REVIEW, cost: 0.1, model: 'm' };
};

test('a code review keeps its findings and says when only part of the change was read', async () => {
  for (const [partial, note, outcome] of [[true, PARTIAL_NOTE, 'answered-partial'], [false, '', 'answered']]) {
    const f = lookupCall({ brainTurn: reviewTurn(partial), ttsSay: async (t) => Buffer.from(t) });
    try {
      await f.manager.start('link');
      await f.heard('q1', 'Factory, review the code for FCT-1'); await settle();
      await finishSpeech(f);
      assert.equal(f.events.find((e) => e.type === 'answer').text, REVIEW + note);
      assert.equal(f.said().join(' '), REVIEW + note);
      assert.equal(f.records[0].outcome, outcome);
    } finally { await f.end(); }
  }
});

test('with a second opinion, only the provider that read the diff gets the note and the finding exemption', async () => {
  const finding = 'web/server.js line 42 leaves two open handles.';
  const f = lookupCall({ scope: providerScope(), brainTurn: reviewTurn(true), ttsSay: async (t) => Buffer.from(t),
    openAi: async () => ({ text: finding, model: 'gpt-5-mini', cost: 0.1 }) });
  try {
    await startWithProviders(f);
    await f.heard('q1', 'Factory, second opinion on a review of the code for FCT-1'); await finishSpeech(f);
    const [first, second] = f.events.filter(({ type }) => type === 'answer');
    // a second-opinion answer keeps fewer sentences, so the third finding is cut there
    assert.ok(first.text.startsWith(finding) && first.text.endsWith(PARTIAL_NOTE), first.text);
    assert.equal(second.text, "I couldn't confirm that.");
    assert.equal(f.said().join(' ').split(PARTIAL_NOTE.trim()).length, 2);
  } finally { await f.end(); }
});

test('a typed private review gets the partial note only in its private reply', async (t) => {
  let id;
  const f = lookupCall({ brainTurn: reviewTurn(true),
    scope: { meeting_workspaces: { origin: 'https://rfactory.example', members: { alpha: ['one@example.com'] } } },
    extra: { meetings: { start: (key) => { id = key; }, finish() {} } } });
  await f.manager.start('https://meet.google.com/abc-defg-hij', {
    binding: { projectId: 'alpha', name: 'Alpha', repositories: [] }, view: { snapshot: async () => f.snapshot } });
  f.children[0].output({ type: 'state', state: 'in-call' });
  try {
    f.manager.askMeeting(id, 'one@example.com', 'review the code for FCT-1'); await settle();
    assert.equal(f.manager.meetingState(id, 'one@example.com').question.answer, REVIEW + PARTIAL_NOTE);
    assert.doesNotMatch(JSON.stringify(f.events), /part of the change|open handles/);
    assert.equal(f.messages().filter(({ type }) => type === 'speak').length, 0);
  } finally { await f.end(); }
});

test('spoken() keeps underscores inside names and drops paired emphasis', () => {
  const { spoken } = require('../call.js');
  assert.equal(spoken('It is _done_. See github_read.js.'), 'It is done. See github_read.js.');
  assert.equal(spoken('__init__.py and core/__init__.py'), '__init__.py and core/__init__.py');
  assert.equal(spoken('A __bold__, b'), 'A bold, b');
  assert.equal(spoken('self.__dict__ and x'), 'self.__dict__ and x');
});

// #217: comment on a card by voice
function commentCall(t, options = {}) {
  const submissions = [], withdrawn = [], requests = [], generations = [], speech = [], questions = [];
  const actions = options.noManager ? undefined : {
    subscribe() {}, startCall(generation) { generations.push(generation); }, endCall() {},
    async request(...args) { requests.push(args); await options.requesting; return { text: 'Ordinary action.' }; },
    async submit(...args) {
      submissions.push(args);
      const n = submissions.length;
      await options.submitting;
      return n === options.refuseSubmit ? { text: 'No.', status: 409 } : { text: 'Comment proposal ready.', action: { id: `a${n}` } };
    },
    // like the real manager: an id can be withdrawn once
    async withdraw(id) { const gone = withdrawn.includes(id); withdrawn.push(id); return !gone && options.handled !== true; },
  };
  const f = setup({ listen: 'platform',
    brainTurn: async (_snapshot, { question }) => { questions.push(question); return { text: 'Ordinary answer.' }; },
    ttsSay: text => { speech.push(text); return Buffer.from(text); },
    extra: { actions, redactor: makeRedactor(options.secrets || []), ...options.extra },
  });
  t.after(f.restore);
  const view = { ...viewFor('Card'), snapshot: async () => ({ ...f.snapshot, items: [{ id: 'FCT-12', state: 'blocked', title: 'Card' }] }) };
  async function start() {
    await f.manager.start('link', { binding: bindingFor('Alpha', [1]), view });
    f.children.at(-1).output({ type: 'state', state: 'in-call' });
    await speakAll(f);
  }
  async function say(text, id = 'c') {
    await f.heard(id, text, 'Owner');
    f.clock.tick(3000);
    await speakAll(f);
  }
  return { ...f, view, start, say, submissions, withdrawn, requests, speech, questions };
}
const commentLine = 'Factory, comment on FCT-12: the build is red.';
const submitted = (body) => [{ action: 'comment_card', args: { card_key: 'FCT-12', body } }, 'Owner',
  { generation: 1, snapshotKeys: new Set(['FCT-12']), defaultRepositoryOnly: false, comment: true }];

test('a spoken comment is submitted with the exact body and a longer caption replaces it', async t => {
  const f = commentCall(t);
  await f.start();
  await f.say(commentLine);
  assert.deepEqual(f.submissions, [submitted('the build is red.')]);
  await f.say(`${commentLine} Please look.`);
  assert.deepEqual(f.withdrawn, ['a1']);
  assert.deepEqual(f.submissions[1], submitted('the build is red. Please look.'));
  assert.equal(f.submissions.length, 2);
  assert.ok(f.speech.includes('Comment proposal ready.'));
  assert.deepEqual([f.requests, f.questions], [[], []]);
  await endCall(f);
});

test('once a comment was handled a grown caption queues nothing more', async t => {
  const f = commentCall(t, { handled: true });
  await f.start();
  await f.say(commentLine);
  await f.say(`${commentLine} Please look.`);
  assert.equal(f.submissions.length, 1);
  assert.ok(f.speech.some(text => text.startsWith('The earlier comment was already handled')));
  await endCall(f);
});

for (const noManager of [false, true]) {
  test(noManager ? 'comments without a manager speak the unavailable reply' : 'an unclear comment gets the hint', async t => {
    const f = commentCall(t, { noManager });
    await f.start();
    await f.say(noManager ? commentLine : 'Factory, comment on the login card');
    assert.ok(f.speech.some(text => text.startsWith(noManager ? "Comments aren't available here."
      : 'Please name the card, for example: comment on')), JSON.stringify(f.speech));
    assert.deepEqual([f.submissions, f.requests, f.questions], [[], [], []]);
    await endCall(f);
  });
}

test('a credential split by spaces is never submitted and drops the earlier comment', async t => {
  const f = commentCall(t, { secrets: ['abcdefgh12345678'] });
  await f.start();
  await f.say(commentLine);
  await f.say(`${commentLine} abcd efgh 1234 5678`);
  assert.equal(f.submissions.length, 1);
  assert.deepEqual(f.withdrawn, ['a1']);
  await endCall(f);
});

test('captions that grow during a submit keep only the newest, and a credential drops the one in flight', async t => {
  for (const [later, expected] of [
    [['Please look.', 'Please look now.'], { submissions: 2, withdrawn: ['a1'] }],
    [['abcd efgh 1234 5678'], { submissions: 1, withdrawn: ['a1'] }],
    [['Please look.', 'abcd efgh 1234 5678'], { submissions: 1, withdrawn: ['a1'] }],
  ]) {
    let release;
    const f = commentCall(t, { secrets: ['abcdefgh12345678'], submitting: new Promise(resolve => { release = resolve; }) });
    await f.start();
    await f.say(commentLine);
    for (const more of later) await f.say(`${commentLine} ${more}`);
    release();
    await speakAll(f);
    assert.deepEqual([f.submissions.length, f.withdrawn], [expected.submissions, expected.withdrawn], later.join());
    if (expected.submissions === 2) assert.deepEqual(f.submissions[1], submitted('the build is red. Please look now.'));
    await endCall(f);
  }
});

test('a clean caption after a credential one, or after a refused resubmit, still queues the comment', async t => {
  for (const [options, later, submissions] of [
    [{}, ['abcd efgh 1234 5678', 'Please look.'], 2],
    [{ refuseSubmit: 2 }, ['Please look.', 'Please look now.'], 3],
  ]) {
    const f = commentCall(t, { secrets: ['abcdefgh12345678'], ...options });
    await f.start();
    await f.say(commentLine);
    for (const more of later) await f.say(`${commentLine} ${more}`);
    assert.deepEqual([f.submissions.length, f.withdrawn], [submissions, ['a1']], later.join());
    await endCall(f);
  }
});

test('a credential caption during the first submit does not block the next clean one', async t => {
  let release;
  const f = commentCall(t, { secrets: ['abcdefgh12345678'], submitting: new Promise(resolve => { release = resolve; }) });
  await f.start();
  await f.say(commentLine);
  await f.say(`${commentLine} abcd efgh 1234 5678`);
  release();
  await speakAll(f);
  assert.ok(!f.speech.includes('Comment proposal ready.'), 'a withdrawn proposal is not announced');
  await f.say(`${commentLine} Please look.`);
  assert.deepEqual([f.submissions.length, f.withdrawn], [2, ['a1']]);
  await endCall(f);
});

test('a credential caption after the comment was handled does not lead to a second one', async t => {
  const f = commentCall(t, { handled: true, secrets: ['abcdefgh12345678'] });
  await f.start();
  for (const line of [commentLine, `${commentLine} abcd efgh 1234 5678`, `${commentLine} Please look.`]) await f.say(line);
  assert.equal(f.submissions.length, 1);
  assert.ok(f.speech.some(text => text.startsWith('The earlier comment was already handled')));
  await endCall(f);
});

test('a grown comment is not dropped by a full queue, submitted or still submitting', async t => {
  for (const submitting of [false, true]) {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    const f = commentCall(t, submitting ? { submitting: held } : { requesting: held });
    await f.start();
    await f.say(commentLine);
    for (const [i, id] of (submitting ? ['d', 'e'] : ['d', 'e', 'g']).entries()) await f.say(`Factory, run FCT-${i + 1}`, id);
    await f.say(`${commentLine} Please look.`);
    release();
    await speakAll(f);
    assert.deepEqual(f.submissions[1], submitted('the build is red. Please look.'), `submitting=${submitting}`);
    await endCall(f);
  }
});

// #218: change a waiting plan by voice; the same slots and rules as a comment
const planLine = 'Factory, ask for a change to the plan for FCT-12: add a rollback step.';
const planSubmitted = (change) => [{ action: 'revise_plan', args: { card_key: 'FCT-12', change } }, 'Owner',
  { generation: 1, snapshotKeys: new Set(['FCT-12']), defaultRepositoryOnly: false, planChange: true }];

test('#218: a spoken plan change is submitted with its exact words and a longer caption replaces it', async t => {
  const f = commentCall(t);
  await f.start();
  await f.say(planLine);
  await f.say(`${planLine} Ask Olaf first.`);
  assert.deepEqual(f.submissions, [planSubmitted('add a rollback step.'), planSubmitted('add a rollback step. Ask Olaf first.')]);
  assert.deepEqual([f.withdrawn, f.requests, f.questions], [['a1'], [], []]);
  await f.say('Factory, what is blocked?', 'q'); // the change still waits for its approval
  assert.equal(f.questions.length, 1);
  await endCall(f);
});

test('#218: a comment heard again as a plan change leaves only the change, and the other way round', async t => {
  for (const [first, second, expected] of [
    [commentLine, planLine, planSubmitted('add a rollback step.')], [planLine, commentLine, submitted('the build is red.')],
  ]) {
    const f = commentCall(t);
    await f.start();
    await f.say(first); await f.say(second);
    assert.deepEqual([f.submissions.length, f.submissions[1], f.withdrawn], [2, expected, ['a1']]);
    await endCall(f);
  }
});

test('#218: once a plan change was handled a grown caption queues nothing more', async t => {
  const f = commentCall(t, { handled: true });
  await f.start();
  await f.say(planLine); await f.say(`${planLine} Please.`);
  assert.equal(f.submissions.length, 1);
  assert.ok(f.speech.includes('The earlier change was already handled, so I did not queue another.'), JSON.stringify(f.speech));
  await endCall(f);
});

test('#218: a grown plan change is not dropped by a full queue', async t => {
  let release;
  const f = commentCall(t, { submitting: new Promise(resolve => { release = resolve; }) });
  await f.start();
  await f.say(planLine);
  for (const [i, id] of ['d', 'e'].entries()) await f.say(`Factory, run FCT-${i + 1}`, id);
  await f.say(`${planLine} Please.`);
  release();
  await speakAll(f);
  assert.deepEqual(f.submissions[1], planSubmitted('add a rollback step. Please.'));
  await endCall(f);
});

test('#218: the cut text is taken back when the longer one is heard, not when its turn comes', async t => {
  for (const [line, body] of [[planLine, planSubmitted('add a rollback step. Please.')], [commentLine, submitted('the build is red. Please.')]]) {
    let release;
    const f = commentCall(t, { requesting: new Promise(resolve => { release = resolve; }) });
    await f.start();
    await f.say(line);
    for (const [i, id] of ['d', 'e', 'g'].entries()) await f.say(`Factory, run FCT-${i + 1}`, id); // one runs, the queue is full
    await f.say(`${line} Please.`);
    assert.deepEqual([f.submissions.length, f.withdrawn], [1, ['a1']]);
    release();
    await speakAll(f);
    assert.deepEqual([f.submissions.length, f.submissions[1], f.withdrawn], [2, body, ['a1']]);
    await endCall(f);
  }
});

test('#218: the cut text is taken back even when the board cannot be read, or its submit is still running', async t => {
  const f = commentCall(t);
  await f.start();
  await f.say(planLine);
  f.view.snapshot = async () => { throw new Error('down'); };
  await f.say(`${planLine} Please.`);
  assert.deepEqual([f.submissions.length, f.withdrawn], [1, ['a1']]);
  await endCall(f);

  let release;
  const g = commentCall(t, { submitting: new Promise(resolve => { release = resolve; }) });
  await g.start();
  await g.say(planLine);
  g.view.snapshot = async () => { throw new Error('down'); };
  await g.say(`${planLine} Please.`);
  release();
  await speakAll(g);
  assert.deepEqual([g.submissions.length, g.withdrawn], [1, ['a1']]);
  await endCall(g);
});

test('#218: a question is answered while an approved plan change waits for CFactory', async t => {
  let answer;
  const run_id = '12345678-abcd-4abc-8abc-123456789abc';
  const card = { card_key: 'FCT-12', title: 'Card', tier: 'low', status: 'backlog', repository_id: 1, issue_ref: null, description: 'Card text',
    stage_runs: { plan: { run_id, revision: 3, repository_id: 1, status: 'dispatched', service: 'pfactory' } } };
  const plan = { revision: 3, plan: { status: 'processed', description: 'Plan' }, card_description: 'Card text', version: 'v1', revisable: true };
  const redactor = makeRedactor([]);
  const manager = createActionManager({ readSource: {}, brain: {}, redactor, enabled: true, rebind: async () => bindingFor('Alpha', [1]),
    writer: { apply: () => new Promise(resolve => { answer = resolve; }) },
    record: { append: async () => {}, unfinished: () => [] }, scope: { writes_enabled: true, source: { repository_id: 1 } }, roles: { has: () => true } });
  await manager.recover();
  const f = commentCall(t, { extra: { actions: manager } });
  Object.assign(f.view, { getCard: async () => ({ card, repositoryId: 1, inRepository: true }), cardPlan: async () => plan });
  await f.start();
  await f.say(planLine);
  const [action] = manager.list().pending;
  assert.equal(action?.action, 'revise_plan', JSON.stringify(f.speech));
  const approving = manager.approve(action.id, 'owner@example.com', action.hash);
  for (let i = 0; !answer && i < 20; i++) await flush();
  assert.ok(answer, `not sent: ${JSON.stringify(manager.list().history)}`);
  await f.say('Factory, what is blocked?', 'q');
  assert.ok(f.speech.includes('Ordinary answer.'), 'answered before CFactory replied');
  answer({ outcome: 'done' });
  assert.equal((await approving).status, 200);
  await endCall(f);
});

test('#218: a credential split by spaces is never submitted and takes the earlier change back', async t => {
  const f = commentCall(t, { secrets: ['abcdefgh12345678'] });
  await f.start();
  await f.say(planLine); await f.say(`${planLine} abcd efgh 1234 5678`);
  assert.deepEqual([f.submissions.length, f.withdrawn], [1, ['a1']]);
  await endCall(f);
});

test('#218: a correction without the text takes back the earlier request, queued, being submitted or pending', async t => {
  for (const [line, cut, hint] of [
    [commentLine, 'Factory, comment on the login card', 'Please name the card, for example: comment on'],
    [planLine, 'Factory, change the plan for the login card', 'Please name the card and the change, for example: ask for a change to the plan for'],
  ]) for (const when of ['queued', 'submitting', 'pending']) {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    const f = commentCall(t, when === 'queued' ? { requesting: held } : when === 'submitting' ? { submitting: held } : {});
    await f.start();
    if (when === 'queued') await f.say('Factory, run FCT-1', 'r');
    await f.say(line);
    await f.say(cut);
    release();
    await speakAll(f);
    const name = `${cut} (${when})`;
    assert.deepEqual([f.submissions.length, f.withdrawn], when === 'queued' ? [0, []] : [1, ['a1']], name);
    assert.equal(f.speech.filter(text => text.startsWith(hint)).length, 1, name);
    assert.equal(f.speech.includes('Comment proposal ready.'), when === 'pending', name);
    await f.say(line); // and the complete text can still be said
    assert.equal(f.submissions.length, when === 'queued' ? 1 : 2, name);
    await endCall(f);
  }
});

test('#218: an unclear plan change gets the hint, and without a manager it says so', async t => {
  for (const [noManager, line, reply] of [
    [false, 'Factory, change the plan for the login card', 'Please name the card and the change, for example: ask for a change to the plan for F C T 12: add a rollback step.'],
    [true, planLine, "Changing a plan isn't available here."],
  ]) {
    const f = commentCall(t, { noManager });
    await f.start();
    await f.say(line);
    assert.ok(f.speech.includes(reply), JSON.stringify(f.speech));
    assert.deepEqual([f.submissions, f.requests, f.questions], [[], [], []]);
    await endCall(f);
  }
});

test('#218: the phrase typed in the workspace is a question and queues nothing', async t => {
  let id;
  const { projectId } = bindingFor('Alpha', [1]);
  const f = commentCall(t, { extra: {
    scope: { meeting_workspaces: { origin: 'https://rfactory.example', members: { [projectId]: ['one@example.com'] } } },
    meetings: { start: (key) => { id = key; }, finish() {} },
  } });
  await f.start();
  assert.equal(f.manager.askMeeting(id, 'one@example.com', planLine).state, 'queued');
  await speakAll(f);
  assert.deepEqual([f.submissions, f.requests, f.questions], [[], [], [planLine]]);
  await endCall(f);
});

const LONE_REPLY = "Yes? I didn't catch the rest.";

async function loneCall(t, { listen = 'platform', ttsSay, brainTurn, stt, greeted = true } = {}) {
  const speech = [];
  const f = setup({ listen, brainTurn: brainTurn ?? (async () => ({ text: 'Nothing is blocked.' })), ...(stt ? { stt } : {}),
    ttsSay: text => { speech.push(text); return ttsSay ? ttsSay(text) : Buffer.from(text); } });
  t.after(f.restore);
  await f.manager.start('link');
  f.children.at(-1).output({ type: 'state', state: 'in-call' });
  await flush();
  if (greeted) await speakAll(f);
  return { ...f, speech, reply: () => speech.filter(text => /^Yes\?|catch the rest/.test(text)).join(' ') };
}

test('#234: a lone "Hey Factory" gets one short reply, and the next request is answered', async t => {
  const f = await loneCall(t);
  await f.heard('1', 'Hey Factory!');
  assert.equal(f.reply(), '');
  f.clock.tick(4000); await flush(); await speakAll(f);
  assert.equal(f.reply(), LONE_REPLY);
  await f.heard('2', 'Hey Factory, what is blocked?'); await speakAll(f);
  assert.ok(f.speech.includes('Nothing is blocked.'));
  f.clock.tick(10000); await flush();
  assert.equal(f.reply(), LONE_REPLY);
  await endCall(f);
});

test('#234: no reply while a request is being answered, even when nothing is spoken', async t => {
  const answer = deferred();
  const f = await loneCall(t, { brainTurn: () => answer.promise });
  await f.heard('1', 'Hey Factory, what is blocked?');
  await f.heard('2', 'Hey Factory, who is working on what?');
  f.clock.tick(4000); await speakAll(f); // "One moment." is over
  assert.equal(f.events.filter(e => e.type === 'bot-speech').at(-1).state, 'idle');
  await f.heard('3', 'Hey Factory!');
  f.clock.tick(4000); await flush();
  assert.equal(f.reply(), '');
  answer.resolve({ text: 'Done.' });
  await endCall(f);
});

test('#234: no reply while something is being spoken, the farewell included', async t => {
  const f = await loneCall(t, { greeted: false }); // the greeting is still playing
  await f.heard('1', 'Hey Factory!');
  f.clock.tick(4000); await flush();
  await speakAll(f);
  assert.equal(f.reply(), ''); // and it does not follow late either
  await endCall(f);

  const leaving = await loneCall(t);
  leaving.children.at(-1).output({ type: 'heard', id: '1', speaker: 'Ben', text: 'Hey Factory, goodbye.', final: true });
  await leaving.heard('2', 'Hey Factory!');
  assert.ok(leaving.speech.includes('Leaving now.'));
  leaving.clock.tick(4000); await flush(); // the farewell may take 5 s
  assert.equal(leaving.reply(), '');
  await endCall(leaving);
});

test('#234: no reply while another audio turn is unfinished', async t => {
  const second = deferred();
  const run = async (interrupted) => {
    let n = 0;
    const f = await loneCall(t, { listen: 'audio', stt: { transcribe: () => n++ ? second.promise : Promise.resolve({ text: 'Hey Factory!' }) } });
    f.children.at(-1).output(audio(1)); await flush();
    f.clock.tick(3000); await flush(); await flush();
    if (interrupted) { f.children.at(-1).output(audio(9)); await flush(); }
    f.clock.tick(3900); await flush(); await flush();
    return f;
  };
  const alone = await run(false);
  assert.equal(alone.speech.filter(text => /^Yes/.test(text)).length, 1);
  const talked = await run(true);
  assert.equal(talked.reply(), '');
  second.resolve({ text: 'so' });
});

test('#234: words that arrive while the reply is synthesised stop it', async t => {
  const wav = deferred();
  const f = await loneCall(t, { ttsSay: text => /^Yes/.test(text) ? wav.promise : Buffer.from(text) });
  await f.heard('1', 'Hey Factory!');
  f.clock.tick(4000); await flush();
  assert.ok(f.speech.some(text => /^Yes/.test(text)));
  const before = f.messages().filter(m => m.type === 'speak').length;
  f.children.at(-1).output({ type: 'heard', id: '2', speaker: 'Ana', text: 'Hey Factory, what', final: true });
  wav.resolve(Buffer.from('late')); await flush(); await flush();
  assert.equal(f.messages().filter(m => m.type === 'speak').length, before);
  await endCall(f);
});
