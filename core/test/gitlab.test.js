'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createGitlabSource } = require('../src/sources/gitlab.js');

const project = 'Team/Sub/Repo';
const base = 'https://gitlab.com/api/v4/projects/Team%2FSub%2FRepo';
const token = 'synthetic-test-credential';
const meta = { id: 42, path_with_namespace: project.toLowerCase() };
const time = '2026-12-12T10:00:00.000Z';
const row = (iid, extra = {}) => ({ project_id: 42, iid, state: 'opened', ...extra });
const json = (data, headers = {}) => new Response(JSON.stringify(data), { headers });
function source(route, options = {}) {
  return createGitlabSource({ scope: { source: { project } }, token, now: () => new Date(time),
    fetch: async (url, init) => {
      const path = url.origin + url.pathname;
      assert.ok(path === base || path.startsWith(base + '/'));
      assert.equal(init.method, 'GET');
      assert.equal(init.redirect, 'error');
      assert.equal(init.headers['PRIVATE-TOKEN'], token);
      assert.equal(init.headers.Accept, 'application/json');
      const suffix = path.slice(base.length);
      return await route(suffix, url.searchParams, init.signal) ?? json(suffix ? [] : meta);
    }, ...options });
}

test('fresh bound reads, validated IDs, linked pipeline and kept timestamps', async () => {
  let reads = 0;
  const signals = new Set();
  const adapter = source((suffix, query, signal) => {
    signals.add(signal);
    if (!suffix) { reads++; return json(meta); }
    if (suffix === '/merge_requests/2') return json(row(2, { head_pipeline: { status: 'failed' } }));
    assert.deepEqual(Object.fromEntries(query), {
      state: 'all', scope: 'all', per_page: '100', order_by: 'updated_at', sort: 'desc', page: '1',
    });
    const invalid = [row(3, { project_id: '42', updated_at: '2099-01-01' }), row(0), row('9'), null];
    if (suffix === '/issues') return json([row(1, { title: 'run ' + reads, updated_at: time }), ...invalid],
      { Link: '<https://elsewhere.invalid/>; rel="next"' });
    assert.equal(suffix, '/merge_requests');
    return json([row(2, { description: 'Closes #1' }), ...invalid]);
  });
  assert.equal(adapter.kind, 'gitlab');
  assert.equal(reads, 0);
  for (let run = 1; run <= 2; run++) {
    const result = await adapter.snapshot();
    assert.equal(result.items[0].title, 'run ' + run);
    assert.deepEqual(result.items.map(i => [i.id, i.state]), [[project + '#1', 'blocked'], [project + '!2', 'blocked']]);
    assert.equal(result.newest_update, time);
    assert.equal(result.fetched_at, time);
    assert.equal(result.truncated, false);
    assert.equal(signals.size, run);
  }
});

test('refuses invalid paths before fetch and mismatched metadata before list reads', async () => {
  assert.throws(() => source(() => assert.fail(), { scope: { source: { project: 'bad/../path' } } }), { message: 'gitlab-binding' });
  for (const data of [{ ...meta, id: 0 }, { ...meta, id: '42' }, { ...meta, path_with_namespace: 'other/repo' }]) {
    await assert.rejects(source(suffix => { assert.equal(suffix, ''); return json(data); }).snapshot(), { message: 'gitlab-binding' });
  }
});

test('rejects skipped, repeated and malformed next pages', async () => {
  for (const value of ['skip', '3', '1', '02']) {
    await assert.rejects(source(path => path === '/issues' ? json([], { 'x-next-page': value }) : undefined).snapshot(),
      { message: 'gitlab-paging' });
  }
});

for (const feed of ['/issues', '/merge_requests']) {
  test(feed + ' stops after five pages and counts raw rows before filtering', async () => {
    const pages = [];
    const bounded = source((path, query) => {
      if (path !== feed) return;
      const page = Number(query.get('page'));
      pages.push(page);
      return json([], { 'x-next-page': String(page + 1) });
    });
    const result = await bounded.snapshot();
    assert.equal(result.truncated, true);
    assert.equal(result.newest_update, null);
    assert.deepEqual(pages, [1, 2, 3, 4, 5]);
    for (const count of [500, 501]) {
      const rows = Array.from({ length: count }, (_, i) => row(i + 1, { project_id: i >= 499 ? 42 : 99, state: 'closed' }));
      const result = await source(path => path === feed ? json(rows) : undefined).snapshot();
      assert.equal(result.truncated, count > 500);
      assert.equal(result.items.length, 1);
    }
  });
}

test('reads details for at most 30 open MRs, four at a time', async () => {
  let active = 0, peak = 0;
  const ids = [];
  const result = await source(async path => {
    if (path === '/merge_requests') return json(Array.from({ length: 32 }, (_, i) => row(i + 1, { state: i ? 'opened' : 'merged' })));
    if (path.startsWith('/merge_requests/')) {
      const iid = Number(path.split('/').pop());
      ids.push(iid);
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setImmediate(resolve));
      active--;
      return json(row(iid));
    }
  }).snapshot();
  assert.equal(peak, 4);
  assert.deepEqual(ids, Array.from({ length: 30 }, (_, i) => i + 2));
  assert.equal(result.items.length, 32);
  assert.equal(result.truncated, true);
});

test('rejects details for a different project or MR', async () => {
  for (const detail of [row(1, { project_id: 11 }), row(2)]) {
    await assert.rejects(source(path => {
      if (path === '/merge_requests') return json([row(1)]);
      if (path === '/merge_requests/1') return json(detail);
    }).snapshot(), { message: 'gitlab-binding' });
  }
});

test('deadline aborts concurrent detail reads with one signal', async () => {
  const signals = [];
  const adapter = source((path, query, signal) => {
    if (path === '/merge_requests') return json([1, 2, 3, 4, 5].map(i => row(i)));
    if (path.startsWith('/merge_requests/')) {
      signals.push(signal);
      return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error(token))));
    }
  }, { timeoutMs: 50 });
  await assert.rejects(adapter.snapshot(), { message: 'source-timeout' });
  assert.equal(signals.length, 4);
  assert.equal(new Set(signals).size, 1);
  assert.ok(signals[0].aborted);
});

test('HTTP, oversized bodies, invalid replies and stream errors expose only fixed codes', async () => {
  for (const status of [401, 403, 429, 500]) {
    await assert.rejects(source(() => new Response(token, { status })).snapshot(), { message: 'gitlab-http-' + status });
  }
  for (const [response, code] of [
    [new Response('x'.repeat(2 * 1024 * 1024 + 1)), 'gitlab-body-too-large'],
    [new Response(token), 'gitlab-bad-reply'],
    [new Response(new ReadableStream({ start(c) { c.error(new Error('stream failed', { cause: new Error(token) })); } })), 'gitlab-network'],
  ]) {
    await assert.rejects(source(() => response).snapshot(), err => {
      assert.equal(err.message, code);
      assert.equal(err.cause, undefined);
      assert.ok(!err.stack.includes(token));
      return true;
    });
  }
  await assert.rejects(source(path => path === '/issues' ? json({}) : undefined).snapshot(), { message: 'gitlab-bad-reply' });
});

test('a detail HTTP failure cancels sibling requests before starting more', async () => {
  const started = [], cancelled = [];
  const adapter = source((path, query, signal) => {
    if (path === '/merge_requests') return json([1, 2, 3, 4, 5].map(i => row(i)));
    if (path.startsWith('/merge_requests/')) {
      started.push(path);
      if (path.endsWith('/1')) return new Response(token, { status: 429 });
      return new Promise((_, reject) => signal.addEventListener('abort', () => {
        cancelled.push(path);
        reject(new Error(token));
      }, { once: true }));
    }
  });
  await assert.rejects(adapter.snapshot(), { message: 'gitlab-http-429' });
  assert.equal(started.length, 4);
  assert.deepEqual(cancelled, started.slice(1));
});

test('overlapping pages keep the first valid iid per feed and count duplicates toward the cap', async () => {
  let details = 0;
  const result = await source((path, query) => {
    if (!path) return;
    if (path === '/merge_requests/1') { details++; return json(row(1)); }
    const page = Number(query.get('page'));
    if (page === 1) return json([row(1, { title: 'first' })], { 'x-next-page': '2' });
    assert.equal(page, 2);
    return json(Array(499).fill(row(1, { title: 'duplicate' })), { 'x-next-page': '3' });
  }).snapshot();
  assert.deepEqual(result.items.map(i => [i.id, i.title]), [[project + '#1', 'first'], [project + '!1', 'first']]);
  assert.equal(details, 1);
  assert.equal(result.truncated, true);
});
