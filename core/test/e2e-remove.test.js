'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildRemovalPlan, compareBeforePhase, compareAfterPhase } = require('../tools/e2e-remove.js');
const { hashOf } = require('../bin/e2e-inventory.js');

function fixture() {
  const sets = ['remove', 'archive', 'held'].map((state, i) => {
    const id = i + 10;
    const fullName = 'olafkfreund/e2e-20261212-P1-' + id;
    return { key: fullName.toLowerCase(), state, reasons: state === 'held' ? ['named'] : [],
      github: { full_name: fullName, node_id: 'node-' + id, archived: false },
      project: { id: 'p' + id, repository_ids: [id] },
      entry: { id, aifactory_project_id: 'p' + id, project: fullName },
      cards: [{ card_key: 'E2E-' + id }], factories: {},
      actions: state === 'held' ? [] : ['delete card E2E-' + id, 'delete entry ' + id,
        'unregister aifactory project p' + id, (state === 'archive' ? 'archive' : 'delete') + ' repository ' + fullName] };
  });
  const record = { version: 1, default_repository_id: 3, sets, scopes: { cluster: [], p620: [] },
    kept: { cards: [], entries: [], projects: [] } };
  record.hash = hashOf(record);
  return record;
}

test('plans cards first, then entries, then exact GitHub deletes or archives', () => {
  const record = fixture();
  record.sets.reverse();
  record.hash = hashOf(record);
  const { targetKeys, steps, manual } = buildRemovalPlan(record);
  assert.deepEqual(targetKeys, [record.sets[2].key, record.sets[1].key]);
  assert.deepEqual(steps.map(s => s.kind), ['cfactory_delete_card', 'cfactory_delete_card',
    'cfactory_delete_git_repository', 'cfactory_delete_git_repository', 'github_delete_repo', 'github_archive_repo']);
  assert.deepEqual(manual.map(s => s.projectId), ['p10', 'p11']);
});

test('only selects one eligible exact key and phase filters executable steps', () => {
  const record = fixture();
  const only = record.sets[1].key;
  assert.deepEqual(buildRemovalPlan(record, { only, phase: 'github' }).steps, [{
    kind: 'github_archive_repo', setKey: only, fullName: record.sets[1].github.full_name, nodeId: 'node-11' }]);
  assert.deepEqual(buildRemovalPlan(record, { only, phase: 'cfactory' }).steps, [
    { kind: 'cfactory_delete_card', setKey: only, cardKey: 'E2E-11' },
    { kind: 'cfactory_delete_git_repository', setKey: only, repositoryId: 11 }]);
  for (const key of ['*', only + '*', only.toUpperCase(), only + '999', record.sets[2].key]) {
    assert.throws(() => buildRemovalPlan(record, { only: key }), /unknown-set/);
  }
  assert.throws(() => buildRemovalPlan(record, { phase: 'other' }), /invalid-plan/);
  record.sets = record.sets.slice(2);
  record.hash = hashOf(record);
  assert.throws(() => buildRemovalPlan(record), /nothing-to-remove/);
});

test('binds both the record hash and the exact ordered approval text', () => {
  const record = fixture();
  record.sets[0].actions.reverse();
  assert.throws(() => buildRemovalPlan(record), /list-hash-mismatch/);
  record.hash = hashOf(record);
  assert.throws(() => buildRemovalPlan(record), /invalid-plan/);
  record.version = 2;
  record.hash = hashOf(record);
  assert.throws(() => buildRemovalPlan(record), /invalid-plan/);
});

test('refuses protected targets even when the list is rehashed and the phase skips that resource', () => {
  const changes = [
    ...[1, 2, 3].map(id => s => { s.entry.id = id; }),
    s => { s.project.id = '5d78d4b9-35f9-4445-92c1-78f3ff60a494'; },
    ...['cluster', 'p620'].map(scope => (s, r) => r.scopes[scope].push(s.project.id)),
    ...['FCT-164', 'FCT-165', 'fct-222'].map(key => s => { s.cards[0].card_key = key; }),
    ...['olafkfreund/tfactory-testing', 'olafkfreund/aifactory-demo', 'freundcloud/other',
      'other/e2e-20261212-P1-10'].map(name => s => { s.github.full_name = name; }),
    s => s.reasons.push('running-work'),
  ];
  for (const change of changes) {
    const record = fixture();
    change(record.sets[0], record);
    record.hash = hashOf(record);
    for (const phase of ['cfactory', 'github']) {
      assert.throws(() => buildRemovalPlan(record, { phase }), /protected-target/);
    }
  }
});

function afterCfactory(approved, only = null) {
  const fresh = structuredClone(approved);
  for (const s of fresh.sets.filter(s => s.state !== 'held' && (!only || s.key === only))) {
    Object.assign(s, { cards: [], entry: null, project: null, state: 'held', reasons: ['unpaired'], actions: [] });
  }
  return fresh;
}

test('both sides of the phase boundary require unchanged GitHub facts and complete CFactory removal', () => {
  const record = fixture();
  for (const only of [null, record.sets[0].key]) {
    const fresh = afterCfactory(record, only);
    for (const check of [f => compareAfterPhase(record, f, { only, phase: 'cfactory' }),
      f => compareBeforePhase(record, f, { only, phase: 'github' })]) {
      assert.deepEqual(check(fresh), []);
      for (const change of [
        f => { f.sets[0].github.node_id = 'replacement'; },
        f => f.kept.cards.push('E2E-10'),
        f => { f.sets[1].entry = record.sets[0].entry; },
        f => f.kept.projects.push(record.sets[0].project),
        f => f.sets.push({ ...record.sets[2], key: record.sets[2].key + '0' }),
        f => { f.sets[1].github.archived = true; },
        f => { f.sets[2].cards = []; },
        f => { f.default_repository_id = 11; },
        f => f.scopes.cluster.push('p10'),
      ]) {
        const drift = structuredClone(fresh);
        change(drift);
        assert.ok(check(drift).length);
      }
    }
  }
  for (const phase of ['all', 'cfactory']) {
    assert.deepEqual(compareBeforePhase(record, record, { phase }), []);
    assert.ok(compareBeforePhase(record, afterCfactory(record), { phase }).length);
  }
});

test('single-set and full final checks distinguish removal from archive', () => {
  const record = fixture();
  for (const i of [0, 1]) {
    const only = record.sets[i].key;
    const fresh = afterCfactory(record, only);
    if (i === 0) fresh.sets.shift();
    else fresh.sets[i].github.archived = true;
    for (const phase of ['all', 'github']) {
      assert.deepEqual(compareAfterPhase(record, fresh, { only, phase }), []);
      assert.ok(compareAfterPhase(record, fresh, { phase }).length);
      const drift = structuredClone(fresh);
      drift.sets.at(-1).factories = { unexpected: true };
      assert.ok(compareAfterPhase(record, drift, { only, phase }).length);
    }
  }
  const fresh = afterCfactory(record);
  fresh.sets.shift();
  fresh.sets[0].github.archived = true;
  assert.deepEqual(compareAfterPhase(record, fresh), []);
});
