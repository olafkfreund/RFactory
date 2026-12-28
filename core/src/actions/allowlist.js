'use strict';
const { createHash } = require('node:crypto');
const { containsPreviewCredential } = require('../redact.js');

const ACTIONS = new Set(['create_card', 'update_card', 'move_card', 'reprioritise_card', 'run_card', 'plan_card', 'code_card', 'test_card', 'stop_stage', 'delete_card', 'comment_card', 'revise_plan']);
const FIELDS = {
  create_card: ['title', 'description', 'acceptance_criteria', 'tier', 'status'],
  update_card: ['card_key', 'title', 'description', 'acceptance_criteria', 'tier', 'assignee', 'milestone'],
  move_card: ['card_key', 'status'],
  reprioritise_card: ['card_key', 'priority'],
  run_card: ['card_key', 'agent'], plan_card: ['card_key'], code_card: ['card_key', 'agent'], test_card: ['card_key'],
  stop_stage: ['card_key', 'stage'],
  delete_card: ['card_key'],
  comment_card: ['card_key', 'body'],
  revise_plan: ['card_key', 'change'],
};
const AGENT_NAMES = Object.freeze({ claude: 'Claude', codex: 'Codex', antigravity: 'Antigravity (Gemini)' });
// the display name of a known agent only, so 'toString' or '__proto__' never matches
const agentName = (value) => typeof value === 'string' && Object.hasOwn(AGENT_NAMES, value) ? AGENT_NAMES[value] : undefined;
const INVESTIGATION_LIMITS = Object.freeze({ minutes: 30, tokens: 2000000, turns: 200 });
const INVESTIGATION_FIELDS = ['id', 'kind', 'repo', 'sha', 'request', 'test_command', 'limits', 'show_log', 'proposed_by', 'proposed_at', 'expires_at'];
const TIERS = new Set(['low', 'medium', 'hard']);
const CREATE_STATUSES = new Set(['backlog', 'ready']);
const STATUSES = new Set(['backlog', 'ready', 'in_progress', 'blocked', 'done']);
const plain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const bounded = (value, min, max) => typeof value === 'string' && value.length >= min && value.length <= max;
const criteria = (value) => Array.isArray(value) && value.length <= 20 &&
  value.every((item) => bounded(item, 1, 500) && item.trim().length > 0);

// Existing descriptions may be empty or longer than the write limit.
function previewableText(value, redactor) {
  return typeof value === 'string' && value.isWellFormed() &&
    !/[\x00-\x08\x0b-\x1f\x7f-\x9f]/u.test(value) && !value.includes('[redacted]') &&
    !containsPreviewCredential(value, redactor);
}

function hasAllowedFields(proposal, repositories, stageStop, comment, planChange) {
  if (!plain(proposal) || Object.keys(proposal).some(key => !['action', 'args'].includes(key)) ||
      !ACTIONS.has(proposal.action) || (proposal.action === 'stop_stage' && stageStop !== true) ||
      (proposal.action === 'comment_card' && comment !== true) || // #217: call speech only
      (proposal.action === 'revise_plan' && planChange !== true) || // #218: call speech only
      !plain(proposal.args)) return false;
  const { action, args } = proposal;
  return Object.keys(args).every(key => FIELDS[action].includes(key) ||
    (repositories && action === 'create_card' && key === 'repository_id'));
}

const HIDDEN = /[\p{Cf}\p{Zl}\p{Zp}]/u;
// #217: no mention or email notifies anyone, no line runs a comment command, and no hidden character makes the
// approver see other text than is posted
const commentable = (value, redactor) => bounded(value, 1, 2000) && !!value.trim() && previewableText(value, redactor) &&
  !/@[\p{L}\p{N}_-]/u.test(value) && !/^\s*\//m.test(value) && !HIDDEN.test(value);
// #218
const changeable = (value, redactor) => bounded(value, 1, 4096) && !!value.trim() && previewableText(value, redactor) && !HIDDEN.test(value);

function validate(proposal, { scope, snapshotKeys, redactor, repositories, stageStop, projectId, comment, planChange }) {
  const refuse = () => ({ ok: false, reason: "I can't do that." });
  if (plain(proposal) && plain(proposal.args) && Object.hasOwn(proposal.args, 'agent') &&
      !['run_card', 'code_card'].includes(proposal.action)) return { ok: false, reason: 'Only a build or a run can choose a coding agent.' };
  if (!hasAllowedFields(proposal, repositories, stageStop, comment, planChange)) return refuse();
  const { action, args } = proposal;
  if (action === 'create_card') {
    if (repositories && !repositories.length) return refuse();
    if (repositories && Object.hasOwn(args, 'repository_id') && !repositories.some((repo) => repo.id === args.repository_id)) return refuse();
    if (!repositories && !Number.isInteger(scope?.source?.repository_id)) return refuse();
    if (!bounded(args.title, 1, 200)) return refuse();
    if (repositories?.length > 1 && !Object.hasOwn(args, 'repository_id')) return { ok: false,
      reason: `Which repository: ${repositories.map((repo) => repo.path.split('/').at(-1)).join(' or ')}? Say the request again with its name.` };
  } else if (!bounded(args.card_key, 1, 128) ||
      !(snapshotKeys instanceof Set ? snapshotKeys.has(args.card_key) : snapshotKeys?.includes(args.card_key))) return refuse();
  if ((action === 'update_card' && Object.keys(args).length === 1) ||
      (action === 'move_card' && !Object.hasOwn(args, 'status')) ||
      (action === 'reprioritise_card' && !Object.hasOwn(args, 'priority')) ||
      (action === 'comment_card' && !commentable(args.body, redactor)) ||
      (action === 'revise_plan' && !changeable(args.change, redactor)) ||
      (action === 'stop_stage' && (!Object.hasOwn(args, 'card_key') || !Object.hasOwn(args, 'stage') ||
        !['plan', 'code', 'test'].includes(args.stage)))) return refuse();
  if (Object.hasOwn(args, 'agent')) {
    const allowed = scope?.elevated_builds_enabled === true &&
      scope.projects?.allow?.find((project) => project.id === projectId)?.build_agents;
    if (!allowed) return { ok: false, reason: 'Choosing a coding agent is not turned on for this project.' };
    const name = agentName(args.agent);
    if (!name || !allowed.includes(args.agent)) return { ok: false,
      reason: `${name || 'That coding agent'} is not available for this project.` };
  }
  for (const [key, value] of Object.entries(args)) {
    if (key === 'description' && (!bounded(value, 1, 4096) || !value.trim() || !previewableText(value, redactor))) return refuse();
    if (key === 'title' && !bounded(value, 1, 200)) return refuse();
    if (key === 'acceptance_criteria') {
      if (!criteria(value)) return refuse();
      if (Object.hasOwn(args, 'description') && value.some(item => /^\p{White_Space}|\p{White_Space}$/u.test(item))) return refuse();
    }
    if (key === 'tier' && !TIERS.has(value)) return refuse();
    if (key === 'status' && !(action === 'create_card' ? CREATE_STATUSES : STATUSES).has(value)) return refuse();
    if ((key === 'assignee' || key === 'milestone') && !bounded(value, 0, 80)) return refuse();
    if (key === 'priority' && (!Number.isInteger(value) || value < 0 || value > 1000)) return refuse();
  }
  if (JSON.stringify(redactor.toModel(args)) !== JSON.stringify(args)) return refuse();
  return { ok: true, payload: { action, args: action === 'create_card'
    ? { ...args, repository_id: repositories ? repositories.length === 1 ? repositories[0].id : args.repository_id
      : scope.source.repository_id } : { ...args } } };
}

function canonical(payload) {
  return JSON.stringify(payload, function (key, value) {
    return plain(value) ? Object.fromEntries(Object.keys(value).sort().map((name) => [name, value[name]])) : value;
  });
}

function hashPayload(payload) {
  return createHash('sha256').update(canonical(payload)).digest('hex');
}

function validateInvestigation(payload, { scope, repo, redactor }) {
  const refuse = () => ({ ok: false, reason: "I can't do that." });
  // investigations need a CFactory source; `repo` is the trusted name from CFactory's context read for its repository_id
  const scopeRepo = scope?.source?.kind === 'cfactory' && Number.isInteger(scope.source.repository_id) ? repo : null;
  const project = plain(payload) && (Object.hasOwn(payload, 'project_id') || Object.hasOwn(payload, 'repository_id'));
  // a command run: bound to one grant, one test call, and only while the switch is on
  const elevated = plain(payload) && Object.hasOwn(payload, 'grant_id');
  const limits = elevated ? { ...INVESTIGATION_LIMITS, test_calls: 1 } : INVESTIGATION_LIMITS;
  if (!plain(payload) || Object.keys(payload).length !== INVESTIGATION_FIELDS.length + (project ? 2 : 0) + (elevated ? 1 : 0) ||
      (elevated && (scope?.elevated_commands_enabled !== true || !bounded(payload.grant_id, 1, 128) || payload.test_command === null)) ||
      INVESTIGATION_FIELDS.some((field) => !Object.hasOwn(payload, field)) ||
      (project && (typeof payload.project_id !== 'string' || !Number.isInteger(payload.repository_id))) ||
      payload.kind !== 'investigate' || scope?.investigations_enabled !== true ||
      !scopeRepo || repo !== scopeRepo || payload.repo !== repo ||
      !bounded(payload.id, 1, 128) || typeof payload.sha !== 'string' || !/^[a-fA-F0-9]{40}$/.test(payload.sha) ||
      !bounded(payload.request, 1, 2000) || !payload.request.trim() ||
      !(payload.test_command === null || bounded(payload.test_command, 1, 2000)) ||
      !plain(payload.limits) || canonical(payload.limits) !== canonical(limits) ||
      typeof payload.show_log !== 'boolean' || !bounded(payload.proposed_by, 1, 200) ||
      typeof payload.proposed_at !== 'string' || typeof payload.expires_at !== 'string' ||
      !Number.isFinite(Date.parse(payload.proposed_at)) || !Number.isFinite(Date.parse(payload.expires_at)) ||
      !redactor || canonical(redactor.toModel(payload)) !== canonical(payload)) return refuse();
  return { ok: true, payload };
}

function revalidate(payload, now, context) {
  if (!validateInvestigation(payload, context).ok || !Number.isFinite(now) ||
      now >= Date.parse(payload.expires_at) || now < Date.parse(payload.proposed_at)) return false;
  return true;
}

function investigationApprovalText(payload) {
  if (payload.grant_id) return `Run \`${payload.test_command}\` once in ${payload.repo} @ ${payload.sha.slice(0, 7)}, in a sandbox, under elevated access. A Claude agent starts it and reports the result. Read-only source; at most 30 minutes, 2 M tokens and 200 turns.`;
  const tests = payload.test_command === null ? 'no tests: none configured' : `runs \`${payload.test_command}\``;
  return `Investigate in ${payload.repo} @ ${payload.sha.slice(0, 7)}: ${payload.request.replace(/\.+$/, '')}. Read-only; ${tests}; at most 30 minutes, 2 M tokens and 200 turns${payload.show_log ? '; show the log in the call' : ''}.`;
}

function investigationTermsText(payload) {
  const tests = payload.test_command === null ? 'no tests: none configured' : `runs \`${payload.test_command}\``;
  return `Investigate in ${payload.repo} @ ${payload.sha.slice(0, 7)}. Read-only; ${tests}; at most 30 minutes, 2 M tokens and 200 turns.`;
}

module.exports = { AGENT_NAMES, agentName, previewableText, hasAllowedFields, validate, canonical, hashPayload, INVESTIGATION_LIMITS, validateInvestigation, revalidate, investigationApprovalText, investigationTermsText };
