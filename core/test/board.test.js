'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRedactor } = require('../src/redact.js');
const { projectBoard } = require('../src/share/board.js');
const { createCfactorySource } = require('../src/sources/cfactory.js');
const { encode } = require('../../desktop/runner/protocol.js');

const repos = { default_repository_id: 1, repositories: [
  { id: 1, project: 'owner/default', is_default: true },
  { id: 2, project: 'owner/board' },
] };
const redactor = makeRedactor([]);
const card = (key, status = 'ready', extra = {}) => ({ card_key: key, repository_id: 2, title: key, status, updated_at: '2026-11-01', ...extra });
const view = (cards) => projectBoard(cards, repos, 2, 'owner/board', redactor, '2026-11-19T12:00:00.000Z');
const size = (board) => Buffer.byteLength(JSON.stringify(board), 'utf8');

test('boardView reads cards and repositories within one budget and projects only the selected repository', async () => {
  const calls = [];
  const client = { async callTool({ name, arguments: args }) {
    calls.push({ name, args });
    return { content: [{ text: JSON.stringify(name === 'cfactory_list_cards' ? { cards: [
      card('OWN'), card('FOREIGN', 'ready', { repository_id: 1 }),
      card('FALLBACK', 'ready', { repository_id: null, issue_ref: 'owner/board#2' }),
      card('DEFAULT', 'ready', { repository_id: null, issue_ref: 'other/repo#3' }),
    ] } : repos) }] };
  } };
  const result = await createCfactorySource({ client, repositoryId: 2, redactor }).boardView();
  assert.deepEqual(result.cards.map((item) => item.key), ['OWN', 'FALLBACK']);
  assert.deepEqual(calls.map((call) => call.name).sort(), ['cfactory_list_cards', 'cfactory_list_git_repositories']);
  assert.ok(calls.every((call) => Object.keys(call.args).length === 0));
});

test('project board includes both repositories, excludes deleted and mismatched cards, and fits the guest frame', async () => {
  const cards = [
    card('A', 'ready', { repository_id: 1, title: 'First', issue_ref: 'owner/default#1' }),
    card('B', 'ready', { title: 'ø'.repeat(120), issue_ref: 'owner/board#2' }),
    card('SECRET', 'ready', { title: 'password: private', issue_ref: 'owner/board#4' }),
    card('DELETED', 'ready', { deleted_at: 'now' }),
    card('MISMATCH', 'ready', { issue_ref: 'owner/default#3' }),
  ];
  const client = { async callTool({ name }) { return { content: [{ text: JSON.stringify(name === 'cfactory_list_cards' ? { cards } : repos) }] }; } };
  const source = createCfactorySource({ client, repositoryId: 1, redactor });
  const result = await source.forRepositories([1, 2], { name: 'Both' }).boardView();
  assert.equal(result.project, 'Both');
  assert.deepEqual(result.cards.map((item) => [item.key, item.title.slice(0, 10)]),
    [['A', '[default] '], ['B', '[board] øø'], ['SECRET', '[board] [t']]);
  assert.equal(result.cards[2].title, '[board] [title hidden]');
  assert.ok(result.cards.every((item) => Array.from(item.title).length <= 120));
  assert.equal(Array.from(result.cards[1].title).length, 120);
  const frame = encode({ type: 'view-open', share_id: 'share', nonce: 'nonce', view: 'board', data: result });
  assert.equal(frame.readUInt32BE(0), frame.length - 4);
  const one = await source.forRepositories([2]).boardView();
  assert.equal(JSON.stringify(one), JSON.stringify(projectBoard(cards.filter((item) => ['B', 'SECRET'].includes(item.card_key)), repos, 2,
    'owner/board', redactor, one.at)));
});

test('projection includes only approved fields and valid types', () => {
  const result = view([card('A', 'ready', { title: 'A title', priority: 4, tier: 'low', description: 'PRIVATE',
    acceptance_criteria: ['PRIVATE'], comments: ['PRIVATE'], assignee: 'private@example.com', url: 'https://private', logs: 'PRIVATE' })]);
  assert.deepEqual(Object.keys(result), ['project', 'at', 'columns', 'cards']);
  assert.deepEqual(result.cards[0], { key: 'A', title: 'A title', column: 'ready', priority: 4, tier: 'low',
    stages: { plan: 'none', code: 'none', test: 'none' } });
  assert.equal(result.columns.ready.total, 1);
  assert.equal(result.columns.ready.shown, 1);
  assert.equal(result.columns.ready.omitted, 0);
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
  assert.deepEqual(view([card('A', 'ready', { priority: 'high', tier: 'standard' })]).cards[0].priority, null);
  assert.deepEqual(view([card('A', 'ready', { priority: 'high', tier: 'standard' })]).cards[0].tier, null);
  const bounded = projectBoard([card('K'.repeat(20), 'ready', { title: 'ø'.repeat(125) })], repos, 2,
    'p'.repeat(90), redactor, '2026-11-19T12:00:00.000Z');
  assert.equal(bounded.project.length, 80);
  assert.equal(bounded.cards[0].key.length, 16);
  assert.equal(Array.from(bounded.cards[0].title).length, 120);
});

test('redacts every source string before guarding and truncating titles', () => {
  const secret = 'cfk_ABCDEFGHIJKLMNOP';
  const safe = makeRedactor([]);
  const result = projectBoard([
    card('A', 'ready', { title: `Bearer ${secret}` }),
    card('B', 'ready', { title: 'DB password: horse-battery' }),
    card('C', 'ready', { title: `${'x'.repeat(119)} password: horse-battery` }),
    card('D', 'ready', { title: `password=horse-battery` }),
  ], repos, 2, 'owner/board', safe, '2026-11-19T12:00:00.000Z');
  assert.ok(!JSON.stringify(result).includes(secret));
  assert.equal(result.cards[0].title, 'Bearer [redacted]');
  assert.deepEqual(result.cards.slice(1).map((item) => item.title), ['[title hidden]', '[title hidden]', '[title hidden]']);
  assert.ok(result.cards.every((item) => Array.from(item.title).length <= 120));
  assert.equal(projectBoard([], repos, 2, 'password=horse-battery', safe, '2026-11-19T12:00:00.000Z').project,
    'password=[redacted]');
});

test('all stage states use the latest run per stage', () => {
  const statuses = ['queued', 'dispatched', 'running', 'in_progress', 'succeeded', 'done', 'failed', 'error', 'completed'];
  const expected = ['queued', 'queued', 'running', 'running', 'done', 'done', 'failed', 'failed', 'unknown'];
  const cards = statuses.map((status, index) => card(String(index), 'ready', { stage_runs: {
    plan: [{ status: 'failed' }, { status }], code: { status }, test: { status },
  } }));
  const result = view(cards);
  assert.deepEqual(result.cards.map((item) => item.stages.plan), expected);
  assert.deepEqual(result.cards.map((item) => item.stages.code), expected);
  assert.deepEqual(result.cards.map((item) => item.stages.test), expected);
  assert.equal(view([card('A')]).cards[0].stages.plan, 'none');
});

test('unknown status is counted in backlog and omitted', () => {
  const result = view([card('A', 'archived'), card('B', 'backlog')]);
  assert.deepEqual(result.cards.map((item) => item.key), ['B']);
  assert.deepEqual(result.columns.backlog, { total: 2, shown: 1, omitted: 1 });
});

test('UTF-8 JSON cap trims done first, then oldest cards, and updates omitted counts', () => {
  const large = `${'ø😀"\\'.repeat(55)}`;
  const cards = [card('OLD', 'ready', { title: large, updated_at: '2026-01-01' }),
    card('NEW', 'ready', { title: large, updated_at: '2026-03-01' }),
    card('DONE', 'done', { title: large, updated_at: '2026-04-01' })];
  for (let index = 0; index < 114; index++) cards.push(card(`R${index}`, 'ready', { title: large, updated_at: '2026-05-01' }));
  const result = view(cards);
  assert.ok(size(result) <= 48 * 1024);
  assert.ok(result.columns.done.omitted === 1);
  assert.ok(!result.cards.some((item) => item.key === 'DONE'));
  assert.ok(!result.cards.some((item) => item.key === 'OLD'));
  assert.ok(result.cards.some((item) => item.key === 'NEW'));
  assert.equal(result.columns.ready.total, result.columns.ready.shown + result.columns.ready.omitted);
  assert.equal(result.columns.done.total, result.columns.done.shown + result.columns.done.omitted);
});

test('fixed fields over the cap return too-large', () => {
  const result = projectBoard([], repos, 2, 'owner/board', redactor, 'x'.repeat(49 * 1024));
  assert.deepEqual(result, { error: 'too-large' });
});

function shareFixture(cards, repositoryList = structuredClone(repos), guard = redactor) {
  const client = { async callTool({ name }) {
    const result = name === 'cfactory_list_cards' ? { cards } : repositoryList;
    return { content: [{ text: JSON.stringify(result) }] };
  } };
  return createCfactorySource({ client, repositoryId: 2, redactor: guard });
}

test('cardView shares exactly the selected scoped row even when the full board trims it', async () => {
  const selected = card('FCT-12', 'done', { repository_id: null, issue_ref: 'owner/board#12',
    description: 'MEMBER-ONLY-MARKER', title: 'Fix build', priority: 2, tier: 'hard',
    stage_runs: { plan: { status: 'succeeded' }, code: [{ status: 'dispatched' }], test: { status: 'constructor' } } });
  const cards = [selected, card('FCT-12', 'ready', { deleted_at: 'today' }),
    card('FCT-12', 'ready', { issue_ref: 'owner/default#12' }), card('FCT-12', 'ready', { repository_id: 1 }),
    ...Array.from({ length: 160 }, (_, i) => card('OTHER-' + i, 'ready', { title: '😀'.repeat(120) }))];
  const legacy = shareFixture(cards);
  for (const source of [legacy, legacy.forRepositories([2], { name: 'Current metadata' })]) {
    const key = 'FCT-12';
    assert.deepEqual(await source.resolveShareCard(key), { repository_id: 2, card_key: key });
    const project = 'Approved label 😀';
    const frame = await source.cardView(key, 2, project);
    assert.equal(new Date(frame.at).toISOString(), frame.at);
    assert.deepEqual(frame, { project, repository_id: 2, at: frame.at, card: { key, title: 'Fix build',
      column: 'done', priority: 2, tier: 'hard', stages: { plan: 'done', code: 'queued', test: 'unknown' } } });
    assert.ok(!JSON.stringify(frame).includes('MEMBER-ONLY-MARKER'));
  }
  assert.ok(!view(cards.filter((row) => row === selected || row.card_key !== 'FCT-12')).cards.some((row) => row.key === 'FCT-12'));
});

test('card reads recheck exact key, uniqueness, repository and safe projection', async () => {
  const key = 'FCT-12';
  const selected = card(key, 'ready', { title: 'x'.repeat(120) + ' password: private' });
  const cards = [selected];
  const repositories = structuredClone(repos);
  const legacy = shareFixture(cards, repositories);
  const source = legacy.forRepositories([1, 2]);
  const read = () => source.cardView(key, 2, 'Both');
  assert.equal((await read()).card.title, '[board] [title hidden]');
  selected.repository_id = 1;
  await assert.rejects(read, /^Error: card-unavailable$/);
  cards.push(card(key));
  await assert.rejects(read, /^Error: card-unavailable$/);
  await assert.rejects(source.resolveShareCard(key), /^Error: card-unavailable$/);
  cards.shift();
  cards[0].status = 'removed';
  await assert.rejects(read, /^Error: card-unavailable$/);
  cards[0].status = 'ready';
  cards[0].card_key += '0';
  await assert.rejects(read, /^Error: card-unavailable$/);
  cards[0].card_key = key;
  repositories.repositories.shift();
  await assert.rejects(read, /^Error: card-unavailable$/);
  repositories.repositories.pop();
  await assert.rejects(legacy.resolveShareCard(key), /^Error: card-unavailable$/);
});

test('redaction that changes the selected key makes it unavailable', async () => {
  const key = 'FACTORY-12';
  const source = shareFixture([card(key)], repos, makeRedactor([key]));
  await assert.rejects(source.resolveShareCard(key), /^Error: card-unavailable$/);
  await assert.rejects(source.cardView(key, 2, 'Board'), /^Error: card-unavailable$/);
});
