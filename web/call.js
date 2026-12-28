'use strict';

const { spawn: nodeSpawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const { createHearing, SELF_NAMES } = require('../core/src/call/hearing.js');
const { resolveListen, projectProviders, CLAUDE } = require('../core/src/scope.js');
const { checkClaudeModel } = require('../core/src/brains/destination.js');
const { containsSpokenCredential } = require('../core/src/redact.js');
const { platformOf } = require('./vm-call.js');
const { toWhisperLanguage } = require('../core/src/stt-languages.js');
const { toSpeech } = require('@rfactory/core/src/call/speech.js');
const { checkFacts, checkFactsDetailed } = require('@rfactory/core/src/facts.js');
const { FACTORY, GITHUB, JIRA } = require('@rfactory/core/src/lookups.js');
const { summarise } = require('@rfactory/core/src/items.js');
const { buildStandup, speakStandupHeadline, speakNextCards, speakSnapshot } = require('@rfactory/core/src/standup.js');
const { createShareDesktop } = require('./share-desktop.js');
const { createStt } = require('./stt.js');
const { hashLink } = require('./schedule.js');
const portraits = require('../bot/avatars/manifest.json').portraits;

const MAX_IN = 64 * 1024;
const MAX_OUT = 4 * 1024 * 1024;
const BOT_CMD = ['xvfb-run', '-a', 'node', 'bot/run.js'];
const JOIN_CODES = ['lobby-timeout', 'denied', 'auth-required', 'blocked-by-admin', 'bot-check', 'already-running', 'ui-changed', 'timeout', 'unknown'];
const JOIN_REASONS = ['cant-join', 'no-call-ui', 'removed', 'other'];
const SORRY = "Sorry, I can't answer that right now.";
const ANSWER_MS = 90000; // #51: a lookup answer, counted from the question's arrival
const repositoryName = (project) => project?.github ? `${project.github.owner}/${project.github.repo}` : null;
const usd = (n) => Math.round(n * 1e6) / 1e6;
const providerName = (provider) => provider === 'openai' ? 'OpenAI' : provider === 'google' ? 'Gemini' : 'Claude';
const sameProvider = (a, b) => a.provider === b.provider && a.model === b.model;
const NO_PROVIDER = 'That answer provider is not available for this project.';
const CREDENTIAL_REFUSED = 'That request seems to contain a credential, so I did not pass it on. Please ask again without it.';
const replaces = (kind) => ['comment', 'plan-change'].includes(kind); // #217, #218: one pending request per spoken one
const PARTIAL_DIFF = ' I only read part of the change.';
const firstSentences = (text, count) => text.split(/(?<=[.!?]["'’”)\]}]*)\s+/).slice(0, count).join(' ');

// #51: a spoken lookup answer is at most 3 sentences, without markdown; the page keeps the full text
function spoken(text, jiraBound) {
  if (jiraBound) text = text.replace(/\b(Jira(?: issue)?) ([A-Z][A-Z0-9_]*_[A-Z0-9_]*)-(\d+)\b/gi,
      (_, label, project, number) => `${label} ${[...project].map((c) => c === '_' ? 'underscore' : c).join(' ')} ${number}`);
  // `_` stays inside names (github_read.js, __init__.py); it goes only as paired emphasis around a word
  const plain = String(text).replace(/[`*#>]+/g, '')
    .replace(/(?<![\w/.])(_{1,3})([^\s_](?:\S*?[^\s_])?)\1(?=$|\s|[^\w\s]+(?:\s|$))/g, '$2')
    .replace(/\s+/g, ' ').trim();
  return firstSentences(plain, 3);
}

// what the turn delivered, one entry per card, issue, PR or file
function sourcesOf(reads) {
  const sources = new Map();
  for (const { ok, kind, ref, title, repo } of reads) {
    if (!ok) continue;
    for (const one of (kind === 'card' || kind === 'jira' ? String(ref).split(',') : [String(ref)]).filter(Boolean)) { // find_cards / jira_list: 'FCT-1,FCT-4'; a file name may hold a comma
      const key = `${kind}:${repo || ''}:${one}`;
      if (!sources.get(key)?.title) sources.set(key, { kind, ref: one, title, ...(repo ? { repo } : {}) });
    }
  }
  return [...sources.values()];
}

function createCallManager({ spawn = nodeSpawn, source, brain, tts, maleTts = tts, avatar, random = Math.random,
  redactor, clock = globalThis, quietMs = 1500, botCmd = BOT_CMD, actions = null, desktop = null, shares = null, investigations = null, notes = null, runner = null,
  listen = 'auto', language = 'en', sttUrl = process.env.RFACTORY_STT_URL, sttSecretFile = process.env.RFACTORY_STT_SECRET_FILE,
  stt = null, lookups = null, endpoint = null, lookupUrl = null, lookupsFor = null, project = null, scope = null, record = null, grants = null, openAi = null, gemini = null, meetings = null }) {
  const remote = { openai: openAi, google: gemini };
  const lookupsOn = !!(lookups && scope?.lookups_enabled);
  const budget = scope?.lookup_budget_usd ?? 2;
  let sttConfigured = !!stt;
  if (!sttConfigured && sttUrl && sttSecretFile) {
    try { sttConfigured = /^[0-9a-f]{32}$/i.test(fs.readFileSync(sttSecretFile, 'utf8')); } catch { /* unavailable */ }
  }
  const listeners = new Set();
  const meetingListeners = new Set();
  const current = new Map();
  const actionEvents = new Map(); // latest event per action id, replayed on reload
  const shareEvents = new Map(); // latest event per share id, replayed on reload
  const investigationEvents = new Map(); // latest event per investigation id, replayed on reload
  let callCount = 0; // unique per call, so a late request from an old call cannot match a new one
  const now = () => typeof clock.now === 'function' ? clock.now() : Date.now();
  const emit = (event) => {
    if (['state', 'mic', 'voice', 'greeting', 'hearing', 'roster', 'limits', 'project', 'notes', 'provider', 'bot-speech'].includes(event.type)) current.set(event.type, event);
    if (event.type === 'action-pending' || event.type === 'action-updated') actionEvents.set(event.action.id, event);
    if (event.type.startsWith('share-')) shareEvents.set(event.share.id || 'unavailable', event);
    if (event.type === 'investigation-updated') investigationEvents.set(event.investigation.id, event);
    const publicEvent = event.type === 'answer' && event.snapshot
      ? { ...event, snapshot: redactor.toModel(event.snapshot) } : event;
    for (const fn of listeners) fn(publicEvent);
  };
  // #52: in a project's call, a manager's late event from another call is neither delivered, replayed nor spoken
  let bound = false;
  const foreign = (event) => bound && (!call || event.generation !== callCount);
  // the page of a deployment without projects gets the events as before
  const outgoing = (event) => { if (bound) return event; const { generation, ...plain } = event; return plain; };
  if (actions) actions.subscribe((event) => {
    if (event.action?.origin === 'approved_note' || foreign(event)) return;
    if (event.type === 'action-result') {
      if (call && callCount === event.action.generation && !call.stopping) queueSpeech(call, event.action.text);
    } else if ((event.type === 'action-pending' || event.type === 'action-updated') &&
      !bound && event.generation !== undefined && event.generation !== callCount) {
      // An open page still needs the update for its old row.
      const plain = outgoing(event);
      for (const fn of listeners) fn(plain);
    } else emit(outgoing(event));
  });
  const shareName = (s) => s.view === 'card' ? `CFactory card ${s.card_key} in ${s.project} (repository #${s.repository_id})` : 'the board';
  if (shares) shares.subscribe((event) => {
    if (foreign(event)) return;
    emit(outgoing(event));
    const c = call;
    if (!c || c.stopping || !c.shares.has(event.share.id)) return; // spoken only in the call that asked
    const { state, reason } = event.share;
    if (event.type === 'share-unavailable') queueSpeech(c, `I can't share ${shareName(event.share)} right now: ${reason}.`);
    else if (state === 'running' && !c.announced.has(event.share.id)) { c.announced.add(event.share.id); queueSpeech(c, `Sharing ${shareName(event.share)}.`); } // once: refreshes also say running (review P2)
    else if (state === 'stopped' && reason !== 'restart') queueSpeech(c, 'Stopped sharing.');
  });
  // server-written sentences for an investigation's states; the result of a completed one arrives as its own event
  const investigationSentence = ({ state, reason }) => ({ running: 'The investigation has started.',
    stopped: 'The investigation was stopped.', failed: 'The investigation failed.', expired: 'The investigation expired.',
    rejected: 'The investigation did not start.',
    uncertain: reason === 'start not confirmed' ? "The investigation's start is not confirmed." : "The investigation's stop is not confirmed." })[state];
  if (investigations) investigations.subscribe((event) => {
    if (foreign(event)) return;
    const result = event.type === 'investigation-result';
    if (!result) emit(outgoing(event));
    const c = call;
    const { id } = event.investigation;
    if (!c || c.stopping || !c.investigations.has(id)) return; // spoken only in the call that asked
    const text = result ? null : investigationSentence(event.investigation);
    const key = `${id}:${result ? 'result' : text}`;
    if ((!result && !text) || c.announced.has(key)) return;
    c.announced.add(key);
    // redacted again here, immediately before speech
    queueSpeech(c, result ? [...event.counts, redactor.logSafeWindow(event.summary)].join(' ') : text);
  });
  if (notes) notes.subscribe((event) => { if (!foreign(event)) emit(outgoing(event)); });
  const safeCallText = (message) => redactor.logSafe(call ? call.maskLink(String(message)) : String(message));
  const log = (message) => emit({ type: 'log', message: safeCallText(message) });
  let call = null;
  const logFor = (c, message) => { if (call === c) log(message); };
  const stopCall = (c, reason) => (call === c ? stop(reason) : Promise.resolve());
  const isLive = (c) => !!c && call === c && c.inCall === true && !c.stopping;
  const pairingUnavailable = () => ({ status: 409, error: 'not-in-call' });
  grants?.subscribe((event, sessionId) => {
    const c = call;
    if (c?.sessionId !== sessionId) return;
    if (event.type === 'pairing-clear') {
      c.delivery?.finish(false);
      c.displayedCodeId = null;
      send(c, { type: 'pairing-clear' });
      emit(outgoing({ type: 'grant-updated', state: 'code-cleared', generation: callCount }));
      return;
    }
    if (isLive(c)) {
      if (event.state === 'granted') queueSpeech(c, `This call is elevated, scope ${event.scope}.`);
      if (['revoked', 'expired'].includes(event.state)) queueSpeech(c, 'Elevated access has ended.');
    }
    emit(outgoing({ ...event, generation: callCount }));
  });

  async function requestPairing(email, scope) {
    const c = call;
    if (!grants || !isLive(c)) return pairingUnavailable();
    if (!c.displayReady) return { status: 409, error: 'display-unavailable' };
    if (c.delivery) return { status: 409, error: 'busy' };
    const { status, error, code, codeId } = await grants.requestCode(email, { ...pairingContext(c), scope });
    if (!code) return { status, error };
    if (!isLive(c) || !grants.isPending(codeId)) return pairingUnavailable();
    const displayed = c.displayReady && await new Promise((resolve) => {
      const timer = clock.setTimeout(() => c.delivery.finish(false), 5000);
      c.delivery = { codeId, finish(ok) {
        clock.clearTimeout(timer);
        c.delivery = null;
        if (ok) c.displayedCodeId = codeId;
        resolve(ok);
      } };
      if (!send(c, { type: 'pairing-code', code, code_id: codeId })) c.delivery.finish(false);
    });
    if (!isLive(c)) return pairingUnavailable();
    if (!displayed || !c.displayReady || !grants.isPending(codeId)) {
      grants.discardCode(codeId);
      return { status: 409, error: 'display-unavailable' };
    }
    emit(outgoing({ type: 'grant-updated', state: 'code-issued', generation: callCount }));
    return { status };
  }

  function pairingContext({ sessionId, linkHash, projectId, inCall }) {
    return { sessionId, linkHash, projectId, inCall };
  }
  function verifyPairing(email, code) {
    const c = call;
    if (!grants || !isLive(c)) return pairingUnavailable();
    if (c.delivery) return { status: 409, error: 'busy' };
    const presence = c.presence;
    return grants.verifyCode(email, { ...pairingContext(c), isLive: () => isLive(c) && c.presence === presence, code });
  }
  function revokeGrant(email, grantId) {
    return grants && isLive(call) ? grants.revoke(email, { grantId }) : pairingUnavailable();
  }
  function grantStatus(email) {
    const c = call;
    if (!grants || !isLive(c)) return { grant: null, pending: false, can_verify: false, scheduled: false, display_ready: false };
    const status = grants.status(pairingContext(c), email);
    return { ...status, display_ready: c.displayReady,
      ...(!c.displayedCodeId ? { pending: false, can_verify: false } : {}) };
  }

  function send(c, message) {
    if (call !== c || c.exited) return false;
    const line = JSON.stringify(message);
    if (Buffer.byteLength(line) > MAX_OUT) { log('dropped oversize outgoing line'); return false; }
    try { c.child.stdin.write(`${line}\n`); return true; }
    catch (error) {
      log(message.type.startsWith('pairing-') ? 'pairing delivery failed' : `child write failed: ${error.message}`);
      return false;
    }
  }

  function killGroup(c, signal) {
    if (c.exited) return;
    if (!c.child.pid) return c.child.kill?.(signal); // a VM call has no process group; kill ends the VM
    try { process.kill(-c.child.pid, signal); }
    catch (error) { if (error.code !== 'ESRCH') logFor(c, `group ${signal} failed: ${error.message}`); }
  }

  async function stop(reason = 'requested') {
    const c = call;
    if (!c) return;
    if (c.stopping) return c.stopping;
    c.inCall = false;
    cancelWatch(c);
    c.closed = true;
    grants?.endCall(c.sessionId, reason);
    c.lookupTurn?.controller.abort();
    for (const turn of c.turns) clock.clearTimeout(turn.timer);
    if (c.listen === 'audio') log(`stt pending=${c.requests.size} dropped=${c.dropped}`);
    c.parts.clear();
    for (const controller of c.requests) controller.abort();
    c.requests.clear();
    c.generation++;
    notes?.closeIntake();
    c.queue.length = 0;
    c.typed?.clear();
    clock.clearTimeout(c.limitTimer);
    clock.clearTimeout(c.captionTimer);
    for (const resolve of c.waiters.values()) resolve('cancelled');
    c.waiters.clear();
    c.stopping = (async () => {
      log(`stopping: ${reason}`);
      const endingShares = shares && (async () => {
        try { await shares.endCall(); }
        catch (error) { logFor(c, `shares end failed: ${error.message}`); }
      })();
      if (actions) await Promise.resolve().then(() => actions.endCall()).catch((error) => logFor(c, `actions end failed: ${error.message}`));
      if (c.meetingId) {
        try { meetings.finish(c.meetingId, meetingOutcomes()); }
        catch { logFor(c, 'meeting record could not be ended'); }
      }
      notes?.endCall(); // after the proposals expired above, so their notes hear it
      // not awaited: a slow CFactory must not keep the bot in the call; the manager holds its slot until the stop is confirmed
      if (investigations) Promise.resolve().then(() => investigations.endCall()).catch((error) => logFor(c, `investigations end failed: ${error.message}`));
      if (endingShares) await endingShares;
      send(c, { type: 'leave' });
      let timer = clock.setTimeout(() => killGroup(c, 'SIGTERM'), 10000);
      let force = clock.setTimeout(() => killGroup(c, 'SIGKILL'), 15000);
      await c.exit;
      clock.clearTimeout(timer);
      clock.clearTimeout(force);
      if (call === c) call = null;
      emit({ type: 'state', state: 'stopped' });
      current.clear();
      if (c.binding) emit({ type: 'ended' }); // the project's event streams close on this
    })();
    return c.stopping;
  }

  function speak(c, seq, wav, watch) {
    if (call !== c || c.stopping) return Promise.resolve('cancelled');
    return new Promise((resolve) => {
      if (watch) c.watchPlayback = seq;
      c.waiters.set(seq, resolve);
      if (!send(c, { type: 'speak', seq, wav: wav.toString('base64') })) {
        c.waiters.delete(seq);
        resolve('failed');
      }
    });
  }

  async function say(c, text, generation = c.generation, { cancelled = () => false, watch, aborted } = {}) {
    if (call !== c || c.generation !== generation || c.stopping || cancelled()) return 'cancelled';
    const sentences = toSpeech(text);
    if (!sentences.length) return 'cancelled';
    const synthesise = (sentence) => Promise.resolve().then(() => c.tts.say(sentence))
      .catch((error) => ({ error }));
    let next = synthesise(sentences[0]);
    let result = 'cancelled';
    for (let i = 0; i < sentences.length; i++) {
      const { wav, voice, error } = await (aborted ? Promise.race([next, aborted]) : next);
      if (call !== c || c.generation !== generation || c.stopping || cancelled()) return 'cancelled'; // cut before the next sentence
      if (error) { log(`tts failed: ${error.message}`); if (c.seq === 0) emit({ type: 'greeting', result: 'failed' }); return 'failed'; }
      if (voice !== c.voice) { c.voice = voice; emit({ type: 'voice', voice }); }
      next = i + 1 < sentences.length ? synthesise(sentences[i + 1]) : null;
      const acknowledgement = await speak(c, c.seq++, wav, watch);
      result = ['done', 'cancelled', 'failed'].includes(acknowledgement) ? acknowledgement : 'failed';
    }
    return result;
  }

  function queueSpeech(c, text, generation = c.generation, options) {
    if (call === c && !c.closed && !c.speaking) {
      c.speaking = true;
      emit({ type: 'bot-speech', state: 'speaking' });
    }
    const playing = c.speech.then(() => say(c, text, generation, options));
    const tail = c.speech = playing.catch((error) => {
      logFor(c, `speech failed: ${error.message}`);
      return 'failed';
    });
    tail.then((result) => {
      if (c.speech !== tail || !c.speaking || call !== c || c.closed) return;
      c.speaking = false;
      emit({ type: 'bot-speech', state: 'idle', result });
    });
    return playing;
  }

  async function snapshot(c) {
    if (c.snapshot && now() - c.fetchedAt < 60000) return c.snapshot;
    const raw = await c.view.snapshot();
    const items = raw.items;
    c.snapshot = { items, counts: summarise(items), unknown: items.filter((item) => item.state === 'unknown'),
      fetched_at: raw.fetched_at, newest_update: raw.newest_update, truncated: raw.truncated };
    c.fetchedAt = now();
    return c.snapshot;
  }

  async function standupView(c) {
    if (c.standup && now() - c.standupAt < 60000) return c.standup;
    c.standup = buildStandup(await c.view.standupData());
    c.standupAt = now();
    return c.standup;
  }

  function notifyMeeting() {
    for (const fn of meetingListeners) fn();
  }

  function typedResult(c, question, generation, state, fields = {}) {
    if (call !== c || c.closed || c.generation !== generation || c.typed?.get(question.requester)?.id !== question.id) return;
    Object.assign(c.typed.get(question.requester), fields, { state });
    notifyMeeting();
  }

  function askMeeting(id, email, text) {
    const c = call;
    if (!c || c.meetingId !== id || !c.inCall || c.closed) return { error: 'stale-meeting' };
    const requester = email.toLowerCase();
    const previous = c.typed.get(requester);
    if (previous && ['queued', 'working'].includes(previous.state)) return { error: 'question-pending' };
    if (c.queue.length >= 2 || (!previous && c.typed.size >= 100)) return { error: 'queue-full' };
    const clean = redactor.toModel(c.maskLink(text));
    const entry = { id: randomUUID(), text: clean, state: 'queued' };
    c.typed.set(requester, entry);
    c.queue.push({ id: entry.id, kind: 'question', text: clean, requester, arrivedAt: now() });
    notifyMeeting();
    drain(c);
    return { id: entry.id, state: 'queued' };
  }

  function meetingOutcomes() {
    return [...actionEvents.values(), ...shareEvents.values(), ...investigationEvents.values()].flatMap((event) => {
      for (const kind of ['action', 'share', 'investigation']) {
        const entry = event[kind];
        if (entry?.id && entry.state) return [{ kind, id: entry.id, state: entry.state }];
      }
      return [];
    });
  }

  function emitLimits(c) {
    if (call !== c) return;
    emit({ type: 'limits', budget_usd: budget, spent_usd: usd(c.lookupSpend), answer_seconds: ANSWER_MS / 1000,
      lookups_per_question: 8, exhausted: c.lookupSpend >= budget, github: repositoryName(c.project),
      ...(c.project?.bound ? { githubs: c.project.githubs.map((g) => `${g.owner}/${g.repo}`) } : {}) });
  }

  function announceProvider(choice) {
    emit({ type: 'provider', provider: choice.provider, model: choice.model });
  }

  // One line per provider turn with delivered references, without question, answer or tool contents.
  function recordLookup(c, question, { outcome, provider = 'anthropic', model = null, reads = [], rounds = 0, cost = null }) {
    const bind = c.binding ? { project_id: c.binding.projectId, repository_ids: c.binding.repositories.map((r) => r.id) } : {};
    Promise.resolve().then(() => record.append({ kind: 'lookup', question_id: question.id, ...bind, provider, model,
      reads: (question.requester ? [] : reads).map(({ tool, ref, ok, repo }) => ({ tool, ref, ok, ...(repo ? { repo } : {}) })),
      failed: reads.filter((r) => !r.ok).length, rounds, cost, outcome }))
      .catch((error) => logFor(c, `lookup record failed: ${error.message}`));
  }

  // #215: the last 3 spoken exchanges, in memory on this call only; typed turns neither read nor write them.
  const keep = (c, text) => c.maskLink(text).slice(0, 400); // mask before cutting
  function remember(c, question, text) {
    const asked = keep(c, question);
    const answer = text !== undefined && !containsSpokenCredential(text, redactor) ? keep(c, text) : '[not kept]';
    c.memory = [...c.memory.filter((entry) => entry.question !== asked), { question: asked, answer }].slice(-3);
  }

  async function lookupAnswer(c, question, generation, choices) {
    const stale = () => c.generation !== generation || c.stopping;
    const deadline = question.arrivedAt + ANSWER_MS;
    const privateTurn = !!question.requester;
    const privateReply = (response, state) => typedResult(c, question, generation, state, {
      answer: c.maskLink(response.text), ...(response.sources?.length ? { sources: response.sources } : {}),
    });
    const others = () => c.memory.filter((entry) => entry.question !== keep(c, question.text));
    let answered;
    if (!stale() && now() >= deadline) {
      recordLookup(c, question, { outcome: 'timeout', provider: choices[0].provider });
      if (privateTurn) privateReply({ text: SORRY }, 'failed');
      else { remember(c, question.text); await queueSpeech(c, SORRY, generation); }
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const ctx = { project: c.project, ...(c.lookups ? { lookups: c.lookups } : {}), deadline, controller, signal,
      tools: [...FACTORY, ...(c.project?.github || c.project?.githubs?.length ? GITHUB : []),
        ...(c.project?.jira?.projects?.length ? JIRA : [])],
      rounds: 0, roundLimited: false, commit: null, reads: [] };
    const token = endpoint.register(ctx);
    c.lookupTurn = ctx;
    if (stale()) controller.abort();
    let expired = false;
    const aborted = new Promise((_, reject) => {
      const fail = () => reject(new Error('aborted'));
      if (signal.aborted) fail(); else signal.addEventListener('abort', fail, { once: true });
    });
    const cue = (text) => {
      if (!privateTurn && !signal.aborted) queueSpeech(c, text, generation, {
        cancelled: () => signal.aborted, aborted: aborted.catch((error) => ({ error })),
      });
    };
    const timers = [
      clock.setTimeout(() => cue('One moment.'), 3000),
      clock.setTimeout(() => cue('Still looking.'), 25000),
      clock.setTimeout(() => { expired = true; controller.abort(); }, Math.max(0, deadline - now())),
    ];
    const attributed = !privateTurn && (c.providerSelection || !!question.providerRequest);
    const responses = [];
    let interrupted = false;
    try {
      const snap = await Promise.race([aborted, snapshot(c)]);
      for (const choice of choices) {
        if (signal.aborted || stale()) break;
        const { provider } = choice;
        const approved = projectProviders(scope, c.projectId).find((config) => sameProvider(config, choice));
        if (!approved || (provider !== 'anthropic' && !remote[provider])) {
          recordLookup(c, question, { outcome: 'provider-unavailable', provider, model: choice.model });
          responses.push({ provider, model: choice.model, text: NO_PROVIDER, ...(privateTurn ? { failed: true } : {}) });
          continue;
        }
        if (c.lookupSpend >= budget) {
          recordLookup(c, question, { outcome: 'budget-skipped', provider });
          responses.push({ provider, model: choice.model, text: 'The call has reached its answer budget.', ...(privateTurn ? { failed: true } : {}) });
          break;
        }
        if (attributed) announceProvider(choice);
        const beforeReads = ctx.reads.length;
        const beforeRounds = ctx.rounds;
        ctx.roundLimited = false;
        let text, outcome, note = '', cost = null, model = choice.model === 'default' ? null : choice.model;
        try {
          if (provider === 'anthropic') checkClaudeModel(approved);
          const remaining = usd(budget - c.lookupSpend);
          const history = privateTurn ? [] : question.providerRequest?.secondOpinion ? others() : c.memory;
          const params = { deadline, question: question.text, signal, ...(privateTurn ? { privateTurn: true } : {}),
            ...(history.length ? { history } : {}) };
          // Stop must release the queue even if the provider ignores cancellation.
          const result = await Promise.race([aborted, provider !== 'anthropic'
            ? remote[provider](approved, snap, { ...params, onCost: (amount) => { cost = amount; }, lookup: {
              tools: endpoint.toolsFor(token), budgetUsd: remaining,
              remaining: () => endpoint.remaining(token), call: (name, args) => endpoint.call(token, name, args),
            } })
            : brain.turn(snap, { ...params, ...(model ? { model } : {}),
              lookup: { url: lookupUrl, token, tools: ctx.tools, budgetUsd: remaining } })]);
          cost = result.cost ?? cost;
          if (typeof result.model === 'string') model = redactor.toModel(result.model);
          if (signal.aborted) throw new Error('aborted');
          const answerReads = ctx.reads.slice(beforeReads).filter((read) => read.ok);
          const checked = checkFactsDetailed(redactor.toModel(result.text), snap, {
            dedupeRefusals: c.listen === 'platform', repo: repositoryName(c.project)?.toLowerCase() ?? null,
            ...(c.project?.bound ? { repos: c.project.githubs.map((g) => `${g.owner}/${g.repo}`) } : {}),
            files: answerReads.flatMap((read) => read.files ?? []),
            jiraBound: !!c.project?.jira, jiraListed: answerReads.some((read) => read.tool === 'jira_list'),
            evidence: answerReads.filter((read) => read.evidence).flatMap((read) => read.evidence) });
          text = checked.text;
          // added after the spoken cut, or the cut would drop it
          if (answerReads.some((read) => read.partial)) note = PARTIAL_DIFF;
          outcome = checked.cut || ctx.roundLimited || note ? 'answered-partial' : 'answered';
          answered ??= text;
        } catch (error) {
          cost = error.cost ?? cost;
          if (typeof error.model === 'string') model = redactor.toModel(error.model);
          outcome = expired || error.message === 'brain-timeout' ? 'timeout' : signal.aborted ? 'aborted'
            : error.message === 'provider-error' ? 'provider-error' : 'error';
          text = outcome === 'provider-error' ? "The model isn't available right now."
            : attributed && error.message === 'budget-exceeded' ? "There isn't enough answer budget left for that question." : SORRY;
          if (!privateTurn && outcome !== 'aborted' && !stale()) log(`brain failed: ${expired ? 'brain-timeout' : error.message}${error.detail ? ` (${error.detail})` : ''}`);
        }
        if (!Number.isFinite(cost) || cost < 0) cost = null;
        c.lookupSpend += cost ?? (provider === 'anthropic' ? 0.25 : 0);
        const reads = ctx.reads.slice(beforeReads);
        recordLookup(c, question, { outcome, provider, model, reads, rounds: ctx.rounds - beforeRounds, cost });
        emitLimits(c);
        if (outcome !== 'aborted' && !stale()) responses.push({ provider, model, text, note, snapshot: snap, sources: sourcesOf(reads), ...(privateTurn && !outcome.startsWith('answered') ? { failed: true } : {}) });
      }
    } catch (error) {
      const outcome = expired ? 'timeout' : signal.aborted ? 'aborted' : 'error';
      recordLookup(c, question, { outcome, provider: choices[0].provider });
      if (outcome !== 'aborted' && !stale()) {
        if (!privateTurn) log(`source failed: ${expired || error?.message === 'source-timeout' ? 'source-timeout' : 'source-error'}`);
        responses.push({ provider: choices[0].provider, text: SORRY, ...(privateTurn ? { failed: true } : {}) });
      }
    } finally {
      for (const timer of timers) clock.clearTimeout(timer);
      interrupted = signal.aborted && !expired;
      endpoint.revoke(token);
      c.lookupTurn = null;
    }
    if (stale()) return;
    if (privateTurn) {
      const result = responses[0];
      privateReply(result ? { ...result, text: result.text + (result.note ?? '') } : { text: SORRY }, !result || interrupted || result.failed ? 'failed' : 'answered');
      return;
    }
    if (!interrupted) {
      remember(c, question.text, answered);
      for (const { provider, model, text, note = '', ...response } of responses) {
        if (stale()) return;
        const brief = choices.length > 1 ? firstSentences(text, 2) : text;
        if (response.snapshot || attributed) emit({ type: 'answer', text: brief + note, ...response, ...(attributed ? { provider, model } : {}) });
        const speech = spoken(brief, !!c.project?.jira) + note;
        await queueSpeech(c, attributed ? `${providerName(provider)}: ${speech}` : speech, generation);
      }
    }
    if (!stale() && choices.some((choice) => !sameProvider(choice, c.provider))) announceProvider(c.provider);
  }

  async function answer(c, question, generation) {
    if (question.requester) {
      if (lookupsOn) return lookupAnswer(c, question, generation, [c.provider]);
      const deadline = question.arrivedAt + ANSWER_MS;
      try {
        if (now() >= deadline) throw Error('timeout');
        const snap = await snapshot(c);
        if (now() >= deadline || c.closed) throw Error('timeout');
        const result = await brain.turn(snap, { deadline, question: question.text, privateTurn: true });
        if (now() >= deadline) throw Error('timeout');
        const text = c.maskLink(checkFacts(redactor.toModel(result.text), snap));
        typedResult(c, question, generation, 'answered', { answer: text });
      } catch { typedResult(c, question, generation, 'failed', { answer: SORRY }); }
      return;
    }
    if (question.kind === 'question') {
      const request = !lookupsOn && question.providerRequest?.provider === 'anthropic' ? undefined : question.providerRequest;
      const available = c.providerChoices.filter((choice) =>
        projectProviders(scope, c.projectId).some((config) => sameProvider(config, choice)));
      let choices = [c.provider];
      const unavailable = (text, provider) => {
        if (record) recordLookup(c, question, { outcome: 'provider-unavailable', provider });
        emit({ type: 'answer', text });
        // A bare second opinion asks nothing new: adding it would replace the answered entry.
        const asked = redactor.toModel(request.text.trim());
        if (lookupsOn && asked) remember(c, asked);
        return queueSpeech(c, text, generation);
      };
      if (request?.secondOpinion) {
        const other = available.find(({ provider }) => provider !== c.provider.provider);
        if (!lookupsOn || !other || !available.some((choice) => sameProvider(choice, c.provider))) return unavailable(
          'A second answer provider is not available for this project.', c.provider.provider);
        choices.push(other);
      } else if (request) {
        choices = available.filter(({ provider }) => provider === request.provider);
        if (!choices.length || !lookupsOn) return unavailable(NO_PROVIDER, request.provider);
        choices = [choices.find((choice) => sameProvider(choice, c.provider)) ?? choices[0]];
      }
      const text = request ? redactor.toModel(request.text.trim()) || (request.secondOpinion ? c.lastQuestion : '') : question.text;
      if (!text) { await queueSpeech(c, 'What question would you like me to answer?', generation); return; }
      c.lastQuestion = text;
      if (lookupsOn) {
        if (c.lookupSpend < budget) return lookupAnswer(c, { ...question, text }, generation, choices);
        recordLookup(c, question, { outcome: 'budget-skipped', provider: choices[0].provider });
        if (request || c.providerSelection) {
          await queueSpeech(c, 'The call has reached its answer budget.', generation);
          return;
        }
      }
    }
    const timer = clock.setTimeout(() => { queueSpeech(c, 'One moment.', generation); }, 3000);
    const standup = question.kind === 'standup' || question.kind === 'next';
    let snap;
    const board = standup && typeof c.view.standupData === 'function';
    try { snap = await (board ? standupView(c) : snapshot(c)); }
    catch (error) {
      clock.clearTimeout(timer);
      if (c.generation !== generation || c.stopping) return;
      log(`source failed: ${error?.message === 'source-timeout' ? 'source-timeout' : 'source-error'}`);
      await queueSpeech(c, SORRY, generation);
      return;
    }
    if (c.generation !== generation || c.stopping) { clock.clearTimeout(timer); return; }
    if (standup) {
      clock.clearTimeout(timer);
      const text = !board ? speakSnapshot(question.kind, snap, redactor)
        : question.kind === 'next' ? speakNextCards(snap, redactor) : speakStandupHeadline(snap, redactor);
      emit({ type: 'answer', text, ...(board ? { counts: snap.counts } : { snapshot: snap }) });
      await queueSpeech(c, text, generation);
      return;
    }
    let text;
    try {
      const result = await brain.turn(snap, { deadline: now() + 55000,
        ...(question.kind === 'question' ? { question: question.text } : {}) });
      text = checkFacts(redactor.toModel(result.text), snap, { dedupeRefusals: c.listen === 'platform' });
    } catch (error) {
      if (c.generation === generation && !c.stopping) log(`brain failed: ${error.message}`);
      text = SORRY;
    } finally { clock.clearTimeout(timer); }
    if (c.generation !== generation || c.stopping) return;
    emit({ type: 'answer', text, snapshot: snap });
    await queueSpeech(c, text, generation);
  }

  async function requestAction(c, item, generation) {
    let text, result;
    try {
      if (item.kind === 'stop') {
        if (!actions) {
          result = { status: 403, text: "Stopping work isn't available here." };
          text = result.text;
        } else {
          const callGeneration = callCount;
          const snap = await c.view.snapshot();
          if (call !== c || c.generation !== generation || c.stopping) return;
          result = await actions.submit({ action: 'stop_stage', args: item.target }, item.speaker, {
            generation: callGeneration, snapshotKeys: new Set(snap.items.map(item => item.id)),
            defaultRepositoryOnly: false, stageStop: true,
          });
          text = result.text;
        }
      } else if (replaces(item.kind)) {
        const { slot, card_key, body, change } = item.target;
        const { none, handled, proposal, option } = item.kind === 'comment'
          ? { none: "Comments aren't available here.", handled: 'comment', option: { comment: true }, proposal: { action: 'comment_card', args: { card_key, body } } }
          : { none: "Changing a plan isn't available here.", handled: 'change', option: { planChange: true }, proposal: { action: 'revise_plan', args: { card_key, change } } };
        if (!actions) text = none;
        else {
          const callGeneration = callCount;
          const snap = await c.view.snapshot();
          if (call !== c || c.generation !== generation || c.stopping) return;
          // #217: one pending comment or plan change per spoken request. Requests run one at a time, so the earlier submit has returned.
          const earlier = c.comments?.get(slot);
          if (earlier && !await actions.withdraw(earlier)) text = `The earlier ${handled} was already handled, so I did not queue another.`;
          else {
            c.comments?.delete(slot);
            result = await actions.submit(proposal, item.speaker, {
              generation: callGeneration, snapshotKeys: new Set(snap.items.map(item => item.id)),
              defaultRepositoryOnly: false, ...option,
            });
            if (result.action) {
              // a later caption was refused or asks again, and that is said, while this submit ran: withdraw it silently
              if (c.latestComments?.get(slot)?.takesBack && await actions.withdraw(result.action.id)) return;
              (c.comments ??= new Map()).set(slot, result.action.id);
            }
            text = result.text;
          }
        }
      } else {
        result = item.desktop ? await desktop.request(item.text, c.child.desktop_id, await snapshot(c), c.projectCall) // this call, so a later call cannot take the proposal
          : await actions.request(item.text, item.speaker, { captionsMode: c.listen === 'platform' });
        if (result.question) return answer(c, { ...item, kind: 'question' }, generation);
        text = result.text;
      }
    }
    catch (error) {
      if (c.generation === generation && !c.stopping) log(`action failed: ${error.message}`);
      text = "Sorry, I can't do that right now.";
    }
    if (c.generation !== generation || c.stopping) return;
    if (!item.desktop && result?.status >= 400) logFor(c, `action refused (${result.status}): ${text}`);
    await queueSpeech(c, text, generation);
  }

  async function requestNote(c, item, generation) {
    const stale = () => c.generation !== generation || c.stopping || call !== c;
    let text;
    try {
      const snap = await snapshot(c);
      if (stale()) return;
      const raw = await brain.note(snap, { request: item.text, deadline: now() + 55000 });
      if (stale()) return;
      if (raw?.note === 'none') return answer(c, { ...item, kind: 'question' }, generation);
      const result = notes.note(raw, { snapshotKeys: new Set(snap.items.map((i) => i.id)), speaker: item.speaker, generation: callCount });
      if (result.dropped) return;
      text = result.text;
    } catch (error) {
      if (stale()) return;
      log(`note failed: ${String(error?.message).split(':')[0].slice(0, 40)}`);
      text = "Sorry, I couldn't note that.";
    }
    await queueSpeech(c, text, generation);
  }

  async function requestShare(c, item, generation) {
    let result;
    try { result = shares ? await shares.request(item.target ?? item.text, item.speaker) : { status: 403, text: 'Sharing is turned off here.' }; }
    catch (error) {
      if (c.generation === generation && !c.stopping) log(`share failed: ${error.message}`);
      result = { status: 500, text: "Sorry, I can't do that right now." };
    }
    if (c.generation !== generation || c.stopping || result.superseded) return;
    if (result.share) c.shares.add(result.share.id);
    if (result.status === 403 || result.text.startsWith("I can't share the board right now: ") || item.target?.view === 'card' && result.status !== 202) {
      emit({ type: 'share-unavailable', share: { ...(item.target?.view === 'card' ? { view: 'card' } : {}), reason: result.text.replace(/^I can't share (?:the board|a card) right now: /, '').replace(/\.$/, '') } });
    }
    await queueSpeech(c, result.text, generation);
  }

  async function requestInvestigation(c, item, generation) {
    let result;
    try { result = investigations ? await investigations.request(item.text, item.speaker, c.showLog, { captionsMode: c.listen === 'platform' }) : { text: 'Investigations are turned off here.' }; }
    catch (error) {
      if (c.generation === generation && !c.stopping) log(`investigation failed: ${error.message}`);
      result = { text: "Sorry, I can't do that right now." };
    }
    if (c.generation !== generation || c.stopping) return;
    if (result.investigation) c.investigations.add(result.investigation.id);
    await queueSpeech(c, result.text, generation);
  }

  function drain(c) {
    if (c.working || !c.queue.length || c.stopping) return;
    c.working = true;
    const question = c.queue.shift();
    c.runningBatch = question.batch;
    c.workingShareSlot = question.target?.slot;
    const generation = c.generation;
    if (question.requester) typedResult(c, question, generation, 'working');
    (question.kind === 'plan-change-clarify' ? queueSpeech(c, 'Please name the card and the change, for example: ask for a change to the plan for FCT-12: add a rollback step.', generation)
      : question.kind === 'comment-clarify' ? queueSpeech(c, 'Please name the card, for example: comment on FCT-12: the build is red.', generation)
      : question.kind === 'stop-clarify' ? queueSpeech(c, 'Please name one stage and one card, for example: stop the tests on FCT-12.', generation)
      : question.kind === 'share-clarify' ? queueSpeech(c, 'Please name one card to share, for example FCT-12.', generation) : question.kind === 'share' ? requestShare(c, question, generation) : question.kind === 'investigate' ? requestInvestigation(c, question, generation) : ['action', 'stop', 'comment', 'plan-change'].includes(question.kind) ? requestAction(c, question, generation) : question.kind === 'notes' ? queueSpeech(c, notes.headline(), generation) : question.kind === 'note' ? requestNote(c, question, generation) : answer(c, question, generation)).catch((error) => {
      if (question.requester) typedResult(c, question, generation, 'failed', { answer: SORRY });
      else logFor(c, `answer failed: ${error.message}`);
    }).finally(() => {
      c.working = false;
      c.workingShareSlot = undefined;
      drain(c);
    });
  }

  // One immutable origin per live presence and retained project, shared by caption edits and audio chunks.
  function watchOrigin(c) {
    if (!scope?.test_watch_enabled || !isLive(c) || c.watchClosed || !c.binding || !c.view?.lookupCard) return null;
    const projectId = c.binding.projectId;
    if (projectId !== c.projectId) return null;
    if (!c.origin || c.origin.presence !== c.presence || c.origin.generation !== c.generation) {
      c.origin = { sessionId: c.sessionId, projectId, presence: c.presence, generation: c.generation, view: c.view };
    }
    return c.origin;
  }

  function retireWatch(c, watch) {
    if (!watch || c.watch !== watch) return;
    c.watch = null;
    clock.clearTimeout(watch.timer);
    watch.controller.abort();
  }

  function cancelWatch(c) {
    retireWatch(c, c.watch);
    if (c.waiters.has(c.watchPlayback)) send(c, { type: 'cancel' });
    c.watchPlayback = null;
  }

  function requestWatch(c, { origin, key }) {
    if (c.watch && c.watch.origin !== watchOrigin(c)) cancelWatch(c);
    if (!origin || watchOrigin(c) !== origin) return;
    if (c.watch) {
      if (c.watch.key !== key) c.watch.speak('Already watching another card.');
      return;
    }
    const watch = c.watch = { origin, key, controller: new AbortController(), timer: null };
    const cancelled = () => {
      if (c.watch !== watch) return true;
      if (watchOrigin(c) === origin) return false;
      cancelWatch(c);
      return true;
    };
    watch.speak = (text) => queueSpeech(c, text, origin.generation, { cancelled, watch });
    let established = false;
    async function read() {
      if (cancelled()) return;
      let message;
      try {
        const card = await origin.view.lookupCard(key, watch.controller.signal);
        if (cancelled()) return;
        if (card?.card_key !== key) throw new Error('card-out-of-scope');
        established = true;
        const raw = card.stage_runs?.test?.status;
        const status = typeof raw === 'string' && raw.trim().toLowerCase();
        if (['passed', 'failed', 'done', 'error', 'failure'].includes(status)) {
          message = `The recorded test status for ${key} is ${status}.`;
        }
      } catch (error) {
        if (cancelled()) return;
        if (!established) message = 'The test status is unavailable.';
        else if (['card-out-of-scope', 'source-error: repository-missing'].includes(error?.message)) {
          retireWatch(c, watch);
          return;
        }
      }
      if (message) {
        try { await watch.speak(message); }
        finally { retireWatch(c, watch); }
      } else if (!cancelled()) watch.timer = clock.setTimeout(read, 15000);
    }
    read();
  }

  function addressed(c, item) {
    if (c.stopping) return;
    // #132: a credential split by line breaks or spaces passes toModel, so the request is refused and its text dropped
    // The card keys are rebuilt from the heard words, so they are checked too.
    const refused = [item.text, item.key, item.target?.card_key].some(value => typeof value === 'string' && containsSpokenCredential(value, redactor));
    if (item.kind === 'watch' && !refused) {
      requestWatch(c, item);
      return;
    }
    if (item.kind === 'leave') {
      c.watchClosed = true;
      retireWatch(c, c.watch);
    }
    // A label is a short string or a number: anything else, and one that holds a credential, is dropped whole.
    const label = value => (typeof value === 'string' || typeof value === 'number'
      ? String(value).length > 256 || containsSpokenCredential(String(value), redactor) : value && typeof value === 'object')
      ? '[redacted]' : redactor.toModel(value);
    const question = { ...item, id: label(item.id), text: refused ? '[redacted]' : redactor.toModel(item.text), speaker: label(item.speaker) };
    if (refused) delete question.providerRequest;
    question.desktop = !!desktop && !['share', 'share-clarify', 'investigate', 'stop', 'stop-clarify', 'note', 'notes', 'next'].includes(question.kind) && /^(?:open|click|type|scroll|share|screenshot|take a screenshot)\b/i.test(question.text);
    if (question.desktop) question.kind = 'action';
    // no write path here: 1b behaviour
    if (question.kind === 'action' && !actions && !question.desktop) question.kind = 'question';
    if (lookupsOn) question.arrivedAt = now();
    // #62: one caption block can hold several requests; its scan calls back synchronously, and those form a batch
    if (c.batch?.id !== item.id) {
      const batch = c.batch = { id: item.id, queued: 0 };
      queueMicrotask(() => { if (c.batch === batch) c.batch = null; });
    }
    question.batch = c.batch;
    // #217, #218: a newer caption of the same comment or plan change takes the queued one's place, or drops it when refused.
    // One that lost its text (a clarify in the same slot) takes the earlier request back too.
    let queued = -1;
    const slotted = (entry) => replaces(entry.kind) || ['comment-clarify', 'plan-change-clarify'].includes(entry.kind) && !!entry.target;
    if (slotted(question)) {
      question.takesBack = refused || !replaces(question.kind);
      (c.latestComments ??= new Map()).set(question.target.slot, question);
      queued = c.queue.findIndex(entry => slotted(entry) && entry.target.slot === question.target.slot);
      if (question.takesBack) {
        if (refused && queued >= 0) c.queue.splice(queued, 1);
        const earlier = c.comments?.get(question.target.slot);
        c.comments?.delete(question.target.slot);
        // an already handled one stays known, so a later caption does not queue a second one
        if (earlier) void actions.withdraw(earlier).then(gone => { if (!gone) c.comments.set(question.target.slot, earlier); }).catch(() => {});
      }
    }
    emit({ type: 'question', id: question.id, speaker: question.speaker, text: question.text, kind: question.kind });
    if (refused && question.kind !== 'leave') { // leave is still obeyed: its text is not used
      if (c.refusing) return; // one spoken refusal at a time, however many refused requests arrive
      c.refusing = true;
      emit({ type: 'answer', text: CREDENTIAL_REFUSED });
      void queueSpeech(c, CREDENTIAL_REFUSED).catch(() => {}).finally(() => { c.refusing = false; });
      return;
    }
    if (question.target?.view === 'card' && c.workingShareSlot === question.target.slot) {
      // Resolve immediately: a corrected caption can supersede a read still in flight.
      void requestShare(c, question, c.generation).catch(() => {});
      return;
    }
    if (question.kind === 'leave') {
      c.lookupTurn?.controller.abort();
      c.generation++;
      c.queue.length = 0;
      send(c, { type: 'cancel' });
      for (const resolve of c.waiters.values()) resolve('cancelled');
      c.waiters.clear();
      c.speech = Promise.resolve();
      notes?.closeIntake();
      const withNotes = !!notes?.count();
      const timer = clock.setTimeout(() => stopCall(c, 'asked'), withNotes ? 15000 : 5000);
      queueSpeech(c, withNotes ? `${notes.headline()} Leaving now.` : 'Leaving now.').finally(() => { clock.clearTimeout(timer); stopCall(c, 'asked'); });
    } else if (queued >= 0) c.queue[queued] = question;
    // #217, #218: a request that is pending or being submitted must not keep its cut text because a limit dropped the newer one
    else if (replaces(question.kind) && (c.comments?.has(question.target.slot) || c.workingShareSlot === question.target.slot)) { c.queue.push(question); drain(c); }
    else if (question.batch.queued >= 4) log('dropped question: batch full');
    else if (!question.batch.queued && c.working && c.queue.length >= 2) log('dropped question: queue full');
    else {
      // a newer question replaces the lookup that is still running (it records 'aborted' and says nothing), unless both came in one batch
      if (['question', 'standup', 'next'].includes(question.kind) && c.runningBatch !== question.batch) c.lookupTurn?.controller.abort();
      question.batch.queued++;
      c.queue.push(question); drain(c);
    }
  }

  // #185/#190: captured speech text is redacted before the cut
  const captured = (text) => containsSpokenCredential(text, redactor) ? '[redacted]' : redactor.toModel(text).slice(0, 300);

  function settle(c) {
    while (!c.closed && c.turns[0]?.quiet && c.turns[0].segments.every((s) => s.done)) {
      const turn = c.turns.shift();
      const text = turn.segments.sort((a, b) => a.seg - b.seg).map((s) => s.text).filter(Boolean).join(' ').trim();
      if (text) {
        logFor(c, `turn ms=${now() - turn.lastPiece} segments=${turn.segments.length}`);
        const id = `audio-${turn.segments[0].seg}`;
        c.lastAddressed = null;
        c.hearing.heard({ id, speaker: 'Participant', text, final: true, source: 'audio', settled: true, origin: turn.origin });
        // #185: a settled block dispatches synchronously, so lastAddressed is this turn's; redacted before the cut
        if (c.capture) emit({ type: 'heard', id, addressed: c.lastAddressed === id, text: captured(text) });
      }
    }
  }

  function armQuiet(c, turn = c.turn) {
    clock.clearTimeout(turn.timer);
    turn.timer = clock.setTimeout(() => {
      for (const [seg, pending] of c.parts) {
        if (pending.turn !== turn) continue;
        pending.segment.done = true; c.parts.delete(seg); c.seen.add(seg); c.dropped++;
      }
      turn.quiet = true;
      if (c.turn === turn) c.turn = null;
      settle(c);
    }, 1000);
  }

  function audio(c, msg) {
    if (c.closed || c.listen !== 'audio') return;
    if (!Number.isInteger(msg.seg) || msg.seg < 0 || !Number.isInteger(msg.i) || !Number.isInteger(msg.n) ||
      msg.n < 1 || msg.n > 26 || msg.i < 0 || msg.i >= msg.n || !Number.isFinite(msg.at) || !Number.isFinite(msg.end) ||
      msg.end < msg.at || msg.end - msg.at > 25000 || typeof msg.stream !== 'string' || msg.stream.length > 128 ||
      typeof msg.data !== 'string' || msg.data.length > 43692 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(msg.data)) {
      c.dropped++; return;
    }
    const bytes = Buffer.from(msg.data, 'base64');
    if (!bytes.length || bytes.length > 32768 || bytes.length % 2 || bytes.toString('base64') !== msg.data) { c.dropped++; return; }
    if (c.seen.has(msg.seg)) { c.dropped++; return; }
    const origin = watchOrigin(c);
    let part = c.parts.get(msg.seg);
    if (part && part.turn.origin !== origin) { c.dropped++; return; }
    if (!part) {
      if (msg.i !== 0 || c.parts.size >= 2) { c.dropped++; return; }
      if (!c.turn || c.turn.origin !== origin) {
        c.turn = { origin, segments: [], quiet: false, timer: null, lastPiece: now() };
        c.turns.push(c.turn);
      }
      const segment = { seg: msg.seg, done: false, text: '' };
      part = { n: msg.n, at: msg.at, end: msg.end, stream: msg.stream, chunks: [], bytes: 0, segment, turn: c.turn };
      c.parts.set(msg.seg, part);
      c.turn.segments.push(segment);
    }
    if (msg.n !== part.n || msg.at !== part.at || msg.end !== part.end || msg.stream !== part.stream || msg.i !== part.chunks.length ||
      part.bytes + bytes.length > 800000) { c.dropped++; return; }
    part.chunks.push(bytes); part.bytes += bytes.length;
    part.turn.lastPiece = now();
    armQuiet(c, part.turn);
    if (part.chunks.length !== part.n) return;
    c.parts.delete(msg.seg); c.seen.add(msg.seg);
    if (c.requests.size >= 2) { part.segment.done = true; c.dropped++;
      emit({ type: 'hearing', state: c.noticeFailed ? 'notice-failed' : 'own', dropped: c.dropped }); settle(c); return; }
    const segment = part.segment;
    const controller = new AbortController();
    c.requests.add(controller);
    const started = now();
    Promise.resolve().then(() => c.closed ? { text: '' } : c.stt.transcribe(Buffer.concat(part.chunks), c.language, { signal: controller.signal }))
      .then((result) => { if (!c.closed) segment.text = result.text; }, (error) => {
        if (!c.closed) logFor(c, `stt failed: ${Number.isInteger(error?.status) ? error.status : 502}`);
      }).finally(() => { logFor(c, `stt ms=${now() - started} bytes=${part.bytes}`); c.requests.delete(controller); segment.done = true; settle(c); });
  }

  // #56: the greeting, once per call; in Meet captions mode it waits for the bot's "captions on"
  function greet(c) {
    if (c.greeted) return;
    c.greeted = true;
    const provider = c.providerSelection ? ` ${providerName(c.provider.provider)} is answering.` : '';
    queueSpeech(c, `Factory here${c.binding ? `, for ${c.binding.name}` : ''}.${provider} Say 'Hey Factory' and your question.`);
  }
  // #56: times and counts only, never caption text
  function captionSeen(c) {
    if (!c.firstCaption) { c.firstCaption = true; logFor(c, `first caption ms=${now() - c.inCallAt}`); }
    c.captionLines++;
    c.captionTimer ||= clock.setTimeout(() => {
      c.captionTimer = null;
      logFor(c, `captions heard ms=${now() - c.inCallAt} lines=${c.captionLines}`);
      c.captionLines = 0;
    }, 5000);
  }

  function incoming(c, line) {
    if (call !== c || c.stopping) return;
    let msg;
    try { msg = JSON.parse(line); }
    catch { log('dropped malformed child line'); return; }
    if (!msg || typeof msg !== 'object') { log('dropped malformed child line'); return; }
    if (msg.type === 'state' && ['joining', 'lobby', 'in-call', 'left', 'removed', 'error'].includes(msg.state)) {
      const wasInCall = c.inCall;
      c.inCall = msg.state === 'in-call';
      if (wasInCall && !c.inCall) {
        c.presence++;
        cancelWatch(c);
        grants?.endCall(c.sessionId, msg.state);
      }
      emit({ type: 'state', state: msg.state, ...(msg.code ? { code: safeCallText(msg.code) } : {}) });
      if (c.inCall) { c.inCallAt = now(); if (!c.holdGreeting) greet(c); }
      if (['left', 'removed', 'error'].includes(msg.state)) stop(msg.state);
    } else if (msg.type === 'pairing-display' && typeof msg.ready === 'boolean') {
      if (c.displayReady === msg.ready) return;
      c.displayReady = msg.ready;
      if (!msg.ready) {
        c.delivery?.finish(false);
        grants?.discardCode(c.displayedCodeId);
      }
      emit(outgoing({ type: 'grant-updated', state: 'display-changed', generation: callCount }));
    } else if (msg.type === 'pairing-result' && c.delivery && msg.code_id === c.delivery.codeId) {
      c.delivery.finish(msg.displayed === true);
    } else if (msg.type === 'heard' && c.listen === 'platform' && (typeof msg.id === 'string' || typeof msg.id === 'number') && typeof msg.text === 'string') {
      if (c.holdGreeting && c.inCall) captionSeen(c);
      c.hearing.heard({ id: msg.id, speaker: msg.speaker, text: msg.text, origin: watchOrigin(c) });
    } else if (msg.type === 'captions' && c.holdGreeting && c.inCall && typeof msg.on === 'boolean') {
      logFor(c, `captions ${msg.on ? 'on' : 'off'} ms=${now() - c.inCallAt}`);
      emit({ type: 'hearing', state: msg.on ? 'captions' : 'captions-off', ...(!sttConfigured ? { notConfigured: true } : {}) });
      if (msg.on) greet(c);
    } else if (msg.type === 'audio') audio(c, msg);
    else if (msg.type === 'speech' && c.listen === 'audio' && typeof msg.stream === 'string' && msg.stream.length <= 128) {
      if (c.turn) armQuiet(c);
    }
    else if (msg.type === 'hearing' && (msg.state === 'notice-failed' || (c.listen === 'audio' && ['own', 'no-audio'].includes(msg.state)))) {
      if (msg.state === 'notice-failed') c.noticeFailed = true;
      emit({ type: 'hearing', state: msg.state === 'own' && c.noticeFailed ? 'notice-failed' : msg.state,
        ...(c.listen === 'audio' ? { dropped: c.dropped } : { listen: c.listen }) });
    }
    else if (msg.type === 'roster' && c.listen === 'audio' && Number.isInteger(msg.count) && msg.count >= 0) {
      c.roster = { count: msg.count, ...(msg.count === 1 && typeof msg.name === 'string' ? { name: msg.name } : {}) };
      emit({ type: 'roster', ...c.roster });
    } else if (msg.type === 'mic' && typeof msg.muted === 'boolean') emit({ type: 'mic', muted: msg.muted });
    else if (msg.type === 'spoke' && Number.isInteger(msg.seq)) {
      const resolve = c.waiters.get(msg.seq);
      if (resolve) { c.waiters.delete(msg.seq); resolve(msg.result); }
      if (msg.seq === 0) emit({ type: 'greeting', result: ['done', 'cancelled', 'failed'].includes(msg.result) ? msg.result : 'failed' });
    } else if (msg.type === 'join-failure') {
      // fixed values only, so the line is safe to log in audio mode too
      const { code, reason, attempt, of, retrying } = msg;
      if (!c.inCall && JOIN_CODES.includes(code) && JOIN_REASONS.includes(reason) && Number.isInteger(attempt) && Number.isInteger(of) &&
        attempt >= 1 && attempt <= of && of <= 3 && typeof retrying === 'boolean' && (!retrying || attempt < of)) {
        log(`join failed (attempt ${attempt}/${of}${retrying ? ', retrying' : ''}): ${code}, ${reason}`);
      } else log('dropped malformed join-failure');
    } else if (msg.type === 'log') log(c.listen === 'audio' ? `child log: ${Buffer.byteLength(String(msg.message || ''))} bytes` : msg.message);
    else log('dropped unknown child message');
  }

  async function start(link, { listen: override, binding = null, view = null, choice } = {}) {
    if (call) throw new Error('busy');
    const providerChoices = projectProviders(scope, binding?.projectId).map(({ provider, model }) => ({ provider, model }));
    const provider = choice ? providerChoices.find((option) => sameProvider(option, choice)) :
      providerChoices.find((option) => sameProvider(option, CLAUDE)) ?? providerChoices[0];
    if (!provider || (provider.provider !== 'anthropic' && (!remote[provider.provider] || !lookupsOn))) throw new Error('provider-unavailable');
    const providerSelection = providerChoices.length > 1 || !sameProvider(provider, CLAUDE);
    const platform = platformOf(link) ?? 'teams';
    const selected = resolveListen({ listen: override === undefined ? listen : override, platform, sttConfigured });
    const whisperLanguage = toWhisperLanguage(language);
    if (!whisperLanguage) throw new Error('unsupported-language');
    const client = selected === 'audio' ? (stt || createStt({ url: sttUrl, secretFile: sttSecretFile })) : null;
    const choices = avatar === 'random' ? Object.keys(portraits).filter((id) => portraits[id].anchors) : avatar;
    const resolvedAvatar = Array.isArray(choices) ? choices[Math.floor(random() * choices.length)] : choices;
    const env = { ...process.env };
    delete env.RFACTORY_AVATAR;
    // #207: the bot needs no source credential
    if (source.kind === 'github' && scope?.source?.token_env) delete env[scope.source.token_env];
    if (resolvedAvatar) env.RFACTORY_AVATAR = resolvedAvatar;
    env.RFACTORY_LISTEN = selected;
    env.RFACTORY_LANGUAGE = language;
    const child = spawn(botCmd[0], botCmd.slice(1), { stdio: ['pipe', 'pipe', 'pipe'], detached: true, env });
    const callTts = resolvedAvatar?.startsWith('m') ? maleTts : tts;
    let exit;
    const exited = new Promise((resolve) => { exit = resolve; });
    // #52: the whole call reads through its project's view
    const target = binding ? { binding, view } : undefined;
    const own = binding && lookupsOn ? lookupsFor(binding) : null;
    const c = { binding, view: binding ? view : source, provider, providerChoices, providerSelection, lastQuestion: '', memory: [],
      sessionId: randomUUID(), linkHash: hashLink(link), projectId: binding ? binding.projectId : null,
      maskLink: (text) => link.startsWith('https://') ? text.replaceAll(link, '[redacted]') : text,
      project: binding && project ? { repositoryId: project.repositoryId, github: own?.githubs.length === 1 ? own.githubs[0] : null,
        githubs: own?.githubs ?? [], jira: own?.jira ?? null, bound: true } : project,
      lookups: own?.lookups ?? null,
      projectCall: target ?? null, // what the desktop routes may do, and read
      child, exit: exited, exited: false, stopping: null, generation: 0, seq: 0,
      waiters: new Map(), queue: [], working: false, speech: Promise.resolve(), speaking: false, snapshot: null, fetchedAt: 0, standup: null, standupAt: 0,
      tts: callTts, voice: callTts.voice, shares: new Set(), investigations: new Set(), announced: new Set(), showLog: false, listen: selected, language: whisperLanguage,
      stt: client, parts: new Map(), seen: new Set(), requests: new Set(), dropped: 0, closed: false,
      // #185/#190: per-project, default-off capture of audio turns and settled caption blocks, for test projects
      capture: !!binding && scope?.projects?.allow?.find((p) => p.id === binding.projectId)?.hearing_capture === true, lastAddressed: null,
      turn: null, turns: [], noticeFailed: false, roster: { count: 0 }, inCall: false, presence: 0,
      displayReady: false, delivery: null, displayedCodeId: null,
      holdGreeting: selected === 'platform' && platform === 'meet', greeted: false, inCallAt: 0, firstCaption: false, captionLines: 0, captionTimer: null, lookupTurn: null, lookupSpend: 0, batch: null, runningBatch: null };
    call = c;
    child.on('error', (error) => { logFor(c, `child failed: ${error.message}`); stopCall(c, 'child error'); });
    child.on('close', () => {
      c.exited = true;
      exit();
      if (!c.stopping) stopCall(c, 'child exited');
    });
    child.stdin.on('error', (error) => logFor(c, `child stdin failed: ${error.message}`));
    child.stderr.on('data', (data) => logFor(c, child.safeStderr || selected !== 'audio' ? data.toString() : `child stderr: ${data.length} bytes`));
    try {
      c.hearing = createHearing({ onCardCorrection: (slot) => {
        c.queue = c.queue.filter((item) => item.target?.slot !== slot);
        shares?.invalidateCard?.(slot);
      }, quietMs, clock, captionsMode: selected === 'platform', recoverCaptionMoves: platform === 'meet',
        testWatch: scope?.test_watch_enabled === true, stageStop: scope?.stage_stop_enabled === true,
        selfNames: SELF_NAMES, onAddressed: (item) => { c.lastAddressed = item.id; addressed(c, item); }, notes: !!notes,
        // #234: say so when the words after "Hey Factory" were lost, but never over a person, an answer or a goodbye
        onLoneWake: ({ cancelled }) => {
          if (call !== c || c.stopping || c.speaking) return;
          const busy = () => cancelled() || c.working || c.turns.length > 0;
          if (!busy()) queueSpeech(c, "Yes? I didn't catch the rest.", c.generation, { cancelled: busy });
        },
        // #190: one event per settle of a woken caption block; a quiet timer can fire after the call stops
        onScan: selected === 'platform' ? (scan) => {
          if (!c.capture || c.stopping || c.closed) return;
          const text = captured(scan.text);
          emit({ type: 'heard', id: `caption-${captured(String(scan.id)).slice(0, 64)}`, text, addressed: scan.dispatched,
            remainders: scan.remainders.map((r) => text === '[redacted]' ? text : captured(r)) });
        } : undefined });
      c.limitTimer = clock.setTimeout(() => stopCall(c, '60-minute limit'), 60 * 60 * 1000);
      let buffer = '', skipping = false;
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk) => {
        buffer += chunk;
        let end;
        while ((end = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, end);
          buffer = buffer.slice(end + 1);
          if (skipping) { skipping = false; continue; }
          if (Buffer.byteLength(line) > MAX_IN) logFor(c, 'dropped oversize child line');
          else incoming(c, line);
        }
        if (Buffer.byteLength(buffer) > MAX_IN) { buffer = ''; skipping = true; logFor(c, 'dropped oversize child line'); }
      });
      current.clear();
      actionEvents.clear();
      shareEvents.clear();
      investigationEvents.clear();
      // startCall sets its generation synchronously; the returned promise only expires old pending items
      const generation = ++callCount;
      bound = !!binding;
      if (actions) Promise.resolve(actions.startCall(generation, { ...target,
        grantCtx: { sessionId: c.sessionId, linkHash: c.linkHash, projectId: c.projectId, isLive: () => isLive(c) } })).catch((error) => logFor(c, `actions start failed: ${error.message}`));
      // a VM call (runner given) shares through its desktop; the VM's id is known once spawn has created it
      const shareDesktop = runner ? createShareDesktop({ runner, desktopId: () => c.child.desktop_id, clock }) : null;
      c.showLog = !!(shares && shareDesktop); // the log can only be shown through a share on this call's desktop
      if (meetings && binding && scope?.meeting_workspaces?.members[binding.projectId]) {
        try {
          meetings.start(c.sessionId, binding.projectId);
          c.meetingId = c.sessionId;
          c.typed = new Map();
        }
        catch { logFor(c, 'meeting workspace could not be saved'); }
      }
      notes?.startCall(generation, { ...(c.meetingId ? { meetingId: c.meetingId } : {}), project: binding ? { id: binding.projectId, name: binding.name, repositories: binding.repositories } : null,
        writable: !!(actions && (!binding || binding.writable)) });
      if (investigations) Promise.resolve(investigations.startCall(generation, { ...target, isLive: () => isLive(c),
        ...(binding ? { grantCtx: { sessionId: c.sessionId, linkHash: c.linkHash, projectId: c.projectId, isLive: () => isLive(c) } } : {}) })).catch((error) => logFor(c, `investigations start failed: ${error.message}`));
      if (shares) Promise.resolve(shares.startCall(generation, { desktop: shareDesktop, ...target })).catch((error) => logFor(c, `shares start failed: ${error.message}`));
      if (binding) emit({ type: 'project', id: binding.projectId, name: binding.name, repositories: binding.repositories });
      emit({ type: 'voice', voice: c.voice });
      emit({ type: 'hearing', state: selected === 'audio' ? 'own' : c.holdGreeting ? 'captions-off' : 'captions',
        ...(selected === 'platform' && !sttConfigured ? { notConfigured: true } : {}) });
      emit({ type: 'state', state: 'joining' });
      if (lookupsOn) emitLimits(c);
      if (providerSelection) announceProvider(provider);
      child.acceptStartup?.(generation, platform);
      child.stdin.write(`${link}\n`);
      if (c.meetingId && platform === 'meet') {
        send(c, { type: 'meeting-workspace', url: scope.meeting_workspaces.origin + '/meetings/' + c.meetingId });
      }
      return generation;
    } catch (error) { // a call that cannot be set up is torn down; its slot is free once its child has gone
      killGroup(c, 'SIGKILL');
      await stop('start failed');
      throw error;
    }
  }

  return { get running() { return !!call; }, get generation() { return callCount; },
    requestPairing, verifyPairing, revokeGrant, grantStatus,
    askMeeting,
    subscribeMeeting(fn) { meetingListeners.add(fn); return () => meetingListeners.delete(fn); },
    meetingState(id, email) {
      if (!call || call.meetingId !== id) return null;
      const state = call.closed ? current.get('state')?.state : call.inCall ? 'in-call' : 'joining';
      return { state: state === 'in-call' ? state : 'joining', closing: call.closed,
        hearing: current.get('hearing')?.state ?? null, outcomes: meetingOutcomes(),
        question: call.typed.get(typeof email === 'string' ? email.toLowerCase() : '') };
    },
    get project() { return call?.binding ? { id: call.binding.projectId, name: call.binding.name } : null; },
    get projectCall() { return call?.projectCall ?? null; }, config: { listen, sttConfigured }, start, stop, current: () => [...current.values(), ...actionEvents.values(), ...shareEvents.values(), ...investigationEvents.values()],
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); } };
}

module.exports = { createCallManager, spoken };
