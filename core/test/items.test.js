'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mapGithub, mapJira, mapGitlab, summarise } = require('../src/items.js');

const jiraScope = { source: { flagged_field: 'customfield_10021' },
  mapping: { status: { Waiting: 'blocked', Parked: 'left', 42: 'done', Invalid: 'closed' } } };
const jiraIssue = (name, category, extra = {}) => ({ key: 'ABC-12',
  fields: { summary: 'Example', status: { name, statusCategory: { key: category } }, ...extra } });

test('Jira first matching rule wins and all states are counted', () => {
  const flagged = { customfield_10021: [{ value: 'Impediment' }] };
  const rows = [
    [null, 'done', flagged, 'unknown', 'J0'],
    ['Waiting', undefined, {}, 'blocked', 'J1'],
    ['Complete', 'done', flagged, 'done', 'J2'],
    ['Working', 'indeterminate', flagged, 'blocked', 'J3'],
    ['Working', 'indeterminate', {}, 'in_progress', 'J4'],
    ['Open', 'new', {}, 'left', 'J5'],
    ['Other', 'archived', flagged, 'unknown', 'J6'],
    ['Parked', 'done', flagged, 'left', 'J1'],
    ['Invalid', 'new', flagged, 'blocked', 'J3'],
  ];
  const items = mapJira(rows.map(([name, category, fields]) => jiraIssue(name, category, fields)), jiraScope);
  for (const [i, [name, , , state, rule]] of rows.entries()) {
    expectRule(items[i], state, rule, 'observed');
    assert.equal(items[i].source_state, name);
  }
  assert.deepEqual(summarise(items), { done: 1, in_progress: 1, blocked: 3, left: 2, unknown: 2 });
});

test('Jira ignores non-string status names, unrecognised categories and malformed flags', () => {
  const check = (issue, state, rule, scope = jiraScope) =>
    expectRule(mapJira([issue], scope)[0], state, rule, 'observed');
  for (const name of [42, {}, '']) check(jiraIssue(name, 'done'), 'unknown', 'J0');
  check(null, 'unknown', 'J0');
  const flag = { customfield_10021: ['Impediment'] };
  check({ fields: { status: { name: 'Open' }, ...flag } }, 'unknown', 'J6');
  for (const category of [undefined, 'archived']) check(jiraIssue('Open', category, flag), 'unknown', 'J6');
  for (const value of ['Impediment', [], null, {}]) {
    check(jiraIssue('Open', 'new', { customfield_10021: value }), 'left', 'J5');
  }
  check(jiraIssue('Open', 'new', flag), 'left', 'J5', { source: {} });
  for (const name of ['constructor', 'toString']) check(jiraIssue(name, 'new'), 'left', 'J5');
});

test('Jira items expose display names only and normalise timestamps', () => {
  const [assigned, unassigned, malformed] = mapJira([
    jiraIssue('Open', 'new', { assignee: { displayName: 'A Reader', emailAddress: 'private@example.com', accountId: 'hidden-account' },
      updated: '2026-11-20T10:00:00.000+0100' }),
    jiraIssue('Working', 'indeterminate', { assignee: null, updated: 'soon' }),
    jiraIssue('Open', 'new', { updated: { toString: null } }),
  ], jiraScope);
  assert.deepEqual(assigned, { id: 'ABC-12', kind: 'issue', title: 'Example', url: '', state: 'left', source_state: 'Open',
    rule: 'J5', basis: 'observed', assignees: ['A Reader'], updated_at: '2026-11-20T09:00:00.000Z', evidence: [] });
  assert.deepEqual(unassigned.assignees, []);
  assert.equal(unassigned.updated_at, null);
  assert.equal(malformed.updated_at, null);
  assert.doesNotMatch(JSON.stringify([assigned, unassigned]), /private@example\.com|hidden-account/);
});

const mapping = { board: { 'In review': 'in_progress', Parked: 'left' } };
const iss = (number, o = {}) => ({ number, title: `t${number}`, state: 'open', html_url: `u${number}`, labels: [], assignees: [], ...o });
const run = (issues, extra = {}) => mapGithub({ repo: 'o/r', issues, pulls: [], checks: {}, projectStatus: {}, ...extra }, mapping);
const one = (items, n) => items.find((i) => i.id === `o/r#${n}`);
const expectRule = (i, state, rule, basis) => assert.deepEqual([i.state, i.rule, i.basis], [state, rule, basis]);

test('rule 1 mapped board status', () => {
  expectRule(one(run([iss(1)], { projectStatus: { 1: 'Parked' } }), 1), 'left', '1', 'observed');
});
test('rule 1 unmapped board status -> unknown', () => {
  expectRule(one(run([iss(1)], { projectStatus: { 1: 'Weird' } }), 1), 'unknown', '1-unmapped', 'observed');
});
test('rule 2 closed issue / merged PR', () => {
  const r = run([iss(1, { state: 'closed' })], { pulls: [{ number: 2, title: 'p', state: 'closed', merged: true }] });
  expectRule(one(r, 1), 'done', '2', 'observed');
  expectRule(one(r, 2), 'done', '2', 'observed');
});
test('rule 3a blocked label, also when assigned', () => {
  expectRule(one(run([iss(1, { labels: [{ name: 'blocked' }], assignees: [{ login: 'a' }] })]), 1), 'blocked', '3a', 'observed');
});
test('rule 3b failing check on linked open PR', () => {
  const r = run([iss(1)], { pulls: [{ number: 5, state: 'open', closingIssuesReferences: [1] }], checks: { 5: [{ name: 'ci', conclusion: 'failure' }] } });
  expectRule(one(r, 1), 'blocked', '3b', 'inferred');
});
test('rule 3b checks every linked open PR before rule 4', () => {
  const r = run([iss(1)], { pulls: [
    { number: 5, state: 'open', closingIssuesReferences: [1] },
    { number: 6, state: 'open', closingIssuesReferences: [1] },
  ], checks: { 5: [{ name: 'ok', conclusion: 'success' }], 6: [{ name: 'ci', conclusion: 'failure' }] } });
  expectRule(one(r, 1), 'blocked', '3b', 'inferred');
  assert.ok(one(r, 1).evidence.includes('check failing on #6: ci'));
});
test('rule 4 linked open PR', () => {
  const r = run([iss(1)], { pulls: [{ number: 5, state: 'open', closingIssuesReferences: [1] }] });
  expectRule(one(r, 1), 'in_progress', '4', 'inferred');
});
test('rule 5 open; assigned but idle stays left', () => {
  expectRule(one(run([iss(1, { assignees: [{ login: 'a' }] })]), 1), 'left', '5', 'observed');
});
test('closed with failing CI is done, CI failure in evidence', () => {
  const r = run([iss(1, { state: 'closed' })], { pulls: [{ number: 5, state: 'closed', merged: true, closingIssuesReferences: [1] }], checks: { 5: [{ name: 'ci', conclusion: 'failure' }] } });
  expectRule(one(r, 1), 'done', '2', 'observed');
  assert.ok(one(r, 1).evidence.some((e) => e.includes('ci')));
});
test('mapped board status wins over closed', () => {
  expectRule(one(run([iss(1, { state: 'closed' })], { projectStatus: { 1: 'In review' } }), 1), 'in_progress', '1', 'observed');
});
test('unmapped board status over closed -> unknown, no fall-through', () => {
  expectRule(one(run([iss(1, { state: 'closed' })], { projectStatus: { 1: 'Weird' } }), 1), 'unknown', '1-unmapped', 'observed');
});
test('PR present in issues is deduplicated', () => {
  const r = run([iss(5, { pull_request: {} })], { pulls: [{ number: 5, state: 'open' }] });
  assert.equal(r.length, 1);
  assert.equal(r[0].kind, 'pull_request');
});
test('link evidence names closingIssuesReferences vs body Fixes #n', () => {
  const r = run([iss(1), iss(2)], { pulls: [
    { number: 5, state: 'open', closingIssuesReferences: [1] },
    { number: 6, state: 'open', body: 'Fixes #2' },
  ] });
  assert.ok(one(r, 1).evidence.some((e) => e.includes('closingIssuesReferences')));
  assert.ok(one(r, 2).evidence.some((e) => e.includes('body') && e.includes('Fixes #2')));
});
test('closed unmerged PR is not done', () => {
  expectRule(one(run([], { pulls: [{ number: 3, state: 'closed', merged: false }] }), 3), 'unknown', 'closed-unmerged', 'observed');
});
test('summarise counts per state', () => {
  const s = summarise(run([iss(1), iss(2, { state: 'closed' })]));
  assert.deepEqual(s, { done: 1, in_progress: 0, blocked: 0, left: 1, unknown: 0 });
});

const gitlabProject = 'group/sub-group/project';
const gitlabScope = {
  source: { status_label_prefix: 'status::' },
  mapping: { labels: { 'status::waiting': 'blocked', 'status::parked': 'left', Parked: 'left', Invalid: 'closed' } },
};
const gitlabRow = (iid, extra = {}) => ({ iid, title: `Item ${iid}`, state: 'opened', ...extra });
const gitlab = (issues, mergeRequests = [], scope = gitlabScope) =>
  mapGitlab({ project: gitlabProject, issues, mergeRequests }, scope);

test('GitLab status labels take precedence and only own valid mappings count', () => {
  const rows = [
    [{ state: 'closed', labels: ['status::waiting', 'status::parked', 'status::new'] }, 'unknown', '1-unmapped', 'status::new'],
    [{ state: 'closed', labels: ['status::waiting', 'status::parked'] }, 'unknown', '1-conflict', 'status::waiting, status::parked'],
    [{ state: 'closed', labels: ['status::parked', 'Parked', 'blocked'] }, 'left', '1', 'status::parked, Parked'],
    [{ labels: ['constructor', 'toString', 'Invalid'] }, 'left', '5', 'opened'],
  ];
  const items = gitlab(rows.map(([fields], i) => gitlabRow(i + 1, fields)));
  for (const [i, [, state, rule, sourceState]] of rows.entries()) {
    expectRule(items[i], state, rule, 'observed');
    assert.equal(items[i].source_state, sourceState);
  }
  const [own, inherited] = gitlab([
    gitlabRow(1, { labels: ['constructor'] }),
    gitlabRow(2, { labels: ['toString'] }),
  ], [], { source: { status_label_prefix: 'to' }, mapping: { labels: { constructor: 'done' } } });
  expectRule(own, 'done', '1', 'observed');
  expectRule(inherited, 'unknown', '1-unmapped', 'observed');
  assert.equal(inherited.source_state, 'toString');
});

test('GitLab links MRs by description and records pipeline evidence independently of state', () => {
  const issues = [
    gitlabRow(1), gitlabRow(2, { state: 'closed' }), gitlabRow(3, { labels: ['blocked'] }),
    gitlabRow(4), gitlabRow(5, { assignees: [{ username: 'reader' }], labels: ['Blocked'] }), gitlabRow(6),
  ];
  const mergeRequests = [
    gitlabRow(1, { description: 'Fixes #1; closes #4', head_pipeline: { status: 'success' } }),
    gitlabRow(2, { description: 'Resolves: #1 and fixes #2 and closes #3', head_pipeline: { status: 'failed' } }),
    gitlabRow(3, { state: 'closed', labels: ['blocked'], description: 'Fixes #6', head_pipeline: { status: 'canceled' } }),
    gitlabRow(4, { state: 'merged', labels: ['blocked'] }),
    gitlabRow(5, { head_pipeline: { status: 'canceled' } }),
    gitlabRow(6, { head_pipeline: { status: 'cancelled' } }),
    gitlabRow(7, { labels: ['blocked'], head_pipeline: { status: 'failed' } }),
  ];
  const raw = { project: gitlabProject, issues, mergeRequests };
  const before = structuredClone(raw);
  const items = mapGitlab(raw, gitlabScope);
  const item = (suffix) => items.find(({ id }) => id === gitlabProject + suffix);
  const expected = [
    ['#1', 'blocked', '3b', 'inferred'], ['#2', 'done', '2', 'observed'], ['#3', 'blocked', '3a', 'observed'],
    ['#4', 'in_progress', '4', 'inferred'], ['#5', 'left', '5', 'observed'], ['#6', 'left', '5', 'observed'],
    ['!1', 'in_progress', '4', 'inferred'], ['!2', 'blocked', '3b', 'inferred'], ['!3', 'unknown', 'closed-unmerged', 'observed'],
    ['!4', 'done', '2', 'observed'], ['!5', 'blocked', '3b', 'inferred'], ['!6', 'in_progress', '4', 'inferred'],
    ['!7', 'blocked', '3a', 'observed'],
  ];
  for (const [suffix, state, rule, basis] of expected) expectRule(item(suffix), state, rule, basis);
  assert.equal(item('#1').kind, 'issue');
  assert.equal(item('!1').kind, 'merge_request');
  assert.deepEqual(item('#1').evidence, [
    'linked MR !1 via description "Fixes #1"', 'linked MR !2 via description "Resolves: #1"', 'pipeline failed on !2',
  ]);
  assert.deepEqual(item('#2').evidence, ['linked MR !2 via description "fixes #2"', 'pipeline failed on !2']);
  assert.deepEqual(item('#6').evidence, ['linked MR !3 via description "Fixes #6"', 'pipeline canceled on !3']);
  assert.deepEqual(item('!2').evidence, ['pipeline failed on !2']);
  assert.deepEqual(item('!5').evidence, ['pipeline canceled on !5']);
  assert.deepEqual(item('!6').evidence, []);
  assert.deepEqual(summarise(items), { done: 2, in_progress: 3, blocked: 5, left: 2, unknown: 1 });
  assert.deepEqual(raw, before);
});

test('GitLab keeps unknown states and normalises assignees and update times', () => {
  const [locked, missing, malformed, mr] = gitlab([
    gitlabRow(1, { state: 'locked', updated_at: '2026-11-20T10:00:00.000+0100', assignees: [
      { username: 'reader', email: 'private@example.com', avatar_url: 'https://example.com/avatar' },
      { email: 'another@example.com' }, { username: 123 }, null, 'display-name',
    ] }),
    gitlabRow(2, { state: undefined, updated_at: 'soon' }),
    gitlabRow(3, { state: null, updated_at: { toString: null } }),
  ], [gitlabRow(1, { state: 'locked', description: 42 })], {});
  assert.deepEqual(locked, {
    id: `${gitlabProject}#1`, kind: 'issue', title: 'Item 1', url: '', state: 'unknown',
    source_state: 'locked', rule: 'unknown-state', basis: 'observed', assignees: ['reader'],
    updated_at: '2026-11-20T09:00:00.000Z', evidence: [],
  });
  for (const item of [missing, malformed, mr]) {
    expectRule(item, 'unknown', 'unknown-state', 'observed');
    assert.equal(item.updated_at, null);
    assert.deepEqual(item.assignees, []);
  }
  assert.equal(missing.source_state, '');
  assert.equal(malformed.source_state, '');
  assert.equal(mr.source_state, 'locked');
});

test('GitLab URLs require the exact host, project and item path format', () => {
  const base = `https://gitlab.com/${gitlabProject}`;
  const validIssue = 'https://gitlab.com/Group/Sub-Group/Project/-/issues/1';
  const validMr = `${base}/-/merge_requests/1`;
  const invalid = [
    'javascript:alert(1)', 'http://gitlab.com/group/sub-group/project/-/issues/1',
    'https://gitlab.com.evil.test/group/sub-group/project/-/issues/1',
    'https://gitlab.com@evil.test/group/sub-group/project/-/issues/1',
    'https://gitlab.com/other/sub-group/project/-/issues/1', `${base}-other/-/issues/1`,
    `${base}/../project/-/issues/1`, `${base}/-/issues/1?q=2`, `${base}/-/issues/1#note`,
    `${base}/-/issues/1\n`, `${base}/-/issues/1/`, `${base}/-/issues/%31`, `${base}/-/pipelines/1`, null,
  ];
  const items = gitlab(
    [validIssue, ...invalid].map((web_url, i) => gitlabRow(i + 1, { web_url })),
    [gitlabRow(1, { web_url: validMr })],
  );
  assert.deepEqual(items.map(({ url }) => url), [validIssue, ...invalid.map(() => ''), validMr]);
});

test('closing references use unambiguous whitespace and scan large descriptions promptly', () => {
  const description = 'Closes : reference pending\nFixes issues elsewhere\n'.repeat(12000) + 'Resolves  :  #1';
  const start = performance.now();
  const [issue] = gitlab([gitlabRow(1)], [gitlabRow(2, { description })]);
  assert.ok(performance.now() - start < 500);
  assert.equal(issue.state, 'in_progress');
  const source = require('node:fs').readFileSync(require.resolve('../src/items.js'), 'utf8');
  assert.ok(!source.includes(String.raw`\s*:?\s+`), 'closing reference has overlapping whitespace quantifiers');
});
