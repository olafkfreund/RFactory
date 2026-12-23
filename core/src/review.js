'use strict';

const { FAILED } = require('./sources/cfactory.js');

const REF = /^([\w.-]+)\/([\w.-]+)#(\d+)$/;
const ACTIVE = /^(queued|dispatched)$/i;
const STAGES = ['plan', 'code', 'test'];
const NOT_IN_CARD_DATA = ['test cases', 'branches', 'pull requests', 'plan findings', 'pending approvals'];
const PROVENANCE_NOTE = 'Stage results can come from another card with the same correlation key until CFactory#583 is fixed.';

const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));

const ATTEMPTS_CAVEAT = 'These runs can include ones from other cards with the same issue key in this repository, or claimed by none.';
const MAX_ATTEMPTS = 10;
const MAX_ENTRIES = 50;
const MAX_TEXT = 500;
const text = (v) => (typeof v === 'string' ? v.slice(0, MAX_TEXT) : '');
const count = (v) => (Number.isInteger(v) ? v : null);
const records = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) : []);
// A dispatch with no event yet has no observed_at and is the newest.
const observed = (a) => Date.parse(a.observed_at) || Number.MAX_SAFE_INTEGER;

function attempt(a) {
  const failing = Array.isArray(a.failing_tests) ? a.failing_tests.filter((x) => typeof x === 'string') : [];
  const findings = records(a.plan_findings);
  return {
    task_id: text(a.task_id),
    status: text(a.status),
    observed_at: text(a.observed_at) || null,
    branch: text(a.branch),
    pr_ref: text(a.pr_ref),
    tests_passed: count(a.tests_passed),
    tests_failed: count(a.tests_failed),
    failing_tests: failing.slice(0, MAX_ENTRIES).map(text),
    failing_tests_omitted: Math.max(0, failing.length - MAX_ENTRIES),
    findings: findings.slice(0, MAX_ENTRIES).map((f) => ({ lens: text(f.lens), severity: text(f.severity), title: text(f.title), detail: text(f.detail) })),
    findings_omitted: Math.max(0, findings.length - MAX_ENTRIES),
    approval_pending: a.approval_pending === true,
  };
}

function attemptsView(work, redactor) {
  if (work.state !== 'ok') {
    return { attempts_note: work.state === 'unsupported' ? 'Attempts not shown: this CFactory does not support them.' : 'Attempts are unavailable right now.' };
  }
  // redact the whole value first and cut second, so a cut cannot split a secret past the redactor
  const safe = redactor.toModel(work.attempts);
  const attempts = {};
  const attempts_omitted = {};
  for (const stage of STAGES) {
    const all = records(safe[stage]).sort((a, b) => observed(b) - observed(a));
    attempts[stage] = all.slice(0, MAX_ATTEMPTS).map(attempt);
    attempts_omitted[stage] = Math.max(0, all.length - MAX_ATTEMPTS);
  }
  return STAGES.some((stage) => attempts[stage].length)
    ? { attempts, attempts_omitted, attempts_caveat: ATTEMPTS_CAVEAT }
    : { attempts, attempts_omitted, attempts_note: 'CFactory has no attempts recorded for this card.' };
}

function issueUrl(ref) {
  const m = typeof ref === 'string' ? REF.exec(ref) : null;
  return m ? `https://github.com/${m[1]}/${m[2]}/issues/${m[3]}` : undefined;
}

function stageRun(runs, stage) {
  const raw = runs && typeof runs === 'object' ? runs[stage] : null;
  const run = Array.isArray(raw) ? raw.at(-1) : raw;
  return run && typeof run === 'object' ? run : null;
}

function discussionNote(available, synced_at, comments, freshness) {
  const state = freshness?.state;
  const suffix = state && state !== 'current' ? `; issue data is ${state}` : '';
  if (!available || synced_at == null) return `discussion not available${suffix}`;
  if (!comments.length) return `no comments as of ${synced_at}${suffix}`;
  return state && state !== 'current' ? `issue data is ${state}` : '';
}

// `work` is the source's attempts read; without it the result is unchanged.
function reviewCard(card = {}, discussion = {}, freshness = {}, { work, redactor } = {}) {
  const stages = [];
  for (const stage of STAGES) {
    const run = stageRun(card.stage_runs, stage);
    if (!run) continue;
    stages.push({
      stage,
      service: str(run.service),
      status: str(run.status),
      detail: str(run.detail),
      dispatched_at: run.dispatched_at ?? null,
      ref: run.ref ?? null,
    });
  }
  const available = discussion?.available === true && discussion?.synced_at != null;
  const synced_at = discussion?.available === true ? (discussion.synced_at ?? null) : null;
  const comments = available && Array.isArray(discussion.comments)
    ? discussion.comments.map((c) => ({
      author: str(c?.author),
      created_at: str(c?.created_at),
      body: str(c?.body),
      url: str(c?.url),
    }))
    : [];
  const extra = work ? attemptsView(work, redactor) : {};
  return {
    card_key: str(card.card_key),
    title: str(card.title),
    status: str(card.status),
    priority: card.priority ?? null,
    tier: card.tier ?? null,
    url: issueUrl(card.issue_ref),
    description: str(card.description),
    acceptance_criteria: Array.isArray(card.acceptance_criteria) ? card.acceptance_criteria.map(str) : [],
    stages,
    github_sync_error: card.github_sync_error ?? null,
    discussion: {
      available,
      synced_at,
      comments,
      note: discussionNote(available, synced_at, comments, freshness),
    },
    not_in_card_data: extra.attempts_caveat ? ['test cases'] : [...NOT_IN_CARD_DATA],
    provenance_note: PROVENANCE_NOTE,
    ...extra,
  };
}

function reviewProject(cards = [], freshness = {}) {
  const stages = { plan: {}, code: {}, test: {} };
  const failed = [];
  const active = [];
  for (const card of Array.isArray(cards) ? cards : []) {
    if (!card) continue;
    const card_key = str(card.card_key);
    const title = str(card.title);
    for (const stage of STAGES) {
      const run = stageRun(card.stage_runs, stage);
      if (!run || !run.status) continue;
      const status = str(run.status);
      stages[stage][status] = (stages[stage][status] || 0) + 1;
      if (FAILED.test(status)) failed.push({ card_key, title, stage });
      else if (ACTIVE.test(status)) active.push({ card_key, title, stage, status });
    }
  }
  return {
    stages,
    failed,
    active,
    freshness,
    provenance_note: PROVENANCE_NOTE,
  };
}

module.exports = { reviewCard, reviewProject, ACTIVE, PROVENANCE_NOTE };
