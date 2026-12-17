'use strict';

const STAGE = { plan_card: 'plan', code_card: 'code', test_card: 'test' };
const SERVICE = { plan: 'PFactory', code: 'AIFactory', test: 'TFactory' };
const WRITES = new Set(['create_card', 'update_card', 'move_card', 'reprioritise_card']);
const stageFor = (tier) => tier === 'hard' ? 'plan' : 'code';
const stateOf = (card, stage) => card?.stage_runs?.[stage]?.status;

function cardWriteNeedsElevation(action, args, effects) {
  return WRITES.has(action) && (action === 'create_card' || Object.hasOwn(args, 'tier') ||
    Object.hasOwn(args, 'status') || effects.stages.includes('code'));
}

function deriveEffects(action, args, cardBefore) {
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
  const work = startsWork ? action === 'run_card'
    ? `This starts ${stages.map((name) => ({ plan: 'planning', code: 'a build', test: 'tests' })[name]).join(', then ')}.`
    : `This starts ${stage === 'plan' ? 'planning' : stage === 'test' ? 'testing' : 'a build'} in ${SERVICE[stage]}.` : '';
  const issue = github ? `${action === 'create_card' ? 'This opens or updates' : 'This updates'} its GitHub issue.` : '';
  return { startsWork, stages, github, text: [`${verb} ${label}${movement}.`, work, resumesBuild && 'A build follows successful planning.', issue].filter(Boolean).join(' ') };
}

function describe(payload, effects) {
  return `${effects.text} Approve it on the RFactory page.`;
}

module.exports = { deriveEffects, describe, cardWriteNeedsElevation };
