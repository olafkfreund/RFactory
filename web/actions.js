'use strict';

const { randomUUID } = require('node:crypto');
const { validate, previewableText, hashPayload, canonical } = require('@rfactory/core/src/actions/allowlist.js');
const { mayCreateDescriptionIssue, deriveEffects, describe, DESCRIPTION_CONFLICT, DESCRIPTION_UNCONFIRMED } = require('@rfactory/core/src/actions/effects.js');
const { parseIssueRef } = require('@rfactory/core/src/sources/cfactory.js');
const { closeEvidence } = require('@rfactory/core/src/notes.js');

const LIMIT = 10;
const PENDING_LIMIT = 5;
const LIFETIME = 10 * 60 * 1000;
const ELEVATED_ACTIONS = new Set(['code_card', 'run_card']);
const ELEVATED_SCOPE = 'branch-write';
const NEEDS_ELEVATION = 'Needs elevation: active branch-write grant required.';
const DESTINATION_CHANGED = 'The issue or repository destination could not be verified. Make a fresh proposal.';
const FINAL = new Set(['done', 'done (started)', 'done, start failed', 'already done', 'failed', 'uncertain']);
const reply = (status, text, action) => ({ status, text, ...(action ? { action } : {}) });

async function recoverActions(record, onRecovered) {
  for (const entry of record.unfinished()) {
    const item = { ...entry, state: 'uncertain', detail: entry.args?.description ? DESCRIPTION_UNCONFIRMED : 'The result could not be confirmed.' };
    await record.append(item);
    onRecovered?.(item);
  }
}

function actionVisible(item, email, mayViewJira) {
  return !item.operation || item.meeting_id === null || (!!email && mayViewJira?.(item, email) === true);
}

function createActionManager({ readSource, writer, brain, record, redactor, clock = Date, scope, roles, enabled, rebind, grants = null, jiraFor = () => null, mayViewJira, displayName = () => null }) {
  const now = () => clock.now();
  const safe = (value) => redactor.logSafe(value);
  const listeners = new Set();
  const history = [];
  let pending = new Map();
  let generation;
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

  async function publishDenial(item, generation) {
    history.push(item);
    emit('action-updated', item, generation);
    try { await record.append(item); } catch { /* A failed audit write cannot restore authority. */ }
    return item;
  }

  async function finish(entry, state, extra = {}) {
    entry.state = state;
    if (entry.timer) (clock.clearTimeout || clearTimeout)(entry.timer);
    pending.delete(entry.payload.id);
    const item = safe({ ...entry.payload, hash: entry.hash, ...entry.decision, state, ...(entry.project_id ? { project_id: entry.project_id } : {}), ...extra });
    if (entry.requiresElevation && ['expired', 'refused'].includes(state) && extra.detail === NEEDS_ELEVATION) return publishDenial(item, entry.generation);
    await record.append(item);
    history.push(item);
    emit('action-updated', item, entry.generation);
    return item;
  }

  function withinLifetime(entry) {
    return generation === entry.generation && now() < Date.parse(entry.payload.expires_at);
  }

  function live(entry) {
    return withinLifetime(entry) && !elevationLost(entry);
  }

  async function expire(entry, extra = {}) {
    if (entry.state === 'pending') await finish(entry, 'expired', extra);
  }

  if (scope?.elevated_builds_enabled === true) grants?.subscribe((event, sessionId) => {
    if (event.type !== 'grant-updated' || !['revoked', 'expired', 'ended'].includes(event.state)) return;
    for (const entry of pending.values()) {
      if (entry.requiresElevation && (entry.grantCtx.sessionId === sessionId || entry.payload.grant_id === event.grant_id))
        expire(entry, { reason: 'grant-' + event.state, detail: NEEDS_ELEVATION }).catch(() => {});
    }
  });

  const description = (payload, effects, binding) => binding?.repositories.length > 1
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

  async function submit(proposal, speaker, {
    generation: callGeneration, snapshotKeys, evidence = false, confirm, quiet = false, defaultRepositoryOnly = true,
  } = {}) {
    if (!enabled || !scope.writes_enabled) return reply(403, 'Changes are turned off here.');
    if (generation === undefined) return reply(409, 'There is no call right now.');
    if (callGeneration === undefined || callGeneration !== generation) return reply(409, 'The call has ended.');
    const target = callTarget;
    const source = target?.view || readSource;
    let repositories = target?.binding?.repositories;
    if (defaultRepositoryOnly) repositories = repositories?.filter((repo) => repo.id === scope.source.repository_id);
    const checked = validate(proposal, { scope, snapshotKeys, redactor, repositories });
    if (!checked.ok) return reply(400, checked.reason);
    const { action, args } = checked.payload;
    const card_key = args.card_key || null;
    const requiresElevation = scope?.elevated_builds_enabled === true && ELEVATED_ACTIONS.has(action);
    const grantCtx = target?.grantCtx;
    const refuseElevation = async (reason) => {
      const projectId = target?.binding?.projectId ?? target?.projectId;
      const item = safe({ id: randomUUID(), action, args, card_key,
        effects: { startsWork: false, stages: [], github: false, text: 'Refused: needs branch-write elevation.' },
        proposed_by: String(speaker || 'Unknown'), proposed_at: new Date(now()).toISOString(),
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
    let repositoryId = args.repository_id;
    if (card_key) {
      let found;
      try { found = await source.getCard(card_key); }
      catch (error) {
        if (args.description) return reply(409, DESCRIPTION_CONFLICT);
        throw error;
      }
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
    }
    const proof = evidence ? safe(closeEvidence(before)) : null;
    if (proof?.verdict === 'contradicted' && confirm !== hashPayload(proof)) {
      return { ...reply(409, 'The stage results contradict this.'), contradicted: true,
        evidence: proof, evidence_hash: hashPayload(proof) };
    }
    let creationTarget;
    if (mayCreateDescriptionIssue(args, before)) {
      const id = repositoryId ?? scope.source.repository_id;
      try { creationTarget = await source.issueCreationTarget(id, before); } catch { /* unavailable destination */ }
      if (!creationTarget || !previewableText(creationTarget.project, redactor) ||
          !previewableText(creationTarget.base_url, redactor) ||
          (repositories && creationTarget.project !== repositories.find(repo => repo.id === id)?.path))
        return reply(409, DESTINATION_CHANGED);
    }
    const effects = deriveEffects(action, args, before, creationTarget);
    const proposed_at = new Date(now()).toISOString();
    const safeArgs = structuredClone(args);
    if (safeArgs.acceptance_criteria) Object.freeze(safeArgs.acceptance_criteria);
    const payload = Object.freeze({ id: randomUUID(), action, ...(requiresElevation ? { grant_id: grantId } : {}), args: Object.freeze(safeArgs),
      effects: Object.freeze(structuredClone(effects)), card_key, card_updated_at: before?.updated_at || null,
      ...(creationTarget ? { issue_creation_target: Object.freeze({ ...creationTarget }),
        repository_id: repositoryId ?? scope.source.repository_id } : {}),
      ...(before && args.description ? { prior_description: before.description, issue_ref: before.issue_ref } : {}),
      ...(repositories ? { project_id: target.binding.projectId, repository_id: repositoryId,
        repository_path: repositories.find((repo) => repo.id === repositoryId).path } : {}),
      proposed_by: safe(String(speaker || 'Unknown')), proposed_at,
      ...(proof ? { evidence: Object.freeze({ ...proof, stages: Object.freeze(proof.stages.map((stage) => Object.freeze(stage))) }) } : {}),
      expires_at: new Date(now() + LIFETIME).toISOString() });
    return enqueue(payload, callGeneration, { ...(requiresElevation ? { requiresElevation, grantCtx } : {}),
      ...(!repositories && target?.projectId ? { project_id: target.projectId } : {}),
      quiet, view: source, binding: target?.binding });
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
    if (callGeneration !== generation) return reply(409, 'The call has ended.');
    if (pending.size >= PENDING_LIMIT) return reply(409, 'There are already five actions waiting for approval.');
    if (context.current && !context.current()) return reply(409, 'The note has changed.');
    const hash = hashPayload(payload);
    const entry = { payload, hash, state: 'recording', generation: callGeneration, budget, ...context };
    const { effects } = payload;
    pending.set(payload.id, entry);
    try { await record.append({ ...payload, hash, state: 'proposed', ...(entry.project_id ? { project_id: entry.project_id } : {}) }); }
    catch { pending.delete(payload.id); return reply(500, 'The action could not be recorded.'); }
    entry.state = 'pending';
    if (elevationLost(entry)) {
      await expire(entry, { detail: NEEDS_ELEVATION });
      return reply(403, NEEDS_ELEVATION);
    }
    if (callGeneration !== generation || (context.current && !context.current())) { await expire(entry); return reply(409, 'The call has ended.'); }
    entry.timer = (clock.setTimeout || setTimeout)(() => { expire(entry).catch(() => {}); }, Math.max(0, Date.parse(payload.expires_at) - now()));
    entry.timer.unref?.();
    emit('action-pending', { ...payload, hash, state: 'pending', description: description(payload, effects, entry.binding),
      ...(entry.project_id ? { project_id: entry.project_id } : {}) }, callGeneration);
    return reply(202, safe(description(payload, effects, entry.binding)), safe({ ...payload, hash }));
  }

  async function approve(id, email, hash) {
    if (!recovered) return reply(503, 'Actions are recovering.');
    if (!roles.has(email, 'approver')) return reply(403, 'Forbidden.');
    const entry = pending.get(id);
    if (!entry && scope?.elevated_builds_enabled && history.some((item) =>
      item.id === id && item.hash === hash && item.state === 'expired' && item.detail === NEEDS_ELEVATION))
      return reply(403, NEEDS_ELEVATION);
    if (!entry || typeof hash !== 'string' || preview(entry, email).hash !== hash || entry.state !== 'pending') return reply(409, 'This action is no longer pending.');
    const checkBeforeSend = entry.requiresElevation ? () => checkElevation(entry.grantCtx, entry.payload.grant_id) : undefined;
    const approvalGrant = checkBeforeSend?.();
    if (approvalGrant && !approvalGrant.ok) {
      await expire(entry, { reason: approvalGrant.reason, detail: NEEDS_ELEVATION });
      return reply(403, NEEDS_ELEVATION);
    }
    if (!live(entry)) { await expire(entry); return reply(409, 'This action has expired.'); }
    const reserved = entry.payload.effects.stages.length;
    if (entry.budget.used + reserved > LIMIT) return reply(409, 'The call has reached its work limit.');
    // Claim and reserve synchronously: another approval cannot pass these checks.
    entry.state = 'executing';
    pending.delete(id);
    entry.budget.used += reserved;
    const jiraOperation = entry.payload.operation;
    if (jiraOperation) entry.decision = { decision_hash: hash, attribution: preview(entry, email).attribution };
    const base = { ...entry.payload, hash: entry.hash, ...entry.decision, approved_by: String(email).toLowerCase(),
      ...(entry.project_id ? { project_id: entry.project_id } : {}) };
    try {
      await record.append({ ...base, state: 'approved' });
      await record.append({ ...base, state: 'executing' });
    } catch {
      entry.budget.used -= reserved;
      entry.state = 'failed';
      const { project_id, operation, meeting_id, set_id } = entry.payload;
      emit('action-updated', { id, state: 'failed', project_id,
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
      let repository, refusalDetail;
      if (!state && entry.binding) {
        try {
          const fresh = await rebind(entry.payload.project_id);
          repository = fresh.repositories.find((repo) => repo.id === entry.payload.repository_id);
          if (fresh.projectId !== entry.payload.project_id || !repository) state = 'refused';
          else if (repository.path !== entry.payload.repository_path) {
            state = 'expired';
            refusalDetail = DESTINATION_CHANGED;
          }
        } catch { state = 'refused'; }
      }
      let before = null;
      if (!state && entry.payload.card_key) {
        try {
          const found = await entry.view.getCard(entry.payload.card_key);
          if (found.error || !found.inRepository || found.card.updated_at !== entry.payload.card_updated_at ||
              (entry.payload.args.description && (found.card.card_key !== entry.payload.card_key ||
                found.card.description !== entry.payload.prior_description || found.card.issue_ref !== entry.payload.issue_ref)) ||
              (entry.binding && found.repositoryId !== entry.payload.repository_id) ||
              (entry.payload.args.description && found.card.issue_ref && entry.binding &&
                parseIssueRef(found.card.issue_ref)?.project !== repository.path) ||
              (entry.payload.evidence && canonical(safe(closeEvidence(found.card))) !== canonical(entry.payload.evidence))) state = 'expired';
          else before = found.card;
        } catch { state = 'expired'; } // re-check could not read the card: nothing was sent, so not uncertain
      }
      if (!state) {
        const snapshotKeys = entry.payload.card_key ? new Set([entry.payload.card_key]) : new Set();
        const proposal = { action: entry.payload.action, args: { ...entry.payload.args } };
        if (proposal.action === 'create_card' && !entry.binding) delete proposal.args.repository_id;
        const checked = validate(proposal, { scope, snapshotKeys, redactor,
          repositories: entry.binding ? [repository] : undefined });
        if (!checked.ok || canonical(checked.payload.args) !== canonical(entry.payload.args) ||
            canonical(deriveEffects(entry.payload.action, entry.payload.args, before, entry.payload.issue_creation_target)) !== canonical(entry.payload.effects)) state = entry.payload.args.description ? 'expired' : 'refused';
      }
      const dispatchGrant = checkBeforeSend?.();
      if (dispatchGrant && !dispatchGrant.ok) return await refuseElevation(dispatchGrant.reason);
      if (!state && !withinLifetime(entry)) state = 'expired';
      if (state) {
        entry.budget.used -= reserved;
        const detail = refusalDetail || (state === 'expired' && entry.payload.args.description ? DESCRIPTION_CONFLICT : null);
        await finish(entry, state, { approved_by: base.approved_by, ...(detail ? { detail } : {}) });
        const result = reply(state === 'uncertain' ? 200 : 409, detail || (state === 'expired' ? 'This action has expired.'
          : state === 'uncertain' ? "I'm not sure that went through; check the board." : "I can't do that."));
        emit('action-result', { generation: entry.generation, text: result.text }, entry.generation);
        return result;
      }
      let result;
      const dispatchCheck = entry.payload.args.description
        ? () => withinLifetime(entry) ? { ok: true } : { ok: false, reason: 'proposal-expired' }
        : checkBeforeSend;
      const targetApproval = entry.payload.issue_creation_target;
      const creation = targetApproval && { target: targetApproval, verify: async () => {
        const fresh = await entry.view.issueCreationTarget(entry.payload.repository_id, before);
        return canonical(fresh) === canonical(targetApproval);
      } };
      try { result = await writer.apply(entry.payload.action, entry.payload.args, before, dispatchCheck, creation); }
      catch { result = { outcome: 'uncertain', detail: 'The result could not be confirmed.' }; }
      if (checkBeforeSend && result?.outcome === 'refused') return await refuseElevation(result.reason);
      if (entry.payload.args.description && result?.outcome === 'refused' && ['destination-changed', 'proposal-expired'].includes(result.reason)) {
        entry.budget.used -= reserved;
        const detail = result.reason === 'destination-changed' ? DESTINATION_CHANGED : DESCRIPTION_CONFLICT;
        const item = await finish(entry, 'expired', { approved_by: base.approved_by, detail });
        emit('action-result', { generation: entry.generation, text: item.detail }, entry.generation);
        return reply(409, item.detail, item);
      }
      const conflict = entry.payload.args.description && result?.reason === 'description_conflict';
      state = conflict ? 'refused' : FINAL.has(result?.outcome) ? result.outcome : 'uncertain';
      const detail = conflict ? DESCRIPTION_CONFLICT : entry.payload.args.description && state === 'uncertain'
        ? DESCRIPTION_UNCONFIRMED : safe(result?.detail || '');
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
              : state === 'done' ? `${target} changed.` : `${target} failed.${entry.quiet ? '' : ` ${item.detail}`}`;
      if (entry.payload.args.description && (conflict || state === 'uncertain' || state === 'failed'))
        sentence = detail;
      else if (entry.payload.args.description && result?.card?.github_sync_error)
        sentence = state === 'done' ? detail : `${sentence} ${detail}`;
      if (entry.quiet && !entry.payload.card_key) sentence = sentence[0].toUpperCase() + sentence.slice(1);
      emit('action-result', { generation: entry.generation, text: safe(sentence) }, entry.generation);
      return reply(conflict ? 409 : 200, safe(sentence), item);
    } catch {
      // After dispatch or an unconfirmed record write, do not retry the action.
      return reply(500, 'The result could not be recorded.');
    }
  }

  async function reject(id, email, hash) {
    if (!recovered) return reply(503, 'Actions are recovering.');
    if (!roles.has(email, 'approver')) return reply(403, 'Forbidden.');
    const entry = pending.get(id);
    if (!entry || typeof hash !== 'string' || preview(entry, email).hash !== hash || entry.state !== 'pending') return reply(409, 'This action is no longer pending.');
    if (!live(entry)) { await expire(entry); return reply(409, 'This action has expired.'); }
    if (entry.payload.operation) entry.decision = { decision_hash: hash, attribution: preview(entry, email).attribution };
    await finish(entry, 'rejected', { rejected_by: String(email).toLowerCase() });
    return reply(200, 'Action rejected.');
  }

  const visible = (item, email) => actionVisible(item, email, mayViewJira);

  function list(includeExpired = false, email) {
    return { pending: [...pending.values()].filter((entry) => entry.state === 'pending' && visible(entry.payload, email) && (includeExpired || live(entry))).map((entry) => safe({ ...entry.payload, ...preview(entry, email), state: entry.state,
      description: description(entry.payload, entry.payload.effects, entry.binding),
      ...(entry.project_id ? { project_id: entry.project_id } : {}) })), history: history.filter(item => visible(item, email)).map(safe) };
  }

  function startCall(nextGeneration, target) {
    const old = [...pending.values()];
    pending = new Map();
    generation = nextGeneration;
    callTarget = target;
    budget = { used: 0 };
    history.length = 0;
    return Promise.all(old.map((entry) => expire(entry, entry.requiresElevation ? { detail: NEEDS_ELEVATION } : {})));
  }

  function endCall() {
    const old = [...pending.values()];
    pending = new Map();
    generation = undefined;
    callTarget = undefined;
    return Promise.all(old.map((entry) => expire(entry, entry.requiresElevation ? { detail: NEEDS_ELEVATION } : {})));
  }

  async function recover() {
    await recoverActions(record, row => {
      const item = safe(row);
      history.push(item);
      emit('action-updated', item);
    });
    recovered = true;
  }

  return { request, submit, submitJira, visible, isJira: id => !!pending.get(id)?.payload.operation, jiraProjectKey: id => jiraProject(id)?.destination.project, approve, reject, list, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    startCall, endCall, recover };
}

module.exports = { createActionManager, recoverActions, actionVisible };
