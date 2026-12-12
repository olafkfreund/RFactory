'use strict';

const { isDeepStrictEqual: equal } = require('node:util');
const { hashOf, compare, compareAfter } = require('../bin/e2e-inventory.js');

const setKeyPattern = /^(olafkfreund|freundcloud)\/e2e-\d{8}-p1-\d+$/;
const keptProject = '5d78d4b9-35f9-4445-92c1-78f3ff60a494';
const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = (code) => { throw new Error(code); };

function buildRemovalPlan(approved, { only = null, phase = 'all' } = {}) {
  if (!object(approved) || approved.version !== 1 || !Array.isArray(approved.sets) || !object(approved.kept) ||
      !approved.sets.every(s => object(s) && typeof s.key === 'string' && ['remove', 'archive', 'held'].includes(s.state)) ||
      !Array.isArray(approved.scopes?.cluster) || !Array.isArray(approved.scopes?.p620)) fail('invalid-plan');
  if (hashOf(approved) !== approved.hash) fail('list-hash-mismatch');
  if (!['all', 'cfactory', 'github'].includes(phase)) fail('invalid-plan');
  const targets = approved.sets.filter(s => ['remove', 'archive'].includes(s.state) && (only === null || only === s.key));
  if (only !== null && (typeof only !== 'string' || !setKeyPattern.test(only) || targets.length !== 1)) fail('unknown-set');
  if (!targets.length) fail('nothing-to-remove');
  targets.sort((a, b) => order(a.key, b.key));
  const targetKeys = targets.map(s => s.key);
  if (new Set(approved.sets.map(s => s.key)).size !== approved.sets.length) fail('invalid-plan');
  const protectedProjects = new Set([keptProject, ...approved.scopes.cluster, ...approved.scopes.p620]);
  const protectedEntries = new Set([1, 2, approved.default_repository_id]);
  const cards = [], entries = [], repos = [], manual = [];
  for (const { key: setKey, github, entry, project, cards: rows, reasons, state, actions } of targets) {
    if (!Array.isArray(rows) || !rows.every(c => object(c) && typeof c.card_key === 'string') ||
        !Array.isArray(reasons) || (github !== null && typeof github?.full_name !== 'string') ||
        (entry !== null && typeof entry?.project !== 'string')) fail('invalid-plan');
    if (!setKeyPattern.test(setKey) || reasons.length || (github && !setKeyPattern.test(github.full_name.toLowerCase())) ||
        (entry && (protectedEntries.has(entry.id) || entry.is_default || protectedProjects.has(entry.aifactory_project_id))) ||
        (project && (protectedProjects.has(project.id) || project.repository_ids?.some(id => protectedEntries.has(id)))) ||
        rows.some(c => /^FCT-/i.test(c.card_key) || (c.repository_id != null && protectedEntries.has(c.repository_id)))) fail('protected-target');
    if ((github && (github.full_name.toLowerCase() !== setKey || typeof github.node_id !== 'string' || !github.node_id)) ||
        (entry && (!Number.isSafeInteger(entry.id) || entry.id <= 0 || entry.project.toLowerCase() !== setKey)) ||
        (!github && state === 'archive')) fail('invalid-plan');

    const expected = [];
    for (const cardKey of rows.map(c => c.card_key).sort(order)) {
      if (!cardKey.trim()) fail('invalid-plan');
      expected.push(`delete card ${cardKey}`);
      cards.push({ kind: 'cfactory_delete_card', setKey, cardKey });
    }
    if (entry) {
      expected.push(`delete entry ${entry.id}`);
      entries.push({ kind: 'cfactory_delete_git_repository', setKey, repositoryId: entry.id });
      if (entry.aifactory_project_id != null) {
        expected.push(`unregister aifactory project ${entry.aifactory_project_id}`);
        manual.push({ kind: 'manual_aifactory_unregister', setKey, projectId: entry.aifactory_project_id });
      }
    }
    if (github) {
      const verb = state === 'archive' ? 'archive' : 'delete';
      expected.push(`${verb} repository ${github.full_name}`);
      repos.push({ kind: `github_${verb}_repo`, setKey, fullName: github.full_name, nodeId: github.node_id });
    }
    if (!equal(actions, expected)) fail('invalid-plan');
  }
  const steps = [...(phase === 'github' ? [] : [...cards, ...entries]), ...(phase === 'cfactory' ? [] : repos)];
  return { targetKeys, steps, manual };
}

// The fresh inventory reclassifies GitHub-only sets once their CFactory entry disappears.
// Compare those sets by surviving resources, and every other set by its complete record.
function comparePartial(approved, fresh, options, intermediate) {
  const { targetKeys } = buildRemovalPlan(approved, options);
  const remaining = new Map(fresh.sets.map(s => [s.key, s]));
  const entries = new Set([...fresh.kept.entries, ...fresh.sets.map(s => s.entry).filter(Boolean)].map(e => e.id));
  const projects = new Set([...fresh.kept.projects, ...fresh.sets.map(s => s.project).filter(Boolean)].map(p => p.id));
  const cards = new Set([...fresh.kept.cards, ...fresh.sets.flatMap(s => s.cards.map(c => c.card_key))]);
  const changes = [];
  for (const field of ['kept', 'default_repository_id', 'scopes', 'holds', 'version']) {
    if (!equal(approved[field], fresh[field])) changes.push(`changed ${field}`);
  }
  for (const set of approved.sets) {
    const now = remaining.get(set.key);
    remaining.delete(set.key);
    if (!targetKeys.includes(set.key)) {
      if (!equal(set, now)) changes.push(`changed ${set.key}`);
      continue;
    }
    if (set.entry && entries.has(set.entry.id)) changes.push(`changed ${set.key} entry remains`);
    if (set.project && projects.has(set.project.id)) changes.push(`changed ${set.key} project remains`);
    for (const card of set.cards) {
      if (cards.has(card.card_key)) changes.push(`changed ${set.key} card ${card.card_key} remains`);
    }

    if (intermediate && set.github) {
      if (!equal(set.github, now?.github)) changes.push(`changed ${set.key} github`);
    } else if (!intermediate && set.state === 'archive') {
      if (now?.github?.archived !== true || now.github.full_name !== set.github.full_name || now.github.node_id !== set.github.node_id)
        changes.push(`changed ${set.key} archive incomplete`);
    } else if (now) changes.push(`changed ${set.key} repository remains`);
    if (now && (now.entry || now.project || now.cards.length)) changes.push(`changed ${set.key} CFactory resources`);
  }
  for (const key of remaining.keys()) changes.push(`new set ${key}`);
  return changes;
}

function compareBeforePhase(approved, fresh, { only = null, phase = 'all' } = {}) {
  return phase === 'github' ? comparePartial(approved, fresh, { only, phase }, true) : compare(approved, fresh);
}

function compareAfterPhase(approved, fresh, { only = null, phase = 'all' } = {}) {
  if (only === null && phase !== 'cfactory') return compareAfter(approved, fresh);
  return comparePartial(approved, fresh, { only, phase }, phase === 'cfactory');
}

module.exports = { buildRemovalPlan, compareBeforePhase, compareAfterPhase };
