'use strict';

const names = ['Ana', 'Ben', 'Chloe', 'Dev', 'Elin', 'Farid', 'Grace', 'Hugo', 'Ines', 'Jonas'];
const questions = [
  'how many cards are in progress?', 'what is blocked?', 'which cards are in the backlog?',
  'how many cards are done?', 'who is working on what?', 'which card has the highest priority?',
  'what is ready to pick up next?', 'are any cards waiting for review?',
  'what changed on the board today?', 'what is the status of the newest card?',
];
const updates = [
  'Yesterday I reviewed the login page. Today I will fix the keyboard focus. No blockers.',
  'Yesterday I timed the deploy pipeline. Today I will check the slow build step. I need a fresh build log.',
  'Yesterday I reproduced a flaky test. Today I will isolate the timeout. No blockers.',
  'Yesterday I drafted the release notes. Today I will add the upgrade steps. I am waiting on the version number.',
  'Yesterday I added labels to the search filters. Today I will check small screens. No blockers.',
  'Yesterday I reviewed the import errors. Today I will improve the empty file message. I need a sample export.',
  'Yesterday I checked the queue dashboard. Today I will verify the alert thresholds. No blockers.',
  'Yesterday I compared the help pages. Today I will update the screenshots. The preview build is still pending.',
  'Yesterday I checked the settings form. Today I will test the validation messages. No blockers.',
  'Yesterday I triaged the backlog. Today I will update the sprint board. I am waiting on estimates.',
];
const wake = 'Hey Factory, ';
const answerKinds = ['question', 'standup', 'next'];
const modes = ['platform', 'audio'];

function participants(n = 6) {
  if (!/^(?:[5-9]|10)$/.test(String(n))) throw new Error('expected 5 to 10 participants');
  return names.slice(0, Number(n)).map((name, i) => ({
    id: `p${i + 1}`, name,
    voice: i % 2 ? 'en_US-ljspeech-medium' : 'en_US-joe-medium',
    scale: (0.85 + i / 30).toFixed(2),
  }));
}

function turns(n, mode, joined) {
  if (!modes.includes(mode)) throw new Error('invalid mode');
  const guests = participants(n);
  if (joined && joined.some(id => !guests.some(guest => guest.id === id))) throw new Error('invalid guest');
  const present = joined ? guests.filter(guest => joined.includes(guest.id)) : guests;
  if (!present.length) return [];
  const script = [];
  function add(guest, id, kind, phrase) {
    const wav = id.startsWith('p') || guest.id === 'p1' ? id : `${guest.id}-${id}`;
    script.push({ id, guest, kind, wav, text: kind === 'update' ? phrase : wake + phrase });
  }
  const first = present[0];
  if (mode === 'platform') add(first, 'warmup', 'ask', 'can you hear us?');
  for (const guest of present) {
    add(guest, `${guest.id}-update`, 'update', updates[guests.indexOf(guest)]);
    add(guest, `${guest.id}-ask`, 'ask', questions[guests.indexOf(guest)]);
    if (guest === first) add(guest, 'followup', 'ask', 'and which of those is the oldest?');
  }
  add(first, 'note', 'note', 'action item for Dev: update the runbook by Friday.');
  add(first, 'leave', 'leave', 'goodbye.');
  return script;
}

function manifest(n, mode) {
  // The first joined guest owns the shared turns, so prebuild each guest's WAVs.
  return [...turns(n, mode), ...participants(n).slice(1).flatMap(({ id }) =>
    turns(n, mode, [id]).filter(turn => turn.wav !== turn.id))];
}

// #173: audio drops what overlaps the bot's own playback (bot/run.js echo cut), so audio waits out a slower speaking rate
function speechPause(event, mode = 'platform') {
  if (mode === 'audio') return event.type === 'notes' ? 12 : Math.min(90, 8 + Math.ceil((event.text ?? '').length / 8));
  return event.type === 'notes' ? 8 : Math.min(60, 3 + Math.ceil((event.text ?? '').length / 12));
}

const normalize = text => (text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// #170: words every scripted question shares carry no signal about which question was heard
const COMMON = new Set(['which', 'what', 'those', 'this', 'that', 'have', 'many', 'from', 'with', 'there', 'their', 'about',
  'factory', 'card', 'cards']);
const content = text => new Set(normalize(text).split(' ').filter(word => word.length >= 4 && !COMMON.has(word)));
// a script word also counts when the transcript splits it ("back log") or cuts its ending ("block" for "blocked")
const sharedWords = (heard, script) => {
  const words = [...content(heard)];
  const joined = normalize(heard).replaceAll(' ', '');
  return [...content(script)].filter(word => joined.includes(word) || words.some(said => said.length >= 4 && word.startsWith(said))).length;
};
const sharesContent = (heard, script) => sharedWords(heard, script) > 0;
// #173: an audio note keeps two of "update", "runbook", "friday": one generic word (the guests' "update") is no signal
const noteHeard = (heard, script) => sharedWords(heard, script.split(':').pop()) >= 2;
const time = value => new Date(value).getTime();
const speechTail = 2;
const pending = { state: 'pending' };
const done = (pause = 0) => ({ state: 'done', pause });
const failed = reason => ({ state: 'failed', reason });
const involvesSideEffect = event => /^(?:share-|investigation)/.test(event.type) || event.type === 'action-pending';
const unexpected = (event, turn) => involvesSideEffect(event) ||
  (event.type === 'question' && !answerKinds.includes(event.kind) &&
    !(['note', 'leave'].includes(event.kind) && event.kind === turn?.kind));

function evaluate(turn, events, { askedAt, now, readerAlive = true, notesBefore = [], mode = 'platform' }, waits) {
  const result = {};
  const finish = state => ({ ...result, state });
  const timeout = (seconds, reason) => time(now) >= time(askedAt) + seconds * 1000 ? failed(reason) : pending;
  const inTime = (event, seconds) => time(event.received_at) <= time(askedAt) + seconds * 1000;
  const settle = event => {
    const pause = speechPause(event, mode);
    const replyAt = time(event.received_at);
    const fallbackAt = replyAt + pause * 1000;
    const capAt = replyAt + (mode === 'audio' ? 90 : 60) * 1000;
    const nowAt = time(now);
    const replyIndex = events.indexOf(event);
    // The recorded cursor can include events the live decision never saw.
    const visibleSpeech = event => event.type === 'bot-speech' &&
      ['speaking', 'idle'].includes(event.state) && time(event.received_at) <= nowAt;
    const before = events.slice(0, replyIndex).findLast(visibleSpeech);
    const after = events.slice(replyIndex + 1).filter(visibleSpeech);
    const hasSpeech = before?.state === 'speaking' || after.some(event => time(event.received_at) < fallbackAt);
    if (!hasSpeech) {
      if (nowAt >= fallbackAt) return done(pause);
    } else {
      const idle = after.find((event, index) => {
        const idleAt = time(event.received_at);
        return event.state === 'idle' && idleAt < capAt && !after.slice(index + 1).some(event =>
          event.state === 'speaking' && time(event.received_at) < idleAt + speechTail * 1000);
      });
      if (idle) {
        if (nowAt >= time(idle.received_at) + speechTail * 1000) {
          result.idle = idle;
          return done(speechTail);
        }
      } else if (nowAt >= capAt) return failed('bot still speaking');
    }
    return readerAlive ? pending : failed('event reader exited');
  };
  if (events.some(event => unexpected(event, turn))) return finish(failed('unexpected'));
  const terminal = events.find(event => event.type === 'state' && ['removed', 'error', 'left', 'stopped'].includes(event.state));

  const questionsList = events.filter(event => event.type === 'question');
  const question = questionsList[0];
  const heardWait = turn.kind === 'leave' ? waits.leave : waits.heard;
  if (question && (questionsList.length !== 1 || turn.kind === 'update' ||
    (turn.kind !== 'ask' && question.kind !== turn.kind) ||
    // #170: an audio transcript is not exact ("cars" for "cards"): audio needs the kind (above) and, for a
    // question, one shared content word, so a late transcript of another turn cannot pass
    (mode === 'audio' ? turn.kind === 'ask' && !sharesContent(question.text, turn.text)
      : normalize(question.text) !== normalize(turn.text.slice(wake.length))))) return finish(failed('ambiguous'));

  if (question && inTime(question, heardWait)) result.question = question;
  if (terminal && (turn.kind !== 'leave' || terminal.state !== 'stopped')) return finish(failed('call ended'));
  if (result.question) {
    const after = events.slice(events.indexOf(question) + 1);
    if (turn.kind === 'leave') {
      const stopping = after.findIndex(event => event.type === 'log' && event.message === 'stopping: asked');
      if (stopping >= 0 && after.slice(stopping + 1).some(event =>
        event.type === 'state' && event.state === 'stopped' && inTime(event, waits.leave))) return finish(done());
      if (terminal) return finish(failed('spoken stop not confirmed'));
    } else if (turn.kind === 'note') {
      for (const event of after) {
        if (event.type !== 'notes' || !inTime(event, waits.turn)) continue;
        const note = event.set?.notes?.find(item => item.id && !notesBefore.includes(item.id) &&
          // #173: audio writes "runbook" as "Remba"; there the note needs a content word of its script
          item.kind === 'action' && (mode === 'audio' ? noteHeard(item.text, turn.text) : /\brunbook\b/i.test(item.text)));
        if (note) {
          result.note = note;
          return finish(settle(event));
        }
      }
    } else {
      const answer = after.find(event => event.type === 'answer');
      const beforeAnswer = answer ? after.slice(0, after.indexOf(answer)) : after;
      if (beforeAnswer.some(event => event.type === 'log' && /^(brain|source) failed\b/.test(event.message))) {
        return finish(failed('lookup failed'));
      }
      if (answer && inTime(answer, waits.turn)) {
        result.answer = answer;
        return finish(settle(answer));
      }
    }
  }
  if (turn.kind === 'update' && time(now) >= time(askedAt) + waits.settle * 1000) return finish(done());
  if (!readerAlive) return finish(failed('event reader exited'));
  if (terminal) return finish(failed('spoken stop not confirmed'));
  if (turn.kind === 'update') return finish(pending);
  if (!result.question) return finish(timeout(heardWait, 'no question'));
  return finish(timeout(turn.kind === 'leave' ? waits.leave : waits.turn,
    turn.kind === 'leave' ? 'spoken stop not confirmed' : turn.kind === 'note' ? 'no new action item' : 'no answer'));
}

function turnState(turn, windowEvents, options) {
  return evaluate(turn, windowEvents, options, defaultWaits).state;
}

const defaultWaits = { settle: 5, heard: 60, turn: 95, leave: 45 };
function notesAt(events, cursor) {
  return events.slice(0, cursor).findLast(event => event.type === 'notes')?.set?.notes?.map(note => note.id) ?? [];
}

function judge(events, runLog, mode) {
  return reportRun(events, runLog, mode, defaultWaits);
}

function reportRun(events, runLog, mode, waits) {
  const lines = [];
  const report = (status, check, why) => lines.push(`${status} standup-${check}${why ? ': ' + why : ''}`);
  const check = (ok, name, why) => report(ok ? 'PASS' : 'FAIL', name, ok ? undefined : why);
  const value = (name, item) => lines.push(`standup-${name} ${item}`);
  const guests = runLog.filter(record => record.rec === 'guest');
  const guestIds = guests.filter(record => record.joined === true).map(record => record.id);
  const n = guests.length || 6;
  const ordered = turns(n, mode);
  const present = new Map(turns(n, mode, guestIds).map(turn => [turn.id, turn]));
  const records = new Map(runLog.filter(record => record.rec === 'turn').map(record => [record.id, record]));
  const stop = runLog.findLast(record => record.rec === 'stop');
  const early = runLog.some(record => record.rec === 'reader' && record.exited_early);
  let blocked = guestIds.length < 5;
  let scored = false;
  let sawBotSpeech = false;
  let audibleFailure;
  let audibleChecked = false;
  const unexpectedAt = events.findIndex((event, index) => unexpected(event,
    ordered.find(turn => {
      const record = records.get(turn.id);
      return record && index >= record.cursor && index < record.end_cursor;
    })));
  const checksFor = turn => turn.id === 'warmup' ? ['warmup']
    : turn.kind === 'update' ? [`${turn.id}-no-wake`]
      : [`${turn.id}-heard`, `${turn.id}-speaker`, ...(turn.kind === 'ask' ? [`${turn.id}-answered`] : [turn.id]),
        ...(turn.kind === 'note' ? ['note-owner'] : [])];
  value('guests', `${guestIds.length}/${n}`);
  for (const guest of participants(n)) check(guestIds.includes(guest.id), `guest-${guest.id}`, 'guest did not join');

  for (const planned of ordered) {
    const turn = present.get(planned.id);
    const record = records.get(planned.id);
    const afterUnexpected = unexpectedAt >= 0 && (!record || record.cursor > unexpectedAt);
    if (!turn || (blocked && turn.kind !== 'leave') || afterUnexpected ||
      (turn.kind === 'leave' && (guestIds.length < 5 || (unexpectedAt >= 0 && unexpectedAt < record?.end_cursor)))) {
      for (const name of checksFor(planned)) report('SKIP', name);
      continue;
    }
    if (!record) {
      if (turn.kind === 'leave') check(false, 'leave', stop?.fallback ? 'fallback stop required' : 'spoken stop not confirmed');
      else for (const name of checksFor(turn)) report('SKIP', name);
      continue;
    }
    const window = events.slice(record.cursor, record.end_cursor);
    const scoredAsk = turn.kind === 'ask' && turn.id !== 'warmup';
    if (turn.kind === 'note' || scoredAsk) {
      scored = true;
      sawBotSpeech ||= window.some(event => event.type === 'bot-speech' && time(event.received_at) <= time(record.ended_at));
    }
    const result = evaluate(turn, window, { mode, askedAt: record.asked_at, now: record.ended_at,
      readerAlive: !early || record.end_cursor < events.length, notesBefore: notesAt(events, record.cursor) }, waits);
    const { state, question, answer, note, idle } = result;
    const reason = state.reason ?? 'turn incomplete';
    const ok = state.state === 'done';
    if (scoredAsk && answer) audibleChecked = true;
    if (scoredAsk && answer && idle?.result !== 'done') {
      audibleFailure ??= `${turn.id}: ${idle?.result ?? (ok ? 'no playback result' : reason)}`;
    }
    if (turn.id === 'warmup') value('warmup', question ? 'heard=yes' : 'heard=no');
    else if (turn.kind === 'update') {
      check(ok, `${turn.id}-no-wake`, reason);
      if (ok) value(`${turn.id}-no-wake`, 'no false wake observed');
    } else {
      check(!!question, `${turn.id}-heard`, reason);
      const speaker = `${turn.id}-speaker`;
      if (mode === 'audio') report('NOT CHECKED', speaker, 'audio has no speaker attribution');
      else if (question) check(question.speaker === turn.guest.name, speaker, 'wrong speaker');
      else report('SKIP', speaker);
      if (turn.kind === 'leave') {
        check(ok && stop?.idle === true && !stop.fallback, 'leave',
          stop?.fallback ? 'fallback stop required' : ok ? 'idle not confirmed' : reason);
      } else if (turn.kind === 'note') {
        const hidden = !ok && reason === 'no new action item' && !window.some(event => event.type === 'notes') &&
          runLog.findLast(record => record.rec === 'meetings')?.access === false;
        check(ok, 'note', hidden ? `${reason}; the observer has no meeting access, so a meeting's notes may be hidden from it` : reason);
        if (!note) report('SKIP', 'note-owner');
        else if (/\bdev\b/i.test(note.owner ?? '')) report('PASS', 'note-owner');
        else report('NOT CHECKED', 'note-owner', 'owner did not contain Dev');
      } else if (question) {
        check(ok, `${turn.id}-answered`, reason);
        if (answer) value(`${turn.id}-seconds`, (time(answer.received_at) - time(question.received_at)) / 1000);
      } else report('SKIP', `${turn.id}-answered`);
    }
    if (!ok && (question || !['no question', 'turn incomplete'].includes(reason))) blocked = true;
  }

  if (!scored) report('FAIL', 'scored', 'no scored turn ran');
  check(unexpectedAt < 0, 'unexpected', 'unexpected call event');
  if (early) check(false, 'stream-ended', 'event reader exited early');
  const spent = events.findLast(event => event.type === 'limits')?.spent_usd;
  value('spend', Number.isFinite(spent) ? spent : 'unavailable');
  const set = events.findLast(event => event.type === 'notes' && event.set?.notes?.length)?.set.id;
  if (set) check(runLog.some(record => record.rec === 'discard' && record.set === set && record.ok === true),
    'notes-discard', 'discard not confirmed');
  else report('SKIP', 'notes-discard');
  if (sawBotSpeech && audibleChecked) check(!audibleFailure, 'audible', audibleFailure);
  else report('NOT CHECKED', 'audible', sawBotSpeech ? 'no answered turn' : 'stream has no end-of-speech event');
  for (const [name, why] of [
    ['on-topic', 'answer content needs review'], ['followup-context', 'context needs review'],
    ['watch', 'watch emits no question event'],
    ['overlap', 'overlap and interruption were unscripted'],
  ]) report('NOT CHECKED', name, why);
  if (mode === 'audio') report('NOT CHECKED', 'speaker', 'audio has no speaker attribution');
  return lines;
}

// #169: the observer's meeting list; a refusal means a meeting's notes may be hidden from it (web/server.js notes filter)
function meetingAccess(status, body) {
  let reply;
  try { reply = JSON.parse(body); } catch { return 'unknown'; }
  if (status === '200' && Array.isArray(reply?.meetings)) return true;
  if (status === '404' && reply?.error === 'meeting-unavailable') return false;
  return 'unknown';
}

function main([command, ...args]) {
  const { readFileSync } = require('node:fs');
  const read = (file, live = false) => {
    const lines = readFileSync(file, 'utf8').split('\n');
    if (live) lines.pop(); // The reader may be midway through writing the last line.
    return lines.filter(Boolean).map(line => JSON.parse(line));
  };
  const waits = { ...defaultWaits };
  for (const [key, env] of Object.entries({
    settle: 'VERIFY_SETTLE', heard: 'VERIFY_ANSWER_WAIT', turn: 'VERIFY_TURN_WAIT', leave: 'VERIFY_LEAVE_WAIT',
  })) {
    if (process.env[env] === undefined) continue;
    if (!/^\d+$/.test(process.env[env])) throw new Error('invalid wait');
    waits[key] = Number(process.env[env]);
  }
  if (command === 'manifest' && args.length === 2) {
    for (const turn of manifest(...args)) console.log([turn.wav, turn.guest.voice, turn.guest.scale, turn.text].join('\t'));
  } else if (command === 'turns' && args.length >= 3) {
    const [n, mode, ...ids] = args;
    const joined = ids.flatMap(id => id.split(/[,\s]+/).filter(Boolean));
    for (const turn of turns(n, mode, joined)) console.log([turn.id, turn.guest.id, turn.wav].join('\t'));
  } else if (command === 'state' && args.length === 5) {
    const [id, file, start, askedAt, mode] = args;
    const turn = turns(10, mode).find(item => item.id === id);
    if (!turn || !/^\d+$/.test(start) || !Number.isFinite(time(askedAt))) throw new Error('invalid turn');
    const cursor = Number(start);
    const events = read(file, true);
    if (!Number.isSafeInteger(cursor) || cursor > events.length) throw new Error('invalid cursor');
    const { state } = evaluate(turn, events.slice(cursor), { mode,
      askedAt, now: Date.now(), notesBefore: notesAt(events, cursor),
    }, waits);
    console.log(state.state === 'done' ? `done ${state.pause}` : state.reason ? `failed ${state.reason}` : state.state);
  } else if (command === 'access' && args.length === 2) {
    console.log(meetingAccess(...args));
  } else if (command === 'judge' && args.length === 3) {
    const [file, log, mode] = args;
    const report = reportRun(read(file), read(log), mode, waits);
    console.log(report.join('\n'));
    return report.some(line => line.startsWith('FAIL ')) ? 1 : 0;
  } else throw new Error('invalid usage');
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch {
    console.error('usage: standup.js manifest <n> <mode> | turns <n> <mode> <joined ids> | state <turn id> <events file> <cursor> <asked_at> <mode> | judge <events file> <run log> <mode> | access <http status> <body>');
    process.exitCode = 2;
  }
}

module.exports = { participants, turns, manifest, speechPause, turnState, judge, meetingAccess };
