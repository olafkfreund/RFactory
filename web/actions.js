'use strict';

const { randomUUID } = require('node:crypto');
const { hasAllowedFields, validate, previewableText, hashPayload, canonical } = require('@rfactory/core/src/actions/allowlist.js');
const { mayCreateDescriptionIssue, deriveEffects, describe, cardWriteNeedsElevation, stopInProgress, cardBusy, DESCRIPTION_CONFLICT, DESCRIPTION_UNCONFIRMED, COMMENT_UNCONFIRMED, PLAN_UNCONFIRMED, revisedDescription } = require('@rfactory/core/src/actions/effects.js');
const { parseIssueRef } = require('@rfactory/core/src/sources/cfactory.js');
const { agreedCardDescription, closeEvidence } = require('@rfactory/core/src/notes.js');
const { validateSourceOp } = require('@rfactory/core/src/sinks/source-write.js');
const { CARD_KEY } = require('./reads.js');
const { UUID } = require('./meetings.js');

const LIMIT = 10;
const UNSAFE_DISPLAY = /[\p{Cf}\p{Cc}\p{Zl}\p{Zp}]/u;
const PENDING_LIMIT = 5;
const AGREED_HISTORY_LIMIT = 100;
const LIFETIME = 10 * 60 * 1000;
const ELEVATED_ACTIONS = new Set(['code_card', 'run_card', 'delete_card']);
const busy = (key) => `${key} has a stage running or queued. Nothing was deleted.`;
const ELEVATED_SCOPE = 'branch-write';
const NEEDS_ELEVATION = 'Needs elevation: active branch-write grant required.';
const DESTINATION_CHANGED = 'The issue or repository destination could not be verified. Make a fresh proposal.';
const FINAL = new Set(['done', 'done (started)', 'done, start failed', 'already done', 'failed', 'uncertain']);
const reply = (status, text, action) => ({ status, text, ...(action ? { action } : {}) });
const STOP_CHANGED = 'That run has changed or finished. Nothing was stopped.';
const STOP_IN_PROGRESS = 'A stop is still in progress on that stage, or has only just finished. Try again shortly.';
const STOP_CONFIRM_INTERVAL = 10000;
const STOP_CONFIRM_READS = 12;
const STOP_ACCEPTED = new Map([
  ['upstream_stop_unsupported', 'PFactory cannot interrupt a running plan.'],
  ['no_upstream_id', 'CFactory has no upstream task to stop for it.'],
  ['upstream_not_running', 'The service did not find the run.'],
  ['upstream_unconfirmed', 'The service did not confirm the stop.'],
]);
const STOP_REFUSED = new Map([
  ['run_not_found', STOP_CHANGED], ['already_terminal', STOP_CHANGED], ['revision_mismatch', STOP_CHANGED],
  ['stop_in_progress', 'A stop is already in progress for that run.'], ['not_stoppable', 'That run cannot be stopped.'],
  ['upstream_refused', 'The service refused the stop. Nothing was stopped. Check the board.'],
]);
const NO_STOP_TOOL = 'CFactory cannot stop a stage here. Nothing was sent.';
// #218
const PLAN_CHANGED = 'The plan or the card changed, or could not be read. Nothing was sent. Please ask again.';
const PLAN_MOVED = 'The plan or the card has changed. Please ask again.';
const NO_WAITING_PLAN = (key) => `There is no plan waiting for approval on ${key}.`;
const PLAN_REFUSED = new Map([
  ['not_waiting', NO_WAITING_PLAN], ['already_terminal', NO_WAITING_PLAN],
  ...['run_not_found', 'revision_mismatch', 'version_mismatch', 'description_conflict'].map((reason) => [reason, () => PLAN_MOVED]),
  ['stop_in_progress', (key) => `The planning of ${key} is being stopped.`],
  ['revise_in_progress', (key) => `Another change to the plan of ${key} is running. Try again shortly.`],
  ['no_upstream_id', (key) => `CFactory does not know which PFactory plan belongs to ${key}.`],
  ['plan_unreadable', (key) => `CFactory could not read the plan of ${key} from PFactory.`],
  ['blank_description', (key) => `The new text of ${key} would be empty.`],
  ['pfactory_too_old', () => 'This PFactory cannot change a plan safely. It needs an update.'],
]);
const planRefusal = (reason, key) => PLAN_REFUSED.get(reason)?.(key) ?? `The plan of ${key} cannot be changed.`;
const PLAN_TEXT_LIMIT = 20000;
// Revoke's stops: a later stage is held before an earlier one ends.
const REVOKE_ORDER = ['test', 'code', 'plan'];
const STAGE_SERVICE = { plan: 'pfactory', code: 'aifactory', test: 'tfactory' };
const STAGE_WORK = { plan: 'planning', code: 'build', test: 'tests' };

function stopIdentity(found, { card_key, stage }, defaultRepository) {
  const run = found.card?.stage_runs?.[stage];
  if (found.card?.card_key !== card_key || !run || typeof run !== 'object' || Array.isArray(run) ||
      run.service !== { plan: 'pfactory', code: 'aifactory', test: 'tfactory' }[stage]) return null;
  const { run_id, revision, repository_id, status } = run;
  const repository = found.repositoryId === undefined ? defaultRepository : found.repositoryId;
  if (!['queued', 'dispatched'].includes(status) || typeof run_id !== 'string' || !UUID.test(run_id) ||
      !Number.isSafeInteger(revision) || revision <= 0 || !Number.isInteger(repository_id) || repository_id !== repository) return null;
  return { run_id, revision, repository_id, status };
}

function stopConfirmationStatus(found, { card_key, args: { stage }, stop }, defaultRepository) {
  if (found?.inRepository !== true || found.card?.card_key !== card_key) return null;
  const repository = found.repositoryId === undefined ? defaultRepository : found.repositoryId;
  const run = found.card.stage_runs?.[stage];
  if (repository !== stop.repository_id || !run || typeof run !== 'object' || Array.isArray(run) ||
      run.repository_id !== stop.repository_id || run.service !== { plan: 'pfactory', code: 'aifactory', test: 'tfactory' }[stage] ||
      run.run_id !== stop.run_id) return null;
  return ['stopped', 'stopping'].includes(run.status) ? run.status : null;
}

function stopResult({ args, stop }, result) {
  const target = `${args.card_key}'s ${{ plan: 'planning', code: 'build', test: 'tests' }[args.stage]}`;
  const { outcome, reason } = result || {};
  const code = STOP_ACCEPTED.has(reason) || STOP_REFUSED.has(reason) ? reason : undefined;
  switch (outcome) {
    case 'refused':
      if (['proposal-expired', 'action-expired'].includes(reason))
        return { state: 'expired', status: 409, detail: 'This action has expired.' };
      return { state: outcome, status: 409, detail: STOP_REFUSED.get(reason) || 'That run cannot be stopped.', reason: code };
    case 'failed':
      return { state: outcome, status: 200,
        detail: `The stop of ${target} failed. ${result.detail === NO_STOP_TOOL ? NO_STOP_TOOL : 'Nothing was sent.'}` };
    case 'stopped':
      return { state: outcome, status: 200, reason: code, detail: `${target} was stopped. Later stages are held.` +
        (args.stage === 'plan' && stop?.status === 'dispatched' ? ' The plan may have been discarded.' : '') };
    case 'stop accepted': {
      const why = STOP_ACCEPTED.get(reason);
      return { state: outcome, status: 200, reason: code,
        detail: `The stop of ${target} was accepted, but it is not confirmed yet. ${why ? why + ' ' : ''}Later stages are held. Check the board.` };
    }
    default:
      return { state: 'uncertain', status: 200, detail: `I'm not sure the stop of ${target} went through; check the board.` };
  }
}

function reviseResult({ card_key: key }, result) {
  switch (result?.outcome) {
    case 'done': return { state: 'done', status: 200, detail: `The plan for ${key} was changed and made again. It waits for approval.` };
    case 'card only': return { state: 'done', status: 200,
      detail: `${key} has the new text, but its plan was approved or changed meanwhile and was left as it is. A build gets the card's new text.` };
    case 'refused': return { state: 'refused', status: 409, detail: `Nothing was changed. ${planRefusal(result.reason, key)}` };
    case 'failed': return { state: 'failed', status: 200, detail: result.detail || 'Nothing was sent.' };
    default: return { state: 'uncertain', status: 200, detail: result?.outcome === 'uncertain' && result.detail || PLAN_UNCONFIRMED };
  }
}

async function recoverActions(record, onRecovered) {
  for (const entry of record.unfinished()) {
    const item = { ...entry, state: 'uncertain', detail: entry.action === 'comment_card' ? COMMENT_UNCONFIRMED : entry.action === 'revise_plan' ? PLAN_UNCONFIRMED
      : entry.args?.description ? DESCRIPTION_UNCONFIRMED : 'The result could not be confirmed.' };
    await record.append(item);
    onRecovered?.(item);
  }
}

function actionVisible(item, email, mayViewJira) {
  return (!item.operation && item.origin !== 'approved_note') || item.meeting_id === null || (!!email && mayViewJira?.(item, email) === true);
}

function createActionManager({ readSource, writer, brain, record, redactor, clock = Date, scope, roles, enabled, rebind, grants = null, jiraFor = () => null, mayViewJira, displayName = () => null, closePulls = null, sourceWriter = null }) {
  const now = () => clock.now();
  const safe = (value) => redactor.logSafe(value);
  const listeners = new Set();
  const history = [];
  const pending = new Map();
  const stopConfirmations = new Set();
  const autoStop = scope?.elevated_builds_enabled === true && scope.stage_stop_enabled === true;
  const grantRuns = new Map(); // grant_id -> attempts that actions approved under it started; kept in memory only
  let generation;
  let historyGeneration;
  let callTarget;
  let budget = { used: 0 };
  let recovered = false;

  function emit(type, action, generation) {
    const event = { ...safe({ type, action }), generation };
    for (const fn of listeners) { try { fn(event); } catch { /* A closed subscriber cannot interrupt a write. */ } }
  }

  function checkElevation(ctx, expectedGrantId) {
    if (!grants || ctx?.isLive?.() !== true) return { ok: false, reason: 'no-grant' };
    const { sessionId, linkHash, projectId } = ctx;
    const result = grants.check({ sessionId, linkHash, projectId, scope: ELEVATED_SCOPE });
    if (!result.ok) return result;
    if (!result.grant?.grant_id || (expectedGrantId !== undefined && result.grant.grant_id !== expectedGrantId))
      return { ok: false, reason: 'grant-changed' };
    return result;
  }

  function elevationLost(entry) {
    return entry.requiresElevation && !checkElevation(entry.grantCtx, entry.payload.grant_id).ok;
  }

  // null when not applicable; pulls: null when the read failed
  async function linkedPulls(card) {
    if (!closePulls) return null;
    const issue = parseIssueRef(card?.issue_ref);
    if (issue?.project.toLowerCase() !== `${closePulls.owner}/${closePulls.repo}`.toLowerCase()) return null;
    let pulls = null;
    try { pulls = await closePulls.linkedPulls(Number(issue.number), AbortSignal.timeout(5000)); } catch { /* shown as not checked */ }
    return { ref: card.issue_ref, pulls };
  }

  function remember(item) {
    history.push(item);
    if (item.origin !== 'approved_note') return;
    const agreed = history.filter(row => row.origin === 'approved_note');
    if (agreed.length > AGREED_HISTORY_LIMIT) history.splice(history.indexOf(agreed[0]), 1);
  }

  function publishFinished(item, generation) {
    if (item.origin === 'approved_note' || generation === historyGeneration) remember(item);
    emit('action-updated', item, generation);
  }

  async function publishDenial(item, generation) {
    publishFinished(item, generation);
    try { await record.append(item); } catch { /* A failed audit write cannot restore authority. */ }
    return item;
  }

  async function finish(entry, state, extra = {}) {
    entry.state = state;
    if (entry.timer) (clock.clearTimeout || clearTimeout)(entry.timer);
    pending.delete(entry.payload.id);
    const item = safe({ ...entry.payload, hash: entry.hash, ...entry.decision, state, ...(entry.project_id ? { project_id: entry.project_id } : {}), ...extra });
    if (state === 'rejected') {
      try { await record.append(item); }
      finally {
        // The denial stands even when the caller must report a failed write.
        publishFinished(item, entry.generation);
      }
      return item;
    }
    if (item.origin === 'approved_note' && state === 'expired') return publishDenial(item, entry.generation);
    if (entry.requiresElevation && ['expired', 'refused'].includes(state) && extra.detail === NEEDS_ELEVATION) return publishDenial(item, entry.generation);
    await record.append(item);
    publishFinished(item, entry.generation);
    return item;
  }

  function confirmStop(entry, accepted) {
    const deadline = now() + (STOP_CONFIRM_READS + 1) * STOP_CONFIRM_INTERVAL;
    let timer, ended = false, reads = 0;
    const inactive = () => ended || generation !== entry.generation || now() > deadline;

    function end() {
      ended = true;
      stopConfirmations.delete(end);
      if (timer !== undefined) (clock.clearTimeout || clearTimeout)(timer);
    }

    function schedule() {
      if (inactive() || reads >= STOP_CONFIRM_READS) return end();
      timer = (clock.setTimeout || setTimeout)(() => tick().catch(end), STOP_CONFIRM_INTERVAL);
      timer.unref?.();
    }

    async function tick() {
      timer = undefined;
      if (inactive()) return end();
      reads++;
      let found;
      try { found = await entry.view.getCard(entry.payload.card_key); }
      catch { found = { error: true }; }
      if (inactive()) return end();
      if (found?.error) return schedule();
      const status = stopConfirmationStatus(found, entry.payload, scope.source.repository_id);
      if (status === 'stopping') return schedule();
      end();
      if (status !== 'stopped' || generation !== entry.generation) return;

      const { reason, ...previous } = accepted;
      const { detail } = stopResult(entry.payload, { outcome: 'stopped' });
      const item = safe({ ...previous, state: 'stopped', detail });
      await record.append(item);
      if (generation !== entry.generation) return;
      const index = history.findIndex(row => row.id === item.id);
      if (index !== -1) history[index] = item;
      emit('action-updated', item, entry.generation);
      if (generation === entry.generation)
        emit('action-result', { generation: entry.generation, text: item.detail }, entry.generation);
    }

    stopConfirmations.add(end);
    schedule();
  }

  function withinLifetime(entry) {
    return (entry.payload.origin === 'approved_note' || generation === entry.generation) && now() < Date.parse(entry.payload.expires_at) &&
      (!entry.agentLive || entry.agentLive());
  }

  function live(entry) {
    return withinLifetime(entry) && !elevationLost(entry);
  }

  async function expire(entry, extra = {}) {
    if (entry.state === 'pending') await finish(entry, 'expired', extra);
  }

  // What to do with one attempt now: its stop identity, null (nothing to stop) or 'unknown'.
  async function readAttempt({ view, card_key, stage, run_id, repository_id }) {
    let found;
    try { found = await view.getCard(card_key); } catch { return 'unknown'; }
    const run = found?.card?.stage_runs?.[stage];
    if (found?.error || found?.inRepository !== true || found.card?.card_key !== card_key || !run || typeof run !== 'object' ||
        Array.isArray(run) || typeof run.run_id !== 'string' || !UUID.test(run.run_id) || run.service !== STAGE_SERVICE[stage] ||
        run.repository_id !== repository_id) return 'unknown';
    if (run.run_id !== run_id || ['done', 'failed', 'stopped', 'stopping'].includes(run.status)) return null;
    return stopIdentity(found, { card_key, stage }, scope.source.repository_id) || 'unknown';
  }

  async function publishStop(item, row) {
    try { await record.append(row); } catch { /* The stop already happened; still report it. */ }
    publishFinished(row, item.generation);
    emit('action-result', { generation: item.generation, text: row.detail }, item.generation);
  }

  // No grant check, work limit or current-call read here: a revoked grant's stops must still go out.
  async function stopStarted(grant_id, item) {
    const { card_key, stage } = item;
    const rowFor = (text, fields) => safe({ id: randomUUID(), action: 'stop_stage', card_key: card_key || null,
      args: { card_key, ...(stage ? { stage } : {}) }, grant_id, effects: { startsWork: false, stages: [], github: false, text },
      proposed_by: 'Revoke', proposed_at: new Date(now()).toISOString(),
      ...(item.project_id ? { project_id: item.project_id } : {}), ...fields });
    if (!stage) {
      const detail = `Revoke could not tell whether work on ${card_key || 'a new card'} is still running. Check the board.`;
      return publishStop(item, rowFor(`Stop work on ${card_key || 'a new card'}.`, { state: 'uncertain', detail }));
    }
    const text = `Stop ${card_key}'s ${STAGE_WORK[stage]}.`;
    const failed = `Revoke could not stop ${card_key}'s ${STAGE_WORK[stage]}. Check the board.`;
    let attempt = await readAttempt(item);
    if (attempt === null) return;
    if (attempt === 'unknown') return publishStop(item, rowFor(text, { state: 'uncertain', detail: failed }));
    const row = rowFor(text, { stop: attempt, state: 'executing' });
    try { await record.append(row); } catch { /* Send anyway: a build left running is worse than a missing row. */ }
    let result, settled;
    for (let retried = false; ; retried = true) {
      const { run_id, revision, repository_id } = attempt;
      try { result = await writer.apply('stop_stage', { card_key, stage, run_id, revision, repository_id }); }
      catch { result = { outcome: 'uncertain' }; }
      if (result?.reason !== 'revision_mismatch' || retried) break;
      attempt = await readAttempt(item);
      if (attempt === null) { settled = { state: 'refused', detail: STOP_CHANGED }; break; }
      if (attempt === 'unknown') { result = { outcome: 'uncertain' }; break; }
    }
    if (!settled) {
      settled = stopResult({ ...row, stop: attempt }, result);
      if (!['stopped', 'stop accepted'].includes(settled.state)) settled = { ...settled, detail: failed };
    }
    const { state, detail, reason } = settled;
    const done = safe({ ...row, state, detail, ...(reason ? { reason } : {}) });
    await publishStop(item, done);
    if (state === 'stop accepted' && generation === item.generation)
      confirmStop({ view: item.view, generation: item.generation, payload: { ...row, stop: attempt } }, done);
  }

  // One grant's stops run one at a time, and a failure does not stop the next.
  function flushRevoked(held) {
    const rank = item => item.stage ? REVOKE_ORDER.indexOf(item.stage) : REVOKE_ORDER.length;
    for (const item of held.items.splice(0).sort((a, b) => rank(a) - rank(b))) {
      if (item.run_id) {
        if (held.seen.has(item.run_id)) continue;
        held.seen.add(item.run_id);
      }
      held.chain = held.chain.then(() => stopStarted(held.grant_id, item)).catch(() => {});
    }
  }

  function trackStarted(held, entry, started) {
    if (started === undefined) return;
    const from = { view: entry.view, generation: entry.generation, project_id: entry.payload.project_id ?? entry.project_id };
    if (started === null) held.items.push({ ...from, card_key: entry.payload.card_key });
    else for (const run of started.runs) held.items.push({ ...from, card_key: started.card_key, ...run });
    if (held.revoked) flushRevoked(held);
  }

  if (scope?.elevated_builds_enabled === true) grants?.subscribe((event, sessionId) => {
    if (event.type !== 'grant-updated') return;
    if (autoStop && event.state === 'granted')
      grantRuns.set(event.grant_id, { grant_id: event.grant_id, revoked: false, items: [], seen: new Set(), chain: Promise.resolve() });
    if (!['revoked', 'expired', 'ended'].includes(event.state)) return;
    const held = grantRuns.get(event.grant_id);
    grantRuns.delete(event.grant_id);
    if (held && event.state === 'revoked') {
      held.revoked = true;
      flushRevoked(held);
    }
    for (const entry of pending.values()) {
      if (entry.requiresElevation && (entry.grantCtx.sessionId === sessionId || entry.payload.grant_id === event.grant_id))
        expire(entry, { reason: 'grant-' + event.state, detail: NEEDS_ELEVATION }).catch(() => {});
    }
  });

  const description = (payload, effects, binding) => payload.source_kind ? effects.text : binding?.repositories.length > 1
    ? `${describe(payload, effects).slice(0, -1)} in ${payload.repository_path}.` : describe(payload, effects);

  async function request(text, speaker, { captionsMode = false } = {}) {
    if (!enabled || !scope.writes_enabled) return reply(403, 'Changes are turned off here.');
    if (generation === undefined) return reply(409, 'There is no call right now.');
    const callGeneration = generation;
    const target = callTarget;
    const source = target?.view || readSource;
    const repositories = target?.binding?.repositories;
    const snapshot = await source.snapshot();
    if (callGeneration !== generation) return reply(409, 'The call has ended.');
    const proposal = await brain.propose(snapshot, { deadline: now() + 55000, request: text,
      ...(repositories ? { repositories } : {}), captionsMode });
    if (callGeneration !== generation) return reply(409, 'The call has ended.');
    if (proposal.action === 'none') return { status: 200, question: true };
    return submit(proposal, speaker, { generation: callGeneration, snapshotKeys: new Set(snapshot.items.map((item) => item.id)),
      defaultRepositoryOnly: false });
  }

  async function submitAgent(name, project, callGeneration, proposal, viewOf) {
    const target = callTarget;
    const agentLive = () => callGeneration !== undefined && generation === callGeneration &&
      target?.binding?.projectId === project && target.grantCtx?.isLive() === true;
    if (!agentLive()) return reply(409, 'The call has ended.');
    if (proposal?.action === 'delete_card') return reply(400, "I can't do that."); // call speech only
    if (!hasAllowedFields(proposal, target.binding.repositories, scope.stage_stop_enabled === true)) return reply(400, "I can't do that.");
    if (Object.values(proposal.args).flat().some(value => typeof value === 'string' && UNSAFE_DISPLAY.test(value)))
      return reply(400, 'Invalid display character.');
    const view = viewOf(target.binding);
    let snapshotKeys;
    if (proposal.action !== 'create_card') {
      const key = proposal.args.card_key;
      if (typeof key !== 'string' || !CARD_KEY.test(key)) return reply(400, 'Invalid card key.');
      const snapshot = await view.snapshot();
      if (!agentLive()) return reply(409, 'The call has ended.');
      snapshotKeys = new Set(snapshot.items.map(item => item.id));
    }
    return submit(proposal, 'MCP: ' + name, { generation: callGeneration, snapshotKeys, view, agentLive,
      origin: Object.freeze({ kind: 'mcp', key_name: safe(name) }), defaultRepositoryOnly: false, stageStop: true });
  }

  // #218: { plan }, all that an approval is bound to, or { refusal } with the sentence that says why not
  async function planChange(view, found, { card_key, change }, project) {
    const refusal = (text, status = 409) => ({ refusal: reply(status, text) });
    const run = stopIdentity(found, { card_key, stage: 'plan' }, scope.source.repository_id);
    if (!run) return refusal(NO_WAITING_PLAN(card_key));
    let read = { unsupported: true };
    try {
      if (view.cardPlan) read = await view.cardPlan({ repository_id: run.repository_id, card_key, run_id: run.run_id });
    } catch { return refusal(`The plan of ${card_key} could not be read.`); }
    if (read.unsupported) return refusal('CFactory cannot change a plan here.');
    if (!read.revisable) return refusal(planRefusal(read.reason, card_key));
    const current = found.card.description ?? null;
    const issue_ref = found.card.issue_ref ?? null;
    if (read.revision !== run.revision || (read.card_description ?? null) !== current) return refusal(PLAN_MOVED);
    const issue = parseIssueRef(issue_ref);
    if (issue_ref !== null && (!issue || !previewableText(issue_ref, redactor) || (project && issue.project !== project))) return refusal("I can't do that.", 400);
    const text = read.plan.description;
    const description = revisedDescription(current, change);
    if (![current ?? '', description, text].every((value) => previewableText(value, redactor) && redactor.toModel(value) === value) || text.length > PLAN_TEXT_LIMIT)
      return refusal(`The text of ${card_key} or its plan has characters that cannot be shown safely, so it cannot be changed by voice.`);
    if (description.length > 4096) return refusal(`The text of ${card_key} would be longer than 4096 characters. Shorten it first.`);
    return { plan: { repository_id: run.repository_id, run_id: run.run_id, revision: run.revision, version: read.version,
      status: read.plan.status, text, card_description: current, issue_ref, description } };
  }

  async function submit(proposal, speaker, {
    generation: callGeneration, snapshotKeys, evidence = false, confirm, quiet = false, defaultRepositoryOnly = true, view, agentLive, origin,
    stageStop = false, comment = false, planChange: mayChangePlan = false,
  } = {}) {
    if (!enabled || !scope.writes_enabled) return reply(403, 'Changes are turned off here.');
    if (generation === undefined) return reply(409, 'There is no call right now.');
    if (callGeneration === undefined || callGeneration !== generation) return reply(409, 'The call has ended.');
    const target = callTarget;
    const source = view || target?.view || readSource;
    let repositories = target?.binding?.repositories;
    if (defaultRepositoryOnly) repositories = repositories?.filter((repo) => repo.id === scope.source.repository_id);
    const checked = validate(proposal, { scope, snapshotKeys, redactor, repositories,
      stageStop: stageStop === true && scope.stage_stop_enabled === true, comment, planChange: mayChangePlan,
      projectId: target?.binding?.projectId ?? target?.projectId }); // the call's project, never the proposal's
    if (!checked.ok) return reply(400, checked.reason);
    const { action, args } = checked.payload;
    const card_key = args.card_key || null;
    let requiresElevation = scope?.elevated_builds_enabled === true && ELEVATED_ACTIONS.has(action);
    const grantCtx = target?.grantCtx;
    const refuseElevation = async (reason) => {
      const projectId = target?.binding?.projectId ?? target?.projectId;
      const item = safe({ id: randomUUID(), action, args, card_key,
        effects: { startsWork: false, stages: [], github: false, text: 'Refused: needs branch-write elevation.' },
        ...(origin && { origin }), proposed_by: String(speaker || 'Unknown'), proposed_at: new Date(now()).toISOString(),
        state: 'refused', reason, detail: NEEDS_ELEVATION, ...(projectId ? { project_id: projectId } : {}) });
      await publishDenial(item, callGeneration);
      return reply(403, NEEDS_ELEVATION, item);
    };
    let grantId;
    if (requiresElevation) {
      const result = checkElevation(grantCtx);
      if (!result.ok) return refuseElevation(result.reason);
      grantId = result.grant.grant_id;
    }
    let before = null;
    let stop;
    let plan;
    let repositoryId = args.repository_id;
    if (card_key) {
      let found;
      try { found = await source.getCard(card_key); }
      catch (error) {
        if (args.description) return reply(409, DESCRIPTION_CONFLICT);
        throw error;
      }
      if (agentLive && !agentLive()) return reply(409, 'The call has ended.');
      if (requiresElevation) {
        const result = checkElevation(grantCtx, grantId);
        if (!result.ok) return refuseElevation(result.reason);
      }
      if (callGeneration !== generation) return reply(409, 'The call has ended.');
      if (args.description) {
        const card = found?.card;
        const issue = parseIssueRef(card?.issue_ref);
        const repository = repositories?.find(repo => repo.id === found?.repositoryId);
        if (found?.error || !found?.inRepository || card?.card_key !== card_key ||
            typeof card.updated_at !== 'string' || !Number.isFinite(Date.parse(card.updated_at)) ||
            !(card.description === null || previewableText(card.description, redactor)) ||
            !(card.issue_ref === null || (issue && previewableText(card.issue_ref, redactor) &&
              (!repositories || issue.project === repository?.path))))
          return reply(409, DESCRIPTION_CONFLICT);
      }
      if (found.error || !found.inRepository) return reply(400, "I can't do that.");
      before = found.card;
      if (repositories && !repositories.some((repo) => repo.id === found.repositoryId)) return reply(400, "I can't do that.");
      repositoryId = found.repositoryId;
      if (action === 'comment_card') {
        if (!before.issue_ref) return reply(409, `${card_key} has no linked issue, so there is nowhere to comment.`);
        const issue = parseIssueRef(before.issue_ref);
        if (!issue || !previewableText(before.issue_ref, redactor) ||
            (repositories && issue.project !== repositories.find(repo => repo.id === repositoryId)?.path)) return reply(400, "I can't do that.");
      }
      if (action === 'delete_card' && cardBusy(before)) return reply(409, busy(card_key));
      if (action === 'revise_plan') {
        const result = await planChange(source, found, args, repositories?.find(repo => repo.id === repositoryId)?.path);
        if (callGeneration !== generation) return reply(409, 'The call has ended.');
        if (result.refusal) return result.refusal;
        plan = result.plan;
      }
      if (action === 'stop_stage') {
        stop = stopIdentity(found, args, scope.source.repository_id);
        if (!stop) return reply(409, `Nothing is queued or running for that stage on ${card_key}.`);
      }
    }
    if (scope.stage_stop_enabled === true && stopInProgress(action, before)) return reply(409, STOP_IN_PROGRESS);
    let proof = null;
    if (evidence) {
      const linked = await linkedPulls(before);
      if (callGeneration !== generation) return reply(409, 'The call has ended.');
      proof = safe(closeEvidence(before, linked));
    }
    if (proof?.verdict === 'contradicted' && confirm !== hashPayload(proof)) {
      const text = proof.pull_request === 'not checked' ? 'The stage results contradict this.' : 'The stage or pull request results contradict this.';
      return { ...reply(409, text), contradicted: true,
        evidence: proof, evidence_hash: hashPayload(proof) };
    }
    let creationTarget;
    if (mayCreateDescriptionIssue(args, before)) {
      const id = repositoryId ?? scope.source.repository_id;
      try { creationTarget = await source.issueCreationTarget(id, before); } catch { /* unavailable destination */ }
      if (agentLive && !agentLive()) return reply(409, 'The call has ended.');
      if (!creationTarget || !previewableText(creationTarget.project, redactor) ||
          !previewableText(creationTarget.base_url, redactor) ||
          (repositories && creationTarget.project !== repositories.find(repo => repo.id === id)?.path))
        return reply(409, DESTINATION_CHANGED);
    }
    const effects = deriveEffects(action, args, before, creationTarget);
    if (args.agent && (!effects.stages.includes('code') || before?.stage_runs?.code?.status === 'dispatched'))
      return reply(409, `There is no new build on ${card_key} to choose an agent for.`);
    const repositoryPath = repositories?.find((repo) => repo.id === repositoryId).path;
    if (agentLive && (UNSAFE_DISPLAY.test(effects.text) || UNSAFE_DISPLAY.test(repositoryPath)))
      return reply(400, 'Invalid display character.');
    if (scope?.elevated_builds_enabled === true && cardWriteNeedsElevation(action, args, effects)) {
      const result = checkElevation(grantCtx);
      if (!result.ok) return refuseElevation(result.reason);
      requiresElevation = true;
      grantId = result.grant.grant_id;
    }
    const proposed_at = new Date(now()).toISOString();
    const safeArgs = structuredClone(args);
    if (safeArgs.acceptance_criteria) Object.freeze(safeArgs.acceptance_criteria);
    const payload = Object.freeze({ id: randomUUID(), action, ...(requiresElevation ? { grant_id: grantId } : {}), args: Object.freeze(safeArgs),
      effects: Object.freeze(structuredClone(effects)), card_key, card_updated_at: before?.updated_at || null,
      ...(stop ? { stop: Object.freeze(stop) } : {}),
      ...(plan ? { plan: Object.freeze(plan) } : {}),
      ...(creationTarget ? { issue_creation_target: Object.freeze({ ...creationTarget }),
        repository_id: repositoryId ?? scope.source.repository_id } : {}),
      ...(before && args.description ? { prior_description: before.description, issue_ref: before.issue_ref } : {}),
      ...(action === 'comment_card' ? { issue_ref: before.issue_ref, repository_id: repositoryId ?? scope.source.repository_id } : {}),
      ...(repositories ? { project_id: target.binding.projectId, repository_id: repositoryId,
        repository_path: repositoryPath } : {}),
      ...(origin && { origin }), proposed_by: safe(String(speaker || 'Unknown')), proposed_at,
      ...(proof ? { evidence: Object.freeze({ ...proof, stages: Object.freeze(proof.stages.map((stage) => Object.freeze(stage))) }) } : {}),
      expires_at: new Date(now() + LIFETIME).toISOString() });
    return enqueue(payload, callGeneration, { ...(requiresElevation ? { requiresElevation, grantCtx } : {}),
      ...(!repositories && target?.projectId ? { project_id: target.projectId } : {}),
      agentLive, quiet, view: source, binding: target?.binding });
  }

  function agreedRepository() {
    return enabled && scope.writes_enabled && scope.notes_enabled && scope.agreed_items_enabled === true
      ? scope.source.repository_id : null;
  }

  const agreedCardDetailsEnabled = () => scope.agreed_card_details_enabled === true && agreedRepository() != null;

  function agreedCardArgs(note, startedAt, repository) {
    const args = { title: note.text, status: 'backlog' };
    if (agreedCardDetailsEnabled()) args.description = agreedCardDescription(note, startedAt);
    const checked = validate({ action: 'create_card', args }, { scope, redactor, repositories: [repository] });
    return checked.ok ? checked.payload.args : null;
  }

  async function submitAgreedCard(note, email, { projectId, setId, meetingId, startedAt, sourceHash, sourceExpiresAt, current }) {
    const repositoryId = agreedRepository();
    const expires = Math.min(now() + LIFETIME, sourceExpiresAt);
    const authorized = caller => repositoryId != null && agreedRepository() === repositoryId && roles.has(caller, 'approver') &&
      current(caller) && now() < expires;
    const refuse = () => reply(409, 'This note cannot be proposed.');
    if (!authorized(email) || note.kind !== 'action' || !note.text?.trim()) return refuse();
    let binding;
    try { binding = await rebind(projectId); } catch { return refuse(); }
    const repository = binding?.repositories.find(repo => repo.id === repositoryId);
    if (!repository || !binding.writable || binding.projectId !== projectId || !authorized(email)) return refuse();
    const action = 'create_card';
    const args = agreedCardArgs(note, startedAt, repository);
    if (!args) return refuse();
    Object.freeze(args);
    const effects = deriveEffects(action, args, null);
    Object.freeze(effects.stages);
    const payload = Object.freeze({ id: randomUUID(), origin: 'approved_note', action, args, effects: Object.freeze(effects),
      project_id: projectId, repository_id: repositoryId, repository_path: repository.path, note_id: note.id,
      set_id: setId, meeting_id: meetingId ?? null, source_hash: sourceHash, proposed_by: email,
      proposed_at: new Date(now()).toISOString(), expires_at: new Date(expires).toISOString() });
    return enqueue(payload, undefined, { binding, authorized, current: () => authorized(email) });
  }

  function jiraProject(projectId) {
    if (!enabled || !scope.writes_enabled || !scope.notes_enabled || !projectId ||
        callTarget?.binding?.projectId !== projectId || !callTarget.binding.writable) return null;
    return jiraFor(projectId);
  }

  const cleanText = value => typeof value === 'string' && !!value.trim() &&
    !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value) && !/[^\s@]+@[^\s@]+/u.test(value) && safe(value) === value;

  async function submitJira(operation, note, email, { setId, projectId, meetingId, generation: callGeneration, current }) {
    const jira = jiraProject(projectId);
    const refused = () => reply(409, 'This note cannot be proposed to Jira.');
    if (!jira || !roles.has(email, 'approver') || !current() || callGeneration !== generation ||
        note.redacted || !cleanText(note.text) || note.text.includes('[redacted]')) return refused();
    const { destination } = jira;
    const reviewedDestination = canonical(destination);
    const args = { ...destination };
    if (operation === 'create') {
      if (note.kind !== 'action' || [...note.text].length > 200) return refused();
      args.summary = note.text;
    } else if (operation === 'transition') {
      const match = /^([A-Z][A-Z0-9_]{1,19}-[1-9]\d*) (?:is )?done[.!]?$/i.exec(note.text.trim());
      const key = match?.[1];
      if (!key || !key.startsWith(destination.project + '-') || [...note.cards, ...note.unknown_cards].some(k => k !== key)) return refused();
      let issue;
      try { issue = await jira.resolve(key); } catch { return refused(); }
      if (!issue || !Object.values(issue).every(cleanText)) return refused();
      Object.assign(args, issue);
    } else return refused();
    const effects = Object.freeze({ stages: Object.freeze([]), startsWork: false, github: false, jira: true,
      text: operation === 'create' ? `Create a Jira issue in ${args.project}.` : `Transition ${args.key} to ${args.destination_status}.` });
    const payload = Object.freeze({ id: randomUUID(), action: 'jira_' + operation, operation,
      args: Object.freeze(args), effects, project_id: projectId, note_id: note.id, set_id: setId, meeting_id: meetingId ?? null,
      generation: callGeneration, attribution_prefix: 'Approved in RFactory by ',
      attribution_placement: operation === 'create' ? 'description' : 'comment', proposed_by: email,
      proposed_at: new Date(now()).toISOString(), expires_at: new Date(now() + LIFETIME).toISOString() });
    const stillBound = () => current() && canonical(jiraProject(projectId)?.destination) === reviewedDestination;
    if (!visible(payload, email)) return refused();
    return enqueue(payload, callGeneration, { current: stillBound });
  }

  function preview(entry, email) {
    if (!entry.payload.operation) return { hash: entry.hash };
    if (!email || !visible(entry.payload, email) || !roles.has(email, 'approver')) return { hash: null };
    const name = displayName(email.toLowerCase());
    if (!cleanText(name)) return { hash: null };
    const attribution = entry.payload.attribution_prefix + name;
    if (safe(attribution) !== attribution) return { hash: null };
    return { attribution, hash: hashPayload({ proposal: entry.hash, email: email.toLowerCase(), attribution }) };
  }

  async function enqueue(payload, callGeneration, context) {
    for (const entry of [...pending.values()]) if (!live(entry)) await expire(entry);
    const agreed = payload.origin === 'approved_note';
    if (!agreed && (callGeneration !== generation || (context.agentLive && !context.agentLive()))) return reply(409, 'The call has ended.');
    if ([...pending.values()].filter(entry => (entry.payload.origin === 'approved_note') === agreed).length >= PENDING_LIMIT) return reply(409, 'There are already five actions waiting for approval.');
    if (context.agentLive && [...pending.values()].filter(entry => entry.agentLive).length >= 2)
      return reply(409, 'Two agent actions are waiting for approval.');
    if (context.current && !context.current()) return reply(409, 'The note has changed.');
    const hash = hashPayload(payload);
    const entry = { payload, hash, state: 'recording', generation: callGeneration, budget, ...context };
    const { effects } = payload;
    pending.set(payload.id, entry);
    try { await record.append({ ...payload, hash, state: 'proposed', ...(entry.project_id ? { project_id: entry.project_id } : {}) }); }
    catch { pending.delete(payload.id); return reply(500, 'The action could not be recorded.'); }
    entry.state = 'pending';
    if (entry.agentLive && !withinLifetime(entry)) { await expire(entry); return reply(409, 'The call has ended.'); }
    if (elevationLost(entry)) {
      await expire(entry, { detail: NEEDS_ELEVATION });
      return reply(403, NEEDS_ELEVATION);
    }
    if ((!agreed && callGeneration !== generation) || (context.current && !context.current())) { await expire(entry); return reply(409, 'The call has ended.'); }
    entry.timer = (clock.setTimeout || setTimeout)(() => { expire(entry).catch(() => {}); }, Math.max(0, Date.parse(payload.expires_at) - now()));
    entry.timer.unref?.();
    emit('action-pending', { ...payload, hash, state: 'pending', description: description(payload, effects, entry.binding),
      ...(entry.project_id ? { project_id: entry.project_id } : {}) }, callGeneration);
    return reply(202, safe(description(payload, effects, entry.binding)), safe({ ...payload, hash }));
  }

  // #208: a standalone proposal to change the source itself, from the page form only.
  async function submitSource(input, email) {
    if (!enabled || !scope.writes_enabled) return reply(403, 'Changes are turned off here.');
    if (!roles.has(email, 'approver')) return reply(403, 'Forbidden.');
    const op = validateSourceOp(input, redactor);
    if (!op) return reply(400, "I can't do that.");
    const { action, args } = op;
    const { kind, owner, repo, project } = scope.source;
    const repository_path = kind === 'gitlab' ? project : `${owner}/${repo}`;
    let issue = null;
    if (args.number !== undefined) {
      try { issue = await sourceWriter.read(args.number); } catch { return reply(409, 'That issue could not be read.'); }
      if ((action === 'issue_close' && issue.state !== 'open') || (action === 'issue_reopen' && issue.state !== 'closed'))
        return reply(409, `Issue #${args.number} is already ${issue.state}.`);
    }
    const text = action === 'issue_create' ? `Open a new issue in ${repository_path}.`
      : `${{ issue_comment: 'Comment on', issue_close: 'Close', issue_reopen: 'Reopen' }[action]} issue #${args.number} in ${repository_path}.`;
    const payload = Object.freeze({ id: randomUUID(), action, origin: 'page', source_kind: kind, repository_path, args,
      issue_title: issue ? issue.title.replace(/[\p{Cf}\p{Cc}\p{Zl}\p{Zp}]/gu, '\ufffd') : null,
      issue_updated_at: issue?.updated_at ?? null, effects: Object.freeze({ stages: [], startsWork: false, text }),
      proposed_by: String(email).trim().toLowerCase(), proposed_at: new Date(now()).toISOString(),
      expires_at: new Date(now() + LIFETIME).toISOString() });
    return enqueue(payload, generation, {});
  }

  async function approve(id, email, hash, source = 'page') {
    if (!recovered) return reply(503, 'Actions are recovering.');
    if (!roles.has(email, 'approver') || !['page', 'cli'].includes(source)) return reply(403, 'Forbidden.');
    const entry = pending.get(id);
    if (!entry && scope?.elevated_builds_enabled && history.some((item) =>
      item.id === id && item.hash === hash && item.state === 'expired' && item.detail === NEEDS_ELEVATION))
      return reply(403, NEEDS_ELEVATION);
    if (!entry || typeof hash !== 'string' || preview(entry, email).hash !== hash || entry.state !== 'pending') return reply(409, 'This action is no longer pending.');
    const checkBeforeSend = entry.agentLive || entry.requiresElevation ? () => {
      if ((entry.agentLive || entry.payload.args.agent) && !withinLifetime(entry)) return { ok: false, reason: 'action-expired' };
      return entry.requiresElevation ? checkElevation(entry.grantCtx, entry.payload.grant_id) : { ok: true };
    } : undefined;
    const approvalGrant = checkBeforeSend?.();
    if (approvalGrant?.reason === 'action-expired') { await expire(entry); return reply(409, 'This action has expired.'); }
    if (approvalGrant && !approvalGrant.ok) {
      await expire(entry, { reason: approvalGrant.reason, detail: NEEDS_ELEVATION });
      return reply(403, NEEDS_ELEVATION);
    }
    if (!live(entry)) { await expire(entry); return reply(409, 'This action has expired.'); }
    if (entry.authorized && (!visible(entry.payload, email) || !entry.authorized(email))) return reply(409, 'The approved note is unavailable.');
    const identities = scope.source?.write_identities;
    const identityKey = String(email).trim().toLowerCase();
    if (entry.payload.source_kind && !(identities && Object.hasOwn(identities, identityKey)))
      return reply(403, 'No source account is mapped to you, so you cannot approve this.');
    const reserved = entry.payload.effects.stages.length;
    if (entry.budget.used + reserved > LIMIT) return reply(409, 'The call has reached its work limit.');
    // Claim and reserve synchronously: another approval cannot pass these checks.
    entry.state = 'executing';
    pending.delete(id);
    entry.budget.used += reserved;
    // Captured here, not looked up after the write, so a revoke during the write is seen on it.
    const grantRecord = autoStop && entry.requiresElevation ? grantRuns.get(entry.payload.grant_id) : undefined;
    const jiraOperation = entry.payload.operation;
    if (jiraOperation) entry.decision = { decision_hash: hash, attribution: preview(entry, email).attribution };
    const base = { ...entry.payload, hash: entry.hash, ...entry.decision, approved_by: String(email).trim().toLowerCase(),
      ...(entry.project_id ? { project_id: entry.project_id } : {}) };
    try {
      await record.append({ ...base, state: 'approved', decision: 'approve', source });
      await record.append({ ...base, state: 'executing' });
    } catch {
      entry.budget.used -= reserved;
      entry.state = 'failed';
      const { project_id, operation, meeting_id, set_id } = entry.payload;
      if (entry.authorized) await publishDenial(safe({ ...base, state: 'refused', detail: 'Nothing was sent.' }), entry.generation);
      else emit('action-updated', { id, state: 'failed', project_id,
        ...(operation ? { operation, meeting_id, set_id } : {}) }, entry.generation);
      return reply(500, 'The action could not be recorded.');
    }

    async function refuseElevation(reason) {
      entry.budget.used -= reserved;
      await finish(entry, 'refused', { approved_by: base.approved_by, reason, detail: NEEDS_ELEVATION });
      emit('action-result', { generation: entry.generation, text: NEEDS_ELEVATION }, entry.generation);
      return reply(403, NEEDS_ELEVATION);
    }

    let state;
    try {
      const stopping = entry.payload.action === 'stop_stage';
      const revising = entry.payload.action === 'revise_plan';
      if (!enabled || !scope.writes_enabled || !live(entry)) state = 'expired';
      if (jiraOperation) {
        const { project_id, args } = entry.payload;
        let fresh;
        try { fresh = await rebind(project_id); } catch { /* refuse unavailable project */ }
        const jira = jiraProject(project_id);
        const isLive = () => live(entry) && entry.current() && roles.has(email, 'approver') && preview(entry, email).hash === hash;
        let result = { outcome: 'refused' };
        if (fresh?.projectId === project_id && fresh.writable && isLive()) {
          const name = entry.decision.attribution.slice(entry.payload.attribution_prefix.length);
          try { result = await jira.apply(jiraOperation, args, { displayName: name, isLive }); }
          catch { result = { outcome: 'uncertain' }; }
        }
        const outcome = ['done', 'failed', 'refused'].includes(result?.outcome) ? result.outcome : 'uncertain';
        const item = await finish(entry, outcome, { approved_by: base.approved_by,
          ...(outcome === 'done' ? { issue_key: result.key, issue_id: result.id } : {}) });
        const text = outcome === 'done' ? `Updated Jira issue ${item.issue_key}.` : `Jira action ${outcome}.`;
        if (!item.meeting_id) emit('action-result', { generation: entry.generation, text }, entry.generation);
        return reply(outcome === 'refused' ? 409 : 200, text, item);
      }
      if (entry.payload.source_kind) {
        const { args, issue_updated_at } = entry.payload;
        let result = { outcome: state, detail: 'This action has expired.' };
        if (!state) {
          try {
            result = await sourceWriter.apply(entry.payload.action, args, { updated_at: issue_updated_at, identity: identities[identityKey] },
              () => live(entry) && roles.has(email, 'approver'));
          } catch { result = { outcome: 'uncertain' }; }
        }
        const outcome = ['done', 'failed', 'refused', 'expired'].includes(result?.outcome) ? result.outcome : 'uncertain';
        const detail = safe(result?.detail || 'The result could not be confirmed.');
        const item = await finish(entry, outcome, { approved_by: base.approved_by, detail,
          ...(result?.url ? { url: result.url } : {}) });
        return reply(['refused', 'expired'].includes(outcome) ? 409 : 200, detail, item);
      }
      let repository, refusalDetail;
      if (!state && entry.authorized) repository = { id: entry.payload.repository_id };
      else if (!state && entry.binding) {
        try {
          const fresh = await rebind(entry.payload.project_id);
          repository = fresh.repositories.find((repo) => repo.id === entry.payload.repository_id);
          if (fresh.projectId !== entry.payload.project_id || !repository) state = 'refused';
          else if (repository.path !== entry.payload.repository_path) {
            state = 'expired';
            refusalDetail = DESTINATION_CHANGED;
          }
        } catch { state = 'refused'; }
        if (state && stopping) {
          state = 'expired';
          refusalDetail = STOP_CHANGED;
        }
      }
      let before = null;
      if (!state && entry.payload.card_key) {
        try {
          let found = await entry.view.getCard(entry.payload.card_key);
          const linked = entry.payload.evidence ? await linkedPulls(found.card) : null;
          // the card can change during the pull request read: judge it as it is now
          if (linked) found = await entry.view.getCard(entry.payload.card_key);
          const changed = stopping
            ? canonical(stopIdentity(found, entry.payload.args, scope.source.repository_id)) !== canonical(entry.payload.stop)
            // #218: the version is what was approved; the card's other changes do not matter
            : revising ? canonical((await planChange(entry.view, found, entry.payload.args, repository?.path)).plan ?? null) !== canonical(entry.payload.plan)
            : found.card.updated_at !== entry.payload.card_updated_at;
          if (entry.payload.action === 'delete_card' && !found.error && found.inRepository &&
              (!entry.binding || found.repositoryId === entry.payload.repository_id) && cardBusy(found.card)) {
            state = 'refused';
            refusalDetail = busy(entry.payload.card_key);
          } else if (found.error || !found.inRepository || changed ||
              (entry.payload.args.description && (found.card.card_key !== entry.payload.card_key ||
                found.card.description !== entry.payload.prior_description || found.card.issue_ref !== entry.payload.issue_ref)) ||
              (entry.binding && found.repositoryId !== entry.payload.repository_id) ||
              (entry.payload.action === 'comment_card' && found.card.issue_ref !== entry.payload.issue_ref) ||
              (entry.payload.args.description && found.card.issue_ref && entry.binding &&
                parseIssueRef(found.card.issue_ref)?.project !== repository.path) ||
              (entry.payload.evidence && (!live(entry) || (linked && found.card.issue_ref !== linked.ref) ||
                canonical(safe(closeEvidence(found.card, linked))) !== canonical(entry.payload.evidence)))) state = 'expired';
          else before = found.card;
        } catch { state = 'expired'; } // re-check could not read the card: nothing was sent, so not uncertain
        if (state && stopping) refusalDetail = STOP_CHANGED;
        if (state && revising) refusalDetail = PLAN_CHANGED;
      }
      if (!state) {
        const snapshotKeys = entry.payload.card_key ? new Set([entry.payload.card_key]) : new Set();
        const proposal = { action: entry.payload.action, args: { ...entry.payload.args } };
        if (proposal.action === 'create_card' && !entry.binding) delete proposal.args.repository_id;
        const checked = validate(proposal, { scope, snapshotKeys, redactor,
          repositories: entry.binding ? [repository] : undefined, stageStop: stopping && scope.stage_stop_enabled === true,
          comment: entry.payload.action === 'comment_card', planChange: revising, projectId: entry.binding?.projectId ?? entry.project_id });
        if (!checked.ok || canonical(checked.payload.args) !== canonical(entry.payload.args) ||
            (!stopping && canonical(deriveEffects(entry.payload.action, entry.payload.args, before, entry.payload.issue_creation_target)) !== canonical(entry.payload.effects))) state = entry.payload.args.description || entry.payload.args.agent ? 'expired' : 'refused';
      }
      const dispatchGrant = checkBeforeSend?.();
      if (dispatchGrant?.reason === 'action-expired') state = 'expired';
      else if (dispatchGrant && !dispatchGrant.ok) return await refuseElevation(dispatchGrant.reason);
      if (!state && !withinLifetime(entry)) state = 'expired';
      let result;
      const approvedNote = entry.payload.origin === 'approved_note';
      const describing = !!entry.payload.args.description;
      const commenting = entry.payload.action === 'comment_card';
      if (!state) {
        const checkBinding = entry.authorized && (async () => {
          const { project_id, repository_id, repository_path } = entry.payload;
          const fresh = await rebind(project_id);
          return fresh?.projectId === project_id && fresh.writable === true &&
            fresh.repositories.some(repo => repo.id === repository_id && repo.path === repository_path);
        });
        const sendCheck = entry.authorized
          ? () => ({ ok: entry.authorized(email) && visible(entry.payload, email) })
          : checkBeforeSend;
        // Discovery can outlast the proposal, so descriptions, comments and stops re-check their lifetime at the send.
        const dispatchCheck = describing || stopping || commenting || revising
          ? () => withinLifetime(entry) ? sendCheck ? sendCheck() : { ok: true } : { ok: false, reason: 'proposal-expired' }
          : sendCheck;
        const targetApproval = entry.payload.issue_creation_target;
        const creation = targetApproval && { target: targetApproval, verify: async () => {
          const fresh = await entry.view.issueCreationTarget(entry.payload.repository_id, before);
          return canonical(fresh) === canonical(targetApproval);
        } };
        try {
          if (stopping) {
            const { run_id, revision, repository_id } = entry.payload.stop;
            result = await writer.apply('stop_stage', { ...entry.payload.args, run_id, revision, repository_id }, undefined, dispatchCheck);
          } else if (commenting) {
            const { repository_id, issue_ref, args: { card_key, body } } = entry.payload;
            result = await writer.apply('comment_card', { repository_id, card_key, issue_ref, body }, before, dispatchCheck, checkBinding);
          } else if (revising) {
            const { repository_id, run_id, revision, version, description } = entry.payload.plan;
            result = await writer.apply('revise_plan', { repository_id, card_key: entry.payload.card_key, run_id,
              expected_revision: revision, expected_version: version, description }, undefined, dispatchCheck);
          } else result = await writer.apply(entry.payload.action, entry.payload.args, before, dispatchCheck, checkBinding, creation);
        }
        catch { result = { outcome: 'uncertain', detail: revising ? PLAN_UNCONFIRMED : 'The result could not be confirmed.', started: null }; }
        // a delete starts no work; an uncertain one must not give Revoke a card to stop
        if (grantRecord && entry.payload.action !== 'delete_card') trackStarted(grantRecord, entry, result?.started);
        if (stopping) {
          const { state, status, detail, reason } = stopResult(entry.payload, result);
          const item = await finish(entry, state, { approved_by: base.approved_by, detail, ...(reason ? { reason } : {}) });
          emit('action-result', { generation: entry.generation, text: item.detail }, entry.generation);
          if (state === 'stop accepted' && generation === entry.generation) confirmStop(entry, item);
          return reply(status, item.detail, item);
        }
        if ((describing || commenting || revising) && result?.outcome === 'refused' && ['destination-changed', 'proposal-expired'].includes(result.reason)) {
          entry.budget.used -= reserved;
          const detail = result.reason === 'destination-changed' ? DESTINATION_CHANGED
            : approvedNote || commenting || revising ? 'This action has expired.' : DESCRIPTION_CONFLICT;
          const item = await finish(entry, 'expired', { approved_by: base.approved_by, detail });
          if (!entry.authorized) emit('action-result', { generation: entry.generation, text: item.detail }, entry.generation);
          return reply(409, item.detail, item);
        }
        if (revising) {
          let { state, status, detail } = reviseResult(entry.payload, result);
          if (state === 'done' && entry.payload.plan.issue_ref) { // the git host can store another text than was sent
            let saved;
            try { saved = (await entry.view.getCard(entry.payload.card_key)).card?.description; } catch { /* told below */ }
            if (typeof saved !== 'string') detail += ' The saved text could not be checked.';
            else if (saved !== entry.payload.plan.description) detail += ' The saved text is not exactly what was approved. Check the card.';
          }
          const item = await finish(entry, state, { approved_by: base.approved_by, detail });
          emit('action-result', { generation: entry.generation, text: item.detail }, entry.generation);
          return reply(status, item.detail, item);
        }
      }
      if (approvedNote && result?.outcome === 'failed' && result.reason === 'description-unsupported') {
        const item = await finish(entry, 'refused', { approved_by: base.approved_by, detail: result.detail });
        return reply(409, item.detail, item);
      }
      // A conflict follows the send. An approved-note create must stay blocked from retry.
      const conflict = describing && result?.reason === 'description_conflict';
      if (!state && !conflict) {
        if (checkBeforeSend && result?.outcome === 'refused') {
          if (result.reason !== 'action-expired') return await refuseElevation(result.reason);
          state = 'expired';
        }
        if (entry.authorized && result?.outcome === 'refused') {
          const item = await finish(entry, 'refused', { approved_by: base.approved_by });
          return reply(409, 'The approved source or destination is unavailable.', item);
        }
      }
      if (state) {
        entry.budget.used -= reserved;
        const detail = refusalDetail || (state === 'expired' && describing && !approvedNote ? DESCRIPTION_CONFLICT : null);
        await finish(entry, state, { approved_by: base.approved_by, ...(detail ? { detail } : {}) });
        const result = reply(state === 'uncertain' ? 200 : 409, detail || (state === 'expired' ? 'This action has expired.'
          : state === 'uncertain' ? "I'm not sure that went through; check the board." : "I can't do that."));
        if (!entry.authorized) emit('action-result', { generation: entry.generation, text: result.text }, entry.generation);
        return result;
      }
      state = conflict ? (approvedNote ? 'uncertain' : 'refused') : FINAL.has(result?.outcome) ? result.outcome : 'uncertain';
      const stageStopping = scope.stage_stop_enabled === true && result?.reason === 'stage_stopping' &&
        ['plan_card', 'code_card', 'test_card', 'run_card'].includes(entry.payload.action);
      const detail = stageStopping ? STOP_IN_PROGRESS : conflict && !approvedNote ? DESCRIPTION_CONFLICT : describing && state === 'uncertain'
        ? DESCRIPTION_UNCONFIRMED : commenting && state === 'uncertain' ? COMMENT_UNCONFIRMED : safe(result?.detail || '');
      if (!['done (started)', 'uncertain'].includes(state)) entry.budget.used -= reserved;
      const item = await finish(entry, state, { approved_by: base.approved_by, detail, card: safe(result?.card || null) });
      const target = entry.payload.card_key || (entry.quiet ? 'the new card' : `'${entry.payload.args.title}'`);
      const work = { plan_card: 'planning', code_card: 'build', test_card: 'test', run_card: 'work' }[entry.payload.action] || 'work';
      let sentence = state === 'uncertain' ? `I'm not sure ${target} went through; check the board.`
        : state === 'already done' ? `${target}'s ${work} already finished.`
          : state === 'done (started)' ? entry.payload.action === 'run_card'
            ? `${target} starts ${entry.payload.effects.stages.map((name) => ({ plan: 'planning', code: 'a build', test: 'tests' })[name]).join(', then ')}.`
            : `${target} changed and work started.`
            : state === 'done, start failed' ? `${target} changed, but work did not start.`
              : state === 'done' ? `${target} ${entry.payload.action === 'delete_card' ? 'was deleted' : 'changed'}.` : `${target} failed.${entry.quiet ? '' : ` ${item.detail}`}`;
      if (stageStopping || result?.agentUnused || (entry.payload.args.description && (conflict || state === 'uncertain' || state === 'failed')))
        sentence = detail;
      else if (commenting && ['done', 'uncertain'].includes(state)) sentence = state === 'done' ? `Comment added to ${target}.` : detail;
      else if (entry.payload.args.description && result?.card?.github_sync_error)
        sentence = state === 'done' ? detail : `${sentence} ${detail}`;
      if (entry.quiet && !entry.payload.card_key) sentence = sentence[0].toUpperCase() + sentence.slice(1);
      if (!entry.authorized) emit('action-result', { generation: entry.generation, text: safe(sentence) }, entry.generation);
      return reply(conflict ? 409 : 200, safe(sentence), item);
    } catch {
      // After dispatch or an unconfirmed record write, do not retry the action.
      if (entry.authorized) await publishDenial(safe({ ...base, state: 'uncertain', detail: 'The result could not be recorded.' }), entry.generation);
      return reply(500, 'The result could not be recorded.');
    }
  }

  async function reject(id, email, hash, source = 'page') {
    if (!recovered) return reply(503, 'Actions are recovering.');
    if (!roles.has(email, 'approver') || !['page', 'cli'].includes(source)) return reply(403, 'Forbidden.');
    const entry = pending.get(id);
    if (!entry || typeof hash !== 'string' || preview(entry, email).hash !== hash || entry.state !== 'pending') return reply(409, 'This action is no longer pending.');
    if (!live(entry)) { await expire(entry); return reply(409, 'This action has expired.'); }
    if (entry.authorized && (!visible(entry.payload, email) || !entry.authorized(email))) return reply(409, 'The approved note is unavailable.');
    if (entry.payload.operation) entry.decision = { decision_hash: hash, attribution: preview(entry, email).attribution };
    try { await finish(entry, 'rejected', { rejected_by: String(email).trim().toLowerCase(), decision: 'reject', source }); }
    catch { return reply(500, 'The rejection could not be recorded.'); }
    return reply(200, 'Action rejected.');
  }

  // #217, #218: the call replaces its own pending comment or plan change when the caption grows or is rewritten
  async function withdraw(id) {
    const entry = pending.get(id);
    if (!['comment_card', 'revise_plan'].includes(entry?.payload.action) || entry.state !== 'pending') return false;
    await expire(entry);
    return true;
  }

  const visible = (item, email) => actionVisible(item, email, mayViewJira);

  function list(includeExpired = false, email) {
    return { pending: [...pending.values()].filter((entry) => entry.state === 'pending' && visible(entry.payload, email) && (includeExpired || live(entry))).map((entry) => safe({ ...entry.payload, ...preview(entry, email), state: entry.state,
      description: description(entry.payload, entry.payload.effects, entry.binding),
      ...(entry.project_id ? { project_id: entry.project_id } : {}) })), history: history.filter(item => visible(item, email)).map(safe) };
  }

  function detachCallEntries() {
    const old = [...pending.values()].filter(entry => !entry.authorized);
    for (const entry of old) pending.delete(entry.payload.id);
    return old;
  }

  function startCall(nextGeneration, target) {
    const old = detachCallEntries();
    for (const cancel of stopConfirmations) cancel();
    generation = nextGeneration;
    historyGeneration = nextGeneration;
    callTarget = target;
    budget = { used: 0 };
    for (let i = history.length - 1; i >= 0; i--) if (history[i].origin !== 'approved_note') history.splice(i, 1);
    return Promise.all(old.map((entry) => expire(entry, entry.requiresElevation ? { detail: NEEDS_ELEVATION } : {})));
  }

  function endCall() {
    const old = detachCallEntries();
    for (const cancel of stopConfirmations) cancel();
    generation = undefined;
    callTarget = undefined;
    return Promise.all(old.map((entry) => expire(entry, entry.requiresElevation ? { detail: NEEDS_ELEVATION } : {})));
  }

  async function recover() {
    await recoverActions(record, row => {
      const item = safe(row);
      remember(item);
      emit('action-updated', item);
    });
    recovered = true;
  }

  return { ...(sourceWriter ? { submitSource } : {}), request, submit, submitAgent, submitAgreedCard, agreedRepository, agreedCardArgs, agreedCardDetailsEnabled, projectOf: id => pending.get(id)?.payload.project_id, submitJira, visible,
    isJira: id => !!pending.get(id)?.payload.operation, isAgreedCard: id => !!pending.get(id)?.authorized, jiraProjectKey: id => jiraProject(id)?.destination.project, approve, reject, withdraw, list, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    startCall, endCall, recover };
}

module.exports = { UNSAFE_DISPLAY, createActionManager, recoverActions, actionVisible };
