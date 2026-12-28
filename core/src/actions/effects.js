'use strict';
const { agentName } = require('./allowlist.js');

const STAGE = { plan_card: 'plan', code_card: 'code', test_card: 'test' };
const SERVICE = { plan: 'PFactory', code: 'AIFactory', test: 'TFactory' };
const WRITES = new Set(['create_card', 'update_card', 'move_card', 'reprioritise_card']);
const stageFor = (tier) => tier === 'hard' ? 'plan' : 'code';
const stateOf = (card, stage) => card?.stage_runs?.[stage]?.status;

const DESCRIPTION_UNCONFIRMED = 'The description save is unconfirmed. Check the card and any linked issue.';
const COMMENT_UNCONFIRMED = 'The comment may have been posted. Check the issue before asking again.';
const PLAN_UNCONFIRMED = "I'm not sure the plan was changed. Read the plan again before asking once more.";
const DESCRIPTION_CONFLICT = 'Check the current text on the card and any linked issue, then make a fresh proposal.';

// #218: no model writes this text; the approver sees all of it
const revisedDescription = (current, change) => `${current?.trim() ? `${current}\n\n` : ''}Requested plan change: ${change}`;

function mayCreateDescriptionIssue(args, card) {
  return !!args.description && !card?.issue_ref && ((args.status || card?.status) === 'ready' ||
    !!card?.issue_create_attempt || (!!card && card.issue_create_attempt === undefined));
}

function descriptionDestination(args, card, target) {
  const sync = 'if GitHub or GitLab sync is enabled.';
  if (card?.issue_ref) return `The description is included. CFactory can update the linked issue ${sync}`;
  const destination = target ? ` on ${target.base_url} in ${target.project}` : '';
  if (!mayCreateDescriptionIssue(args, card)) return 'The description is included on the card only.';
  const opener = (args.status || card?.status) === 'ready' || card?.issue_create_attempt ? 'CFactory' : 'A pending issue-create attempt';
  return `The description is included. ${opener} can open an issue with it${destination} ${sync}`;
}

function cardWriteNeedsElevation(action, args, effects) {
  return WRITES.has(action) && (action === 'create_card' || Object.hasOwn(args, 'tier') ||
    Object.hasOwn(args, 'status') || effects.stages.includes('code'));
}

function stopInProgress(action, card) {
  if (action === 'run_card') return Object.values(STAGE).some(stage => stateOf(card, stage) === 'stopping');
  return Object.hasOwn(STAGE, action) && stateOf(card, STAGE[action]) === 'stopping';
}

// fail closed: a status that is not known to be finished blocks the delete
const cardBusy = (card) => Object.values(card?.stage_runs || {})
  .some((run) => !['done', 'failed', 'stopped'].includes(run?.status));

function deriveEffects(action, args, cardBefore, creationTarget) {
  if (action === 'stop_stage') {
    const { card_key, stage } = args;
    const name = { plan: 'planning', code: 'build', test: 'tests' }[stage];
    let text = `Stop the ${name} on ${card_key}, '${cardBefore?.title || ''}', in ${SERVICE[stage]}. Later stages will not start by themselves.`;
    if (stage === 'plan' && stateOf(cardBefore, stage) === 'dispatched')
      text += ' PFactory cannot interrupt a running plan; CFactory may discard it instead, which cannot be undone.';
    return { startsWork: false, stages: [], github: false, text };
  }
  if (action === 'comment_card') {
    // #217: this text is spoken, so the body stays out of it
    const text = `Add a comment to ${args.card_key}, '${cardBefore?.title || ''}', on its linked issue ${cardBefore?.issue_ref}.`;
    return { startsWork: false, stages: [], github: true, text };
  }
  if (action === 'revise_plan') {
    // #218: this text is spoken, so the words stay out of it
    const issue = cardBefore?.issue_ref;
    const text = `Change the plan for ${args.card_key}, '${cardBefore?.title || ''}', and plan it again. The new plan needs its own approval.` +
      (issue ? ` CFactory can update its linked issue ${issue} if GitHub or GitLab sync is enabled.` : '');
    return { startsWork: false, stages: [], github: !!issue, text };
  }
  if (action === 'delete_card') {
    const linked = cardBefore?.issue_ref ? `The linked issue ${cardBefore.issue_ref} stays open.` : 'Any linked issue is left open.';
    const text = `Delete ${args.card_key}, '${cardBefore?.title || ''}'. RFactory cannot undo this. ${linked}`;
    return { startsWork: false, stages: [], github: false, text };
  }
  const tier = args.tier || cardBefore?.tier;
  const status = args.status || cardBefore?.status;
  const stage = STAGE[action] || (action === 'run_card'
    ? ['plan', 'code', 'test'].find((name) => stateOf(cardBefore, name) !== 'done')
    : stageFor(tier));
  const startsWork = WRITES.has(action)
    ? status === 'ready' && !!tier && !['dispatched', 'stopping', 'done'].includes(stateOf(cardBefore, stage))
    : !!stage && stateOf(cardBefore, stage) !== 'done';
  const stages = action === 'run_card' ? ['plan', 'code', 'test'].filter((name) => stateOf(cardBefore, name) !== 'done') : startsWork ? [stage] : [];
  const github = WRITES.has(action);
  // After the new plan succeeds, only the test stage can still block queued code.
  const resumesBuild = github && startsWork && stage === 'plan' && stateOf(cardBefore, 'code') === 'queued' &&
    !['stopping', 'stopped', 'failed'].includes(stateOf(cardBefore, 'test'));
  if (resumesBuild) stages.push('code');
  const key = args.card_key || '';
  const title = args.title || cardBefore?.title || '';
  const label = `${key ? `${key}, ` : ''}'${title}'`;
  const verb = { create_card: 'Create card', update_card: 'Update', move_card: 'Move',
    reprioritise_card: 'Reprioritise', run_card: 'Run', plan_card: 'Plan',
    code_card: 'Build', test_card: 'Test' }[action];
  const movement = action === 'move_card' ? ` from ${cardBefore.status} to ${args.status}` : '';
  const agent = agentName(args.agent) && stages.includes('code') ? ` with ${agentName(args.agent)}` : '';
  const work = startsWork ? action === 'run_card'
    ? `This starts ${stages.map((name) => ({ plan: 'planning', code: `a build${agent}`, test: 'tests' })[name]).join(', then ')}.`
    : `This starts ${stage === 'plan' ? 'planning' : stage === 'test' ? 'testing' : 'a build'} in ${SERVICE[stage]}${agent}.` : '';
  const issue = Object.hasOwn(args, 'description') ? descriptionDestination(args, cardBefore, creationTarget) : github ? `${action === 'create_card' ? 'This opens or updates' : 'This updates'} its GitHub issue.` : '';
  return { startsWork, stages, github, text: [`${verb} ${label}${movement}.`, work, resumesBuild && 'A build follows successful planning.', issue].filter(Boolean).join(' ') };
}

function describe(payload, effects) {
  return `${effects.text} Approve it on the RFactory page.`;
}

module.exports = { mayCreateDescriptionIssue, deriveEffects, describe, cardWriteNeedsElevation, stopInProgress, cardBusy, DESCRIPTION_UNCONFIRMED, DESCRIPTION_CONFLICT, COMMENT_UNCONFIRMED, PLAN_UNCONFIRMED, revisedDescription };
