'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const recordings = require('./fixtures/linear-graphql.json');
const { createLinearSource } = require('../src/sources/linear.js');
const id = recordings.team[0].request.variables.id;
const token = 'synthetic-linear-token';
function source(fetch, kind = 'team', opts = {}) {
  return createLinearSource({ scope: { source: { kind: 'linear', [kind + '_id']: id } }, token, fetch, ...opts });
}
for (const kind of ['team', 'project']) test(kind + ' replays the fixed read query', async () => {
  let calls = 0;
  const s = source(async (url, opts) => {
    const record = recordings[kind][calls++];
    assert.equal(url, 'https://api.linear.app/graphql');
    assert.equal(opts.method, 'POST');
    assert.equal(opts.redirect, 'error');
    assert.equal(new Headers(opts.headers).get('Authorization'), token);
    assert.equal(new Headers(opts.headers).get('Content-Type'), 'application/json');
    assert.deepEqual(JSON.parse(opts.body), record.request);
    return Response.json(record.response);
  }, kind);
  const raw = await s.snapshot();
  assert.equal(calls, recordings[kind].length);
  assert.equal(raw.truncated, false);
  assert.deepEqual(raw.items.map(i => i.state), kind === 'team' ?
    ['done', 'in_progress', 'left', 'left', 'left', 'unknown', 'unknown', 'unknown', 'unknown', 'unknown'] : ['done']);
  if (kind === 'team') {
    for (const id of ['SYN-9', 'SYN-10']) {
      const item = raw.items.find(issue => issue.id === id);
      assert.equal(item.state, 'unknown');
      assert.equal(item.source_state, '');
    }
  }
  assert.equal(raw.newest_update, '2026-11-01T12:00:00.000Z');
});
test('both outbound operations validate against the pinned SDL', async () => {
  const { buildSchema, parse, validate, valueFromASTUntyped } = require('graphql');
  const sdl = fs.readFileSync(path.join(__dirname, 'fixtures/linear-sdk/schema.graphql'));
  assert.equal(require('node:crypto').createHash('sha256').update(sdl).digest('hex'),
    '4dc7750383f906a7b772af021101c6a43b8976204b2c508361388f83441e0694');
  const schema = buildSchema(sdl.toString());
  for (const kind of ['team', 'project']) {
    let query;
    await source(async (_, opts) => {
      query = JSON.parse(opts.body).query;
      return Response.json(recordings[kind].at(-1).response);
    }, kind).snapshot();
    const doc = parse(query);
    assert.deepEqual(validate(schema, doc), []);
    const parent = doc.definitions[0].selectionSet.selections[0];
    const issueArgs = parent.selectionSet.selections.find(f => f.name.value === 'issues').arguments;
    assert.deepEqual(Object.fromEntries(issueArgs.map(a => [a.name.value, valueFromASTUntyped(a.value, { after: '$after' })])),
      { first: 100, after: '$after', orderBy: 'updatedAt', includeArchived: false, ...(kind === 'team' && { includeSubTeams: false }) });
  }
});
test('one deadline spans the second page body', async t => {
  let signal, calls = 0, stream;
  t.after(() => stream?.close());
  const s = source(async (_, opts) => {
    if (++calls === 1) {
      signal = opts.signal;
      return Response.json(recordings.team[0].response);
    }
    assert.equal(opts.signal, signal);
    assert.equal(JSON.parse(opts.body).variables.after, 'synthetic-next');
    return new Response(new ReadableStream({ start(controller) { stream = controller; } }));
  }, 'team', { timeoutMs: 100 });
  await assert.rejects(s.snapshot(), { message: 'source-timeout' });
  assert.equal(signal.aborted, true);
  assert.equal(calls, 2);
});
test('both bindings filter membership and duplicates before computing freshness', async () => {
  for (const kind of ['team', 'project']) {
    const page = structuredClone(recordings[kind].at(-1).response);
    const row = { ...recordings.team[0].response.data.team.issues.nodes[0], [kind]: { id },
      updatedAt: 'invalid', state: { type: 'started' } };
    page.data[kind].issues.nodes = [row, row, null, { ...row, id: 'foreign', [kind]: { id: 'other' } },
      { ...row, id: '' }, { ...row, id: 'another', identifier: '  ' }];
    const s = source(async () => Response.json(page), kind);
    const result = await s.snapshot();
    assert.equal(result.items.length, 1);
    assert.deepEqual(result.items[0], { id: row.identifier, kind: 'issue', title: row.title, url: '',
      state: 'in_progress', source_state: 'started', rule: 'linear-workflow-type', basis: 'observed',
      assignees: [], evidence: [], updated_at: null });
    assert.equal(result.newest_update, null);
    page.data[kind].issues.nodes = [];
    assert.deepEqual((await s.snapshot()).items, []);
  }
});
test('invalid binding, bad pages, oversized replies and partial errors fail closed', async () => {
  for (const binding of [{}, { team_id: [id] }, { team_id: id, project_id: null }]) {
    assert.throws(() => createLinearSource({ scope: { source: binding }, fetch: assert.fail }), /linear-binding/);
  }
  for (const [response, code] of [
    [Response.json(recordings.partial), 'linear-graphql'], [Response.json({}), 'linear-bad-reply'],
    [new Response('{'), 'linear-bad-reply'], [new Response('x'.repeat(2 ** 21 + 1)), 'linear-body-too-large'],
    [new Response(null, { status: 403 }), 'linear-http-403'],
  ]) await assert.rejects(source(async () => response).snapshot(), { message: code });
  await assert.rejects(source(async () => { throw new Error(token); }).snapshot(), { message: 'linear-network' });
  for (const [mutate, code] of [
    [p => { p.id = 'foreign'; }, 'linear-bad-reply'], [p => { p.issues.nodes = null; }, 'linear-bad-reply'],
    [p => { p.issues.pageInfo.hasNextPage = 1; }, 'linear-bad-reply'],
    ...[null, '', '  ', 'synthetic-next'].map(cursor => [p => { p.issues.pageInfo.endCursor = cursor; }, 'linear-paging']),
  ]) {
    let count = 0;
    await assert.rejects(source(async () => {
      const body = structuredClone(recordings.team[0].response);
      if (++count === 2) mutate(body.data.team);
      return Response.json(body);
    }).snapshot(), { message: code });
    assert.equal(count, 2);
  }
});
test('five-page and raw-row caps include discarded issues', async () => {
  for (const [rows, hasNextPage, calls, truncated] of [[0, true, 5, true], [250, true, 2, true],
    [501, false, 1, true], [500, false, 1, false]]) {
    let count = 0;
    const s = source(async () => {
      const page = structuredClone(recordings.team[0].response);
      page.data.team.issues = { nodes: Array(rows).fill(null), pageInfo: { hasNextPage, endCursor: String(++count) } };
      return Response.json(page);
    });
    const result = await s.snapshot();
    assert.equal(result.truncated, truncated);
    assert.equal(count, calls);
    assert.deepEqual(result.items, []);
  }
});
