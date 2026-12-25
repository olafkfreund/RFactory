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
const scenarios = ['standup', 'demo', 'overlap'];
// #57 demo: fixed roles, one WAV per line; the decision note names its kind and the words that prove it was heard
const demoLines = [
  ['p1-update', 'p1', 'update', updates[0]],
  ['share', 'p2', 'share', 'please share the board.'],
  ['issues', 'p3', 'share', 'please show us the issue list.'],
  ['decision', 'p4', 'note', 'please note the decision: we ship the login fix on Friday.',
    { kind: 'decision', pattern: /\blogin\b/i, words: 'ship login friday' }],
  ['card', 'p5', 'action', 'please create a card for the login timeout.'],
  ['note', 'p1', 'note', 'please note an action item for Dev: update the runbook by Friday.'],
  // #188: removes the card the demo created; only with card creation on
  ['cleanup', 'p5', 'action', 'please delete the card about the login timeout.'],
  ['leave', 'p1', 'leave', 'goodbye.'],
];

function participants(n = 6) {
  if (!/^(?:[5-9]|10)$/.test(String(n))) throw new Error('expected 5 to 10 participants');
  return names.slice(0, Number(n)).map((name, i) => ({
    id: `p${i + 1}`, name,
    voice: i % 2 ? 'en_US-ljspeech-medium' : 'en_US-joe-medium',
    scale: (0.85 + i / 30).toFixed(2),
  }));
}

function turns(n, mode, joined, scenario = 'standup', createCard = false) {
  if (!modes.includes(mode)) throw new Error('invalid mode');
  if (!scenarios.includes(scenario)) throw new Error('invalid scenario');
  const guests = participants(n);
  if (joined && joined.some(id => !guests.some(guest => guest.id === id))) throw new Error('invalid guest');
  const present = joined ? guests.filter(guest => joined.includes(guest.id)) : guests;
  if (!present.length) return [];
  if (scenario === 'overlap') return overlapTurns(guests, present, mode);
  if (scenario === 'demo') {
    const lines = [...(mode === 'platform' ? [['warmup', 'p1', 'ask', 'can you hear us?']] : []), ...demoLines.filter(([id]) => createCard || id !== 'cleanup')];
    // a project with several repositories refuses a card request that names none
    const repo = process.env.VERIFY_STANDUP_CARD_REPO?.trim();
    return lines.filter(([, id]) => present.some(guest => guest.id === id)).map(([id, guestId, kind, phrase, note]) => {
      if (id === 'card' && repo) phrase = phrase.replace(/\.$/, () => ` in ${repo}.`);
      return { id, guest: guests.find(guest => guest.id === guestId), kind, wav: id,
        text: kind === 'update' ? phrase : wake + phrase, ...(note ? { note } : {}) };
    });
  }
  const script = [];
  const add = (guest, id, kind, phrase) => script.push(line(guest, id, kind, phrase));
  const first = present[0];
  if (mode === 'platform') add(first, 'warmup', 'ask', 'can you hear us?');
  for (const guest of present) {
    add(guest, `${guest.id}-update`, 'update', updates[guests.indexOf(guest)]);
    add(guest, `${guest.id}-ask`, 'ask', questions[guests.indexOf(guest)]);
    if (guest === first) add(guest, 'followup', 'ask', 'and which of those is the oldest?');
  }
  add(first, 'note', 'note', 'please note an action item for Dev: update the runbook by Friday.');
  add(first, 'leave', 'leave', 'goodbye.');
  return script;
}

function line(guest, id, kind, phrase) {
  const wav = id.startsWith('p') || guest.id === 'p1' ? id : `${guest.id}-${id}`;
  return { id, guest, kind, wav, text: kind === 'update' ? phrase : wake + phrase };
}

const lastQuestion = 'is anything marked urgent?';
// #57 overlap: two people at once, an interruption while the bot speaks, then one normal question
function overlapTurns(guests, present, mode) {
  if (present.length < 5) return [];
  const askLine = guest => line(guest, `${guest.id}-ask`, 'ask', questions[guests.indexOf(guest)]);
  const pair = (id, one, two, after) => {
    const { guest, wav, text } = askLine(two);
    return { ...askLine(one), id, kind: 'pair', second: { guest, wav, text }, after };
  };
  return [
    ...(mode === 'platform' ? [line(present[0], 'warmup', 'ask', 'can you hear us?')] : []),
    pair('overlap', present[0], present[1], 'now'),
    pair('interrupt', present[2], present[3], 'answer'),
    line(present[4], 'after', 'ask', lastQuestion),
    line(present[0], 'leave', 'leave', 'goodbye.'),
  ];
}

function manifest(n, mode, scenario = 'standup', createCard = false) {
  if (scenario === 'overlap') {
    // whoever joins, their lines must exist
    return participants(n).flatMap((guest, i) => [
      ...(mode === 'platform' ? [line(guest, 'warmup', 'ask', 'can you hear us?')] : []),
      line(guest, `${guest.id}-ask`, 'ask', questions[i]),
      line(guest, 'after', 'ask', lastQuestion),
      line(guest, 'leave', 'leave', 'goodbye.'),
    ]);
  }
  if (scenario === 'demo') return turns(n, mode, undefined, scenario, createCard);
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
const proposals = ['share-pending', 'share-unavailable', 'action-pending'];
// #57 demo: a share or action event is keyed by the proposal it belongs to
const sideOf = event => /^share-/.test(event.type) ? 'share' : /^action-/.test(event.type) ? 'action' : undefined;
const keyOf = event => sideOf(event) && `${sideOf(event)}:${(sideOf(event) === 'share' ? event.share : event.action)?.id ?? ''}`;
const seenIds = events => events.map(keyOf).filter(Boolean);
// In demo, a turn owns the share or action events of its own kind. Elsewhere only a later update of a proposal seen before
// passes: the call's end expires and stops what is still open after the last turn.
function unexpected(event, turn, { scenario = 'standup', seen = [] } = {}) {
  if (/^investigation/.test(event.type)) return true;
  if (scenario === 'demo' && sideOf(event)) {
    if (sideOf(event) === turn?.kind) return false;
    if (proposals.includes(event.type)) return true;
    if (event.type === 'action-result') return !seen.some(key => key.startsWith('action:'));
    return !seen.includes(keyOf(event));
  }
  return involvesSideEffect(event) || (event.type === 'question' && !answerKinds.includes(event.kind) &&
    !(['note', 'leave', 'share', 'action'].includes(event.kind) && event.kind === turn?.kind));
}
function firstUnexpected(events, turnAt, options, seen = []) {
  const keys = [...seen];
  return events.findIndex((event, index) => {
    const bad = unexpected(event, turnAt(index), { ...options, seen: keys });
    if (keyOf(event)) keys.push(keyOf(event));
    return bad;
  });
}
const validId = id => typeof id === 'string' && /^[\w-]{1,64}$/.test(id);
const validHash = hash => typeof hash === 'string' && /^[0-9a-f]{64}$/.test(hash);
const off = (options, name) => String(options?.features?.[name]) === '404';
const doneCard = ['done', 'done (started)', 'done, start failed'];
const finalCard = ['rejected', ...doneCard, 'failed', 'refused', 'expired', 'uncertain'];
const shareEnds = ['stopped', 'failed', 'expired', 'rejected'];

// The share turn's events: its proposal, the running share, its end, or why it cannot run
function shareFlow(events) {
  const pending = events.find(event => event.type === 'share-pending' && event.share?.view === 'board');
  const id = pending?.share?.id;
  const updates = events.filter(event => event.type === 'share-updated' && (!id || event.share?.id === id));
  const running = id ? updates.find(event => event.share.state === 'running') : undefined;
  const end = updates.find(event => shareEnds.includes(event.share?.state) &&
    (!running || events.indexOf(event) > events.indexOf(running)));
  const unavailable = events.find(event => event.type === 'share-unavailable');
  return { pending, id, running, end, unavailable };
}

const actionOf = turn => turn.id === 'cleanup' ? 'delete_card' : 'create_card';
// a request that starts with a delete verb, as the server's hearing reads it
const DELETES = /^\W*(?:please\W+)?(?:(?:can|could|would|will) you\W+(?:please\W+)?)?(?:delete|remove|archive)\b/i;

function cardFlow(events, action = 'create_card') {
  const pending = events.find(event => event.type === 'action-pending' && event.action?.action === action);
  const id = pending?.action?.id;
  const end = id && events.find(event => event.type === 'action-updated' && event.action?.id === id &&
    finalCard.includes(event.action.state));
  return { pending, id, end };
}

// The next approval call a demo turn needs, or null: approve then stop the share, reject (or, behind the gate, approve) the card.
// A delete is approved only for the key this run created.
function decide(turn, events, decisions = [], { createCard = false, createdKey } = {}) {
  const sent = (kind, id, verb) => decisions.find(item => item.kind === kind && item.id === id && item.verb === verb);
  if (turn.kind === 'share') {
    const { pending, id, running } = shareFlow(events);
    if (!pending || !validId(id)) return null;
    const approved = sent('shares', id, 'approve');
    if (!approved) return validHash(pending.share.hash) ? { kind: 'shares', id, verb: 'approve', hash: pending.share.hash } : null;
    if (approved.ok === true && running && !sent('shares', id, 'stop')) return { kind: 'shares', id, verb: 'stop' };
  } else if (turn.kind === 'action') {
    const { pending, id } = cardFlow(events, actionOf(turn));
    if (!pending || !validId(id) || !validHash(pending.action.hash) || decisions.some(item => item.kind === 'actions' && item.id === id)) return null;
    const approve = createCard && (turn.id !== 'cleanup' || (!!createdKey && pending.action.card_key === createdKey));
    return { kind: 'actions', id, verb: approve ? 'approve' : 'reject', hash: pending.action.hash };
  }
  return null;
}

// the note a note turn must add, and the words that prove which note turn was heard
const noteSpec = turn => turn.note ?? { kind: 'action', pattern: /\brunbook\b/i, words: turn.text };

function evaluate(turn, events, options, waits) {
  const { askedAt, now, readerAlive = true, notesBefore = [], mode = 'platform', seenBefore = [], createCard = false } = options;
  // with changes off the server answers a card request as a question (web/call.js, question.kind rewrite)
  if (turn.kind === 'action' && off(options, 'actions')) turn = { ...turn, kind: 'ask', exact: true };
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
  if (firstUnexpected(events, () => turn, options, seenBefore) >= 0) return finish(failed('unexpected'));
  const terminal = events.find(event => event.type === 'state' && ['removed', 'error', 'left', 'stopped'].includes(event.state));

  const questionsList = events.filter(event => event.type === 'question');
  const expected = normalize(turn.text.slice(wake.length));
  const question = questionsList[0];
  const heardWait = turn.kind === 'leave' ? waits.leave : waits.heard;
  if (turn.kind === 'pair') {
    // two questions, one or two answers (a newer question aborts a running lookup): counts are judged in reportRun
    if (terminal) return finish(failed('call ended'));
    if (question) result.question = question;
    // an apology is emitted as an answer; an aborted lookup logs nothing
    if (events.some(event => event.type === 'log' && /^(brain|source) failed\b/.test(event.message))) return finish(failed('lookup failed'));
    const answers = events.filter(event => event.type === 'answer');
    if (answers.length >= 2) return finish(settle(answers.at(-1)));
    if (!readerAlive) return finish(failed('event reader exited'));
    if (!question) return finish(timeout(waits.heard, 'no question'));
    // one answer so far: the second lookup may still be running, so only the turn wait ends it
    if (time(now) < time(askedAt) + waits.turn * 1000) return finish(pending);
    return finish(lastSpeech(events, now)?.state === 'speaking' ? failed('bot still speaking') : done());
  }
  if (question && (questionsList.length !== 1 || turn.kind === 'update' ||
    // #188: the two action turns share their words; only the delete verb tells a late transcript apart
    (turn.kind === 'action' && DELETES.test(question.text) !== (turn.id === 'cleanup')) ||
    (turn.kind !== 'ask' && question.kind !== turn.kind) ||
    // #170: an audio transcript is not exact ("cars" for "cards"): audio needs the kind (above) and, for a
    // question, one shared content word, so a late transcript of another turn cannot pass
    (mode === 'audio' ? turn.kind === 'ask' && !sharesContent(question.text, turn.text)
      // #190/#202: Meet's captions change words; a note turn needs its own note pattern, the card turn "card ... login",
      // a leave turn only its kind (the product's anchored LEAVE match), the rest the exact text
      // (the "please" lead-in may be lost, which is what it is there for)
      // #57: a scripted question as in audio ("back clock" for "backlog")
      : turn.kind === 'ask' && !turn.exact ? !sharesContent(question.text, turn.text)
        : turn.kind === 'note' ? !noteSpec(turn).pattern.test(question.text)
        : turn.kind === 'action' ? !/\bcard\b.*\blogin\b/i.test(question.text)
        : turn.kind === 'leave' ? false
        : ![expected, expected.replace(/^please /, '')].includes(normalize(question.text))))) return finish(failed('ambiguous'));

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
        const spec = noteSpec(turn);
        const note = event.set?.notes?.find(item => item.id && !notesBefore.includes(item.id) &&
          // #173: audio writes "runbook" as "Remba"; there the note needs a content word of its script
          item.kind === spec.kind && (mode === 'audio' ? noteHeard(item.text, spec.words) : spec.pattern.test(item.text)));
        if (note) {
          result.note = note;
          return finish(settle(event));
        }
      }
    } else if (turn.kind === 'share') {
      const { end, unavailable } = shareFlow(after);
      const outcome = [unavailable, end].filter(event => event && inTime(event, waits.turn))
        .sort((a, b) => after.indexOf(a) - after.indexOf(b))[0];
      if (outcome) {
        result.share = outcome;
        return finish(settle(outcome));
      }
    } else if (turn.kind === 'action') {
      const { end } = cardFlow(after, actionOf(turn));
      if (end && inTime(end, waits.turn)) {
        result.card = end;
        const wanted = createCard ? doneCard.includes(end.action.state) : end.action.state === 'rejected';
        return finish(wanted ? settle(end) : failed(`card ${end.action.state}`));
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
  const missingWhat = { leave: 'spoken stop not confirmed', note: turn.note ? `no new ${turn.note.kind}` : 'no new action item',
    share: 'no share outcome', action: cardFlow(events, actionOf(turn)).pending ? 'no card outcome' : 'no card proposal' };
  return finish(timeout(turn.kind === 'leave' ? waits.leave : waits.turn, missingWhat[turn.kind] ?? 'no answer'));
}

const lastSpeech = (events, at) =>
  events.findLast(event => event.type === 'bot-speech' && time(event.received_at) <= time(at));

function turnState(turn, windowEvents, options) {
  return evaluate(turn, windowEvents, options, defaultWaits).state;
}

const defaultWaits = { settle: 5, heard: 60, turn: 95, leave: 45 };
function notesAt(events, cursor) {
  return events.slice(0, cursor).findLast(event => event.type === 'notes')?.set?.notes?.map(note => note.id) ?? [];
}

function judge(events, runLog, mode, options = {}) {
  return reportRun(events, runLog, mode, defaultWaits, options);
}

function reportRun(events, runLog, mode, waits, options = {}) {
  const scenario = options.scenario ?? 'standup';
  const lines = [];
  const report = (status, check, why) => lines.push(`${status} standup-${check}${why ? ': ' + why : ''}`);
  const check = (ok, name, why) => report(ok ? 'PASS' : 'FAIL', name, ok ? undefined : why);
  const value = (name, item) => lines.push(`standup-${name} ${item}`);
  const guests = runLog.filter(record => record.rec === 'guest');
  const guestIds = guests.filter(record => record.joined === true).map(record => record.id);
  const n = guests.length || 6;
  const ordered = turns(n, mode, undefined, scenario, options.createCard);
  const present = new Map(turns(n, mode, guestIds, scenario, options.createCard).map(turn => [turn.id, turn]));
  const records = new Map(runLog.filter(record => record.rec === 'turn').map(record => [record.id, record]));
  const stop = runLog.findLast(record => record.rec === 'stop');
  const early = runLog.some(record => record.rec === 'reader' && record.exited_early);
  let blocked = guestIds.length < 5;
  let scored = false;
  let sawBotSpeech = false;
  let audibleFailure;
  let audibleChecked = false;
  const unexpectedAt = firstUnexpected(events, index => ordered.find(turn => {
    const record = records.get(turn.id);
    return record && index >= record.cursor && index < record.end_cursor;
  }), options);
  const actionsOff = off(options, 'actions');
  const shareChecks = turn => ['proposed', 'started', 'stopped'].map(step => `${turn.id}-${step}`);
  const checksFor = turn => turn.id === 'warmup' ? ['warmup']
    : turn.kind === 'pair' ? [turn.id]
    : turn.kind === 'update' ? [`${turn.id}-no-wake`]
      : [`${turn.id}-heard`, `${turn.id}-speaker`,
        ...(turn.kind === 'ask' ? [`${turn.id}-answered`] : turn.kind === 'share' ? shareChecks(turn)
          : turn.kind === 'action' ? (actionsOff ? [`${turn.id}-answered`] : [`${turn.id}-proposed`, `${turn.id}-decided`]) : [turn.id]),
        ...(turn.id === 'note' ? ['note-owner'] : [])];
  let card, deleted;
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
    if (['note', 'share', 'action', 'pair'].includes(turn.kind) || scoredAsk) {
      scored = true;
      sawBotSpeech ||= window.some(event => event.type === 'bot-speech' && time(event.received_at) <= time(record.ended_at));
    }
    const result = evaluate(turn, window, { ...options, mode, askedAt: record.asked_at, now: record.ended_at,
      readerAlive: !early || record.end_cursor < events.length, notesBefore: notesAt(events, record.cursor),
      seenBefore: seenIds(events.slice(0, record.cursor)) }, waits);
    const { state, question, answer, note, idle } = result;
    const reason = state.reason ?? 'turn incomplete';
    const ok = state.state === 'done';
    if (scoredAsk && answer) audibleChecked = true;
    if (scoredAsk && answer && idle?.result !== 'done') {
      audibleFailure ??= `${turn.id}: ${idle?.result ?? (ok ? 'no playback result' : reason)}`;
    }
    if (turn.id === 'warmup') value('warmup', question ? 'heard=yes' : 'heard=no');
    else if (turn.kind === 'pair') {
      const names = [turn.guest.name, turn.second.guest.name];
      const asked = window.filter(event => event.type === 'question');
      const heard = mode === 'audio' ? Math.min(asked.length, 2) : names.filter(name => asked.some(event => event.speaker === name)).length;
      const answered = window.filter(event => event.type === 'answer').length;
      value(`${turn.id}-heard`, `${heard}/2`);
      value(`${turn.id}-answered`, answered);
      const interrupting = turn.after === 'answer';
      // audio may hear neither speaker; any other failure is real, and the shell stops scoring on it
      if (!ok && !(mode === 'audio' && reason === 'no question')) check(false, turn.id, reason);
      else if (mode === 'audio') report('NOT CHECKED', turn.id, 'overlapped audio is cut by design (#173)');
      else if (interrupting && !record.second_at) check(false, turn.id, 'the second question was not asked: no answer to the first');
      else if (interrupting && lastSpeech(window, record.second_at)?.state !== 'speaking') {
        report('NOT CHECKED', turn.id, 'the bot was not speaking when the second question started');
      } else {
        const need = interrupting ? 2 : 1;
        const speech = lastSpeech(window, record.ended_at);
        // speech that ended before the last answer belongs to an earlier one
        const finished = speech?.state === 'idle' && speech.result === 'done' &&
          window.indexOf(speech) > window.findLastIndex(event => event.type === 'answer');
        check(heard >= need && answered >= need && finished, turn.id,
          `heard ${heard}/2, answered ${answered}${finished ? '' : ', speech did not finish'}`);
      }
    }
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
        const hidden = !ok && /^no new /.test(reason) && !window.some(event => event.type === 'notes') &&
          runLog.findLast(record => record.rec === 'meetings')?.access === false;
        check(ok, turn.id, hidden ? `${reason}; the observer has no meeting access, so a meeting's notes may be hidden from it` : reason);
        if (turn.id === 'note') {
          if (!note) report('SKIP', 'note-owner');
          else if (/\bdev\b/i.test(note.owner ?? '')) report('PASS', 'note-owner');
          else report('NOT CHECKED', 'note-owner', 'owner did not contain Dev');
        }
      } else if (turn.kind === 'share') {
        const after = question ? window.slice(window.indexOf(question) + 1) : [];
        const { pending, running, end, unavailable } = shareFlow(after);
        const [proposed, started, stopped] = shareChecks(turn);
        if (!question) for (const name of shareChecks(turn)) report('SKIP', name);
        else if (!pending) {
          const why = off(options, 'shares') ? 'sharing is turned off on this deployment'
            : unavailable ? unavailable.share?.reason || 'share unavailable'
              : end?.share?.state === 'expired' ? 'no shared view: the proposal expired at once' : undefined;
          if (why) report('NOT CHECKED', proposed, why);
          else check(false, proposed, reason);
          report('SKIP', started);
          report('SKIP', stopped);
        } else {
          report('PASS', proposed);
          const approved = runLog.find(item => item.rec === 'decision' && item.kind === 'shares' && item.id === pending.share.id &&
            item.verb === 'approve');
          if (approved?.ok === false) check(false, started, 'decision call failed');
          else if (running) check(true, started);
          else if (unavailable) report('NOT CHECKED', started, unavailable.share?.reason || 'share unavailable');
          else check(false, started, end ? `share ${end.share.state}` : reason);
          const stop = runLog.find(item => item.rec === 'decision' && item.kind === 'shares' && item.id === pending.share.id &&
            item.verb === 'stop');
          if (!running) report('SKIP', stopped);
          else check(end?.share?.state === 'stopped', stopped,
            stop?.ok === false ? 'decision call failed' : end ? `share ${end.share.state}` : reason);
        }
      } else if (turn.kind === 'action' && actionsOff) {
        if (question) check(ok, `${turn.id}-answered`, reason);
        else report('SKIP', `${turn.id}-answered`);
        for (const step of ['proposed', 'decided']) report('NOT CHECKED', `${turn.id}-${step}`, 'changes are turned off on this deployment');
      } else if (turn.kind === 'action') {
        const flow = cardFlow(question ? window.slice(window.indexOf(question) + 1) : [], actionOf(turn));
        if (turn.id === 'cleanup') deleted = flow.end;
        else card = flow.end;
        if (!question) for (const step of ['proposed', 'decided']) report('SKIP', `${turn.id}-${step}`);
        else if (!flow.pending) {
          check(false, `${turn.id}-proposed`, reason);
          report('SKIP', `${turn.id}-decided`);
        } else {
          report('PASS', `${turn.id}-proposed`);
          const sent = runLog.find(item => item.rec === 'decision' && item.kind === 'actions' && item.id === flow.id);
          check(ok, `${turn.id}-decided`, !sent ? 'no decision sent' : sent.ok !== true ? 'decision call failed' : reason);
        }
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
  if (scenario === 'demo') {
    const seen = runLog.find(item => item.rec === 'share-view')?.seen;
    if (seen === undefined) report('SKIP', 'share-visible');
    else if (seen === null) report('NOT CHECKED', 'share-visible', "tesseract and magick are needed to read the guests' screenshots");
    else check(seen === true, 'share-visible', 'no guest screenshot showed the board');
    // the key comes from the stream, or from the approve reply when the stream missed it
    const approved = runLog.find(item => item.rec === 'decision' && item.turn === 'card' && item.verb === 'approve' && item.ok === true);
    const key = [card?.action?.card?.card_key, approved?.card].find(item => typeof item === 'string' && /^[A-Za-z][A-Za-z0-9]*-\d+$/.test(item));
    const state = card?.action?.state;
    if (actionsOff) report('NOT CHECKED', 'card-created', 'changes are turned off on this deployment');
    else if (!options.createCard) report('NOT CHECKED', 'card-created', 'card creation is off; set VERIFY_STANDUP_CREATE_CARD=1 on a disposable project');
    else if (doneCard.includes(state)) report('PASS', 'card-created');
    else report('SKIP', 'card-created');
    if (key) value('card-key', key);
    if (state === 'uncertain') {
      report('NOT CHECKED', 'card-cleanup', 'the result was uncertain; check the board for a new card and delete it in CFactory');
    } else if (doneCard.includes(state) || approved) {
      const removed = deleted?.action?.state;
      if (removed === 'done') report('PASS', 'card-cleanup');
      else if (removed === 'uncertain') report('NOT CHECKED', 'card-cleanup', `the delete result was uncertain; check the board and delete ${key} in CFactory`);
      else if (!key) report('NOT CHECKED', 'card-cleanup', 'find the new card on the board and delete it in CFactory');
      else check(false, 'card-cleanup', `delete ${key} in CFactory`);
    }
  }
  for (const [name, why] of [
    ['on-topic', 'answer content needs review'], ['followup-context', 'context needs review'],
    ['watch', 'watch emits no question event'],
    ['overlap', 'overlap and interruption were unscripted'],
  ].filter(([name]) => scenario === 'standup' || name === 'on-topic')) report('NOT CHECKED', name, why);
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
  const scenario = process.env.VERIFY_SCENARIO || 'standup';
  if (!scenarios.includes(scenario)) throw new Error('invalid scenario');
  const projectId = process.env.VERIFY_PROJECT_ID;
  // the double key: a card is approved only on the project named disposable (#57)
  const createCard = scenario === 'demo' && process.env.VERIFY_STANDUP_CREATE_CARD === '1' && !!projectId &&
    process.env.VERIFY_STANDUP_DISPOSABLE_PROJECT === projectId;
  const features = Object.fromEntries((process.env.VERIFY_FEATURES ?? '').split(',').map(item => item.split('='))
    .filter(([name, status]) => ['actions', 'shares'].includes(name) && /^\d{1,3}$/.test(status ?? '')));
  const options = { scenario, createCard, features };
  for (const [key, env] of Object.entries({
    settle: 'VERIFY_SETTLE', heard: 'VERIFY_ANSWER_WAIT', turn: 'VERIFY_TURN_WAIT', leave: 'VERIFY_LEAVE_WAIT',
  })) {
    if (process.env[env] === undefined) continue;
    if (!/^\d+$/.test(process.env[env])) throw new Error('invalid wait');
    waits[key] = Number(process.env[env]);
  }
  if (command === 'manifest' && args.length === 2) {
    for (const turn of manifest(...args, scenario, createCard)) console.log([turn.wav, turn.guest.voice, turn.guest.scale, turn.text].join('\t'));
  } else if (command === 'turns' && args.length >= 3) {
    const [n, mode, ...ids] = args;
    const joined = ids.flatMap(id => id.split(/[,\s]+/).filter(Boolean));
    for (const turn of turns(n, mode, joined, scenario, createCard)) {
      console.log([turn.id, turn.guest.id, turn.wav,
        ...(turn.second ? [turn.second.guest.id, turn.second.wav, turn.after] : [])].join('\t'));
    }
  } else if (command === 'state' && args.length === 5) {
    const [id, file, start, askedAt, mode] = args;
    const turn = turns(10, mode, undefined, scenario, createCard).find(item => item.id === id);
    if (!turn || !/^\d+$/.test(start) || !Number.isFinite(time(askedAt))) throw new Error('invalid turn');
    const cursor = Number(start);
    const events = read(file, true);
    if (!Number.isSafeInteger(cursor) || cursor > events.length) throw new Error('invalid cursor');
    const { state } = evaluate(turn, events.slice(cursor), { ...options, mode,
      askedAt, now: Date.now(), notesBefore: notesAt(events, cursor), seenBefore: seenIds(events.slice(0, cursor)),
    }, waits);
    console.log(state.state === 'done' ? `done ${state.pause}` : state.reason ? `failed ${state.reason}` : state.state);
  } else if (command === 'decide' && args.length === 5 && scenario === 'demo') {
    const [id, file, start, log, mode] = args;
    const turn = turns(10, mode, undefined, scenario, createCard).find(item => item.id === id);
    if (!turn || !/^\d+$/.test(start)) throw new Error('invalid turn');
    const events = read(file, true);
    const cursor = Number(start);
    if (!Number.isSafeInteger(cursor) || cursor > events.length) throw new Error('invalid cursor');
    const sent = read(log).filter(item => item.rec === 'decision');
    // the card turn's approve reply names the card this run created: the only one a delete may be approved for
    const createdKey = sent.find(item => item.turn === 'card' && item.verb === 'approve' && item.ok === true)?.card;
    const next = decide(turn, events.slice(cursor), sent.filter(item => item.turn === id), { ...options, createdKey });
    console.log(next ? [next.verb, next.kind, next.id, ...(next.hash ? [next.hash] : [])].join(' ') : 'wait');
  } else if (command === 'access' && args.length === 2) {
    console.log(meetingAccess(...args));
  } else if (command === 'judge' && args.length === 3) {
    const [file, log, mode] = args;
    const report = reportRun(read(file), read(log), mode, waits, options);
    console.log(report.join('\n'));
    return report.some(line => line.startsWith('FAIL ')) ? 1 : 0;
  } else throw new Error('invalid usage');
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch {
    console.error('usage: [VERIFY_SCENARIO=standup|demo|overlap] standup.js manifest <n> <mode> | turns <n> <mode> <joined ids> | state <turn id> <events file> <cursor> <asked_at> <mode> | decide <turn id> <events file> <cursor> <run log> <mode> (demo) | judge <events file> <run log> <mode> | access <http status> <body>');
    process.exitCode = 2;
  }
}

module.exports = { participants, turns, manifest, speechPause, turnState, judge, meetingAccess, decide, seenIds };
