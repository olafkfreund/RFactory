'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');
const { createApp, standaloneApp, makeLogin } = require('../server.js');
const { handleCall } = require('../public/app.js');
const { makeRedactor } = require('@rfactory/core/src/redact.js');

const ME = 'owner@example.com';
const { loadRoles } = require('@rfactory/core/src/roles.js');
const rolesFor = (members, approvers = '', admins = '') => loadRoles({ RFACTORY_ALLOWED_EMAILS: members, RFACTORY_APPROVERS: approvers, RFACTORY_ADMINS: admins });
const items = [{ id: 'AF-1', kind: 'card', title: 'a', state: 'done', evidence: [] },
  { id: 'AF-2', kind: 'card', title: 'b', state: 'unknown', evidence: [] }];
const boardData = { cards: [
  { card_key: 'AF-1', title: 'a', status: 'done', updated_at: 'N', stage_runs: { code: { status: 'failed' } } },
  { card_key: 'AF-2', title: 'b', status: 'review', updated_at: 'M', acceptance_criteria: ['x'] },
], conflicting: 1, freshness: { state: 'current', last_polled_at: 'P' }, fetched_at: 'F' };
const source = { snapshot: async () => ({ items, fetched_at: 'F', newest_update: 'N' }), standupData: async () => boardData };
const fakeBrain = { label: () => 'fake', turn: async () => ({ text: 'ok' }) };

async function start(t, opts) {
  return listen(t, createApp({ roles: rolesFor(ME), ...opts }));
}

async function listen(t, server) {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (p, init = {}, email = ME) => fetch(base + p, { ...init, headers: { ...init.headers, ...(email ? { 'X-Forwarded-Email': email } : {}) } });
  return Object.assign(request, { base });
}

test('401 without identity, 403 for others, 200 for the owner (case-insensitive)', async (t) => {
  const get = await start(t, { source, brain: fakeBrain });
  assert.equal((await get('/', {}, null)).status, 401);
  assert.equal((await get('/', {}, 'x@example.com')).status, 403);
  assert.equal((await get('/', {}, 'OWNER@Example.com')).status, 200);
});

test('static files carry CSP, nosniff and no-store', async (t) => {
  const get = await start(t, { source, brain: fakeBrain });
  for (const p of ['/', '/app.js', '/style.css', '/tokens.css', '/shell.css', '/theme.js']) {
    const r = await get(p);
    assert.equal(r.status, 200);
    const csp = r.headers.get('content-security-policy');
    assert.equal(csp, "default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    assert.ok(!/script-src/.test(csp) && /default-src 'self'/.test(csp), 'scripts fall back to self only');
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r.headers.get('cache-control'), 'no-store');
  }
});

test('page config returns the source commit', async (t) => {
  const get = await start(t, { source, brain: fakeBrain, commit: 'abc123' });
  assert.deepEqual(await (await get('/api/config')).json(), { commit: 'abc123', projects: false });
});

test('standup returns legacy and new fields without calling the brain', async (t) => {
  const brain = { turn: () => { throw new Error('brain-called'); } };
  const get = await start(t, { source, brain });
  const r = await get('/api/standup', { method: 'POST' });
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.deepEqual(Object.keys(body).sort(), ['conflicting', 'counts', 'destination', 'fetched_at', 'freshness', 'headline', 'items', 'newest_update', 'standup', 'summary', 'summary_error', 'unknown']);
  assert.equal(body.summary, body.headline);
  assert.match(body.headline, /1 done/);
  assert.equal(body.summary_error, null);
  assert.equal(body.destination, 'the server');
  assert.deepEqual(body.items.map((i) => i.id), ['AF-1', 'AF-2']);
  assert.deepEqual(body.unknown.map((i) => i.id), ['AF-2']);
  assert.equal(body.counts.done, 1);
  assert.equal(body.fetched_at, 'F');
  assert.equal(body.newest_update, 'N');
  assert.equal(body.conflicting, 1);
  assert.deepEqual(body.freshness, boardData.freshness);
  assert.deepEqual(body.standup.counts, { done: 1, now: 0, missing: 1, next: 0, issues: 1, unknown: 1, backlog: 0 });
  assert.equal(body.standup.fetched_at, 'F');
  assert.equal(body.standup.conflicting, 1);
});

test('standup source errors use only source codes', async (t) => {
  for (const [message, code] of [['source-timeout', 'source-timeout'], ['private-marker', 'source-error']]) {
    const bad = { standupData: async () => { throw new Error(message); } };
    const get = await start(t, { source: bad, brain: fakeBrain });
    const r = await get('/api/standup', { method: 'POST' });
    assert.equal(r.status, 502);
    const body = await r.json();
    assert.deepEqual(body, { error: code });
    assert.doesNotMatch(JSON.stringify(body), /private-marker/);
  }
});

test('concurrent standup gets 409; busy clears afterwards', async (t) => {
  let release;
  const slow = { standupData: () => new Promise((r) => { release = () => r(boardData); }) };
  const get = await start(t, { source: slow, brain: fakeBrain });
  const first = get('/api/standup', { method: 'POST' });
  while (!release) await new Promise((r) => setTimeout(r, 5));
  assert.equal((await get('/api/standup', { method: 'POST' })).status, 409);
  release();
  assert.equal((await first).status, 200);
  const again = get('/api/standup', { method: 'POST' });
  await new Promise((r) => setTimeout(r, 20));
  release();
  assert.equal((await again).status, 200);
});

test('review routes require membership before reading the source', async (t) => {
  const get = await start(t, { source: {
    standupData: () => { throw new Error('read-called'); },
    reviewData: () => { throw new Error('read-called'); },
  }, brain: fakeBrain });
  for (const url of ['/api/review', '/api/review/AF-1']) {
    assert.equal((await get(url, {}, null)).status, 401);
    assert.equal((await get(url, {}, 'other@example.com')).status, 403);
  }
});

test('project review returns stage counts, cards, freshness, conflicts and read time', async (t) => {
  const get = await start(t, { source, brain: fakeBrain });
  const r = await get('/api/review');
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.deepEqual(Object.keys(body).sort(), ['active', 'conflicting', 'failed', 'fetched_at', 'freshness', 'provenance_note', 'stages']);
  assert.deepEqual(body.stages.code, { failed: 1 });
  assert.deepEqual(body.failed, [{ card_key: 'AF-1', title: 'a', stage: 'code' }]);
  assert.deepEqual(body.active, []);
  assert.deepEqual(body.freshness, boardData.freshness);
  assert.equal(body.conflicting, 1);
  assert.equal(body.fetched_at, 'F');
  assert.match(body.provenance_note, /CFactory#583/);
});

test('card review validates keys and keeps foreign, conflicting and unknown cards hidden', async (t) => {
  const calls = [];
  const get = await start(t, { source: { reviewData: async (key) => { calls.push(key); return { found: false }; } }, brain: fakeBrain });
  for (const url of ['/api/review/', '/api/review/bad%2Fkey', `/api/review/${'x'.repeat(129)}`]) {
    const r = await get(url);
    assert.equal(r.status, 400);
  }
  assert.deepEqual(calls, []);
  for (const key of ['foreign', 'conflicting', 'unknown']) {
    const r = await get(`/api/review/${key}`);
    assert.equal(r.status, 404);
    assert.deepEqual(await r.json(), { error: 'not-found' });
  }
  assert.deepEqual(calls, ['foreign', 'conflicting', 'unknown']);
});

test('card review returns the approved full projection to a member', async (t) => {
  const raw = { card_key: 'AF-1', title: 'a', status: 'done', issue_ref: 'owner/repo#12', description: 'member-only detail',
    acceptance_criteria: ['works'], stage_runs: { code: { service: 'aifactory', status: 'failed', detail: 'compile error' } } };
  const get = await start(t, { source: { reviewData: async () => ({ found: true, card: raw,
    discussion: { available: true, synced_at: 'P', comments: [{ author: 'Ada', body: 'comment' }] }, freshness: boardData.freshness }) }, brain: fakeBrain });
  const r = await get('/api/review/AF-1');
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.card_key, 'AF-1');
  assert.equal(body.url, 'https://github.com/owner/repo/issues/12');
  assert.equal(body.description, 'member-only detail');
  assert.deepEqual(body.acceptance_criteria, ['works']);
  assert.equal(body.stages[0].detail, 'compile error');
  assert.equal(body.discussion.comments[0].body, 'comment');
  assert.match(body.provenance_note, /CFactory#583/);
});

test('review source errors produce only source codes and never an MCP message', async (t) => {
  for (const [message, code] of [['source-timeout', 'source-timeout'], ['private-marker', 'source-error']]) {
    const bad = { standupData: async () => { throw new Error(message); }, reviewData: async () => { throw new Error(message); } };
    const get = await start(t, { source: bad, brain: fakeBrain });
    for (const url of ['/api/review', '/api/review/AF-1']) {
      const r = await get(url);
      assert.equal(r.status, 502);
      const body = await r.json();
      assert.deepEqual(body, { error: code });
      assert.doesNotMatch(JSON.stringify(body), /private-marker/);
    }
  }
});

test('start is refused when a CFACTORY_*KEY* variable is set', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, '../server.js')],
    { env: { PATH: process.env.PATH, CFACTORY_READ_KEY: 'x' }, encoding: 'utf8', timeout: 10000 });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /key-in-environment/);
});

function fakeCall(startGeneration = 1) {
  const subs = new Set();
  const latest = new Map();
  const m = { running: false, started: [], options: [], stopped: [], subs,
    start: async (link, opts) => {
      if (m.running) throw new Error('busy');
      m.running = true; m.started.push(link); m.options.push(opts);
      return startGeneration;
    },
    stop: async (reason) => { m.running = false; m.stopped.push(reason); },
    current: () => [...latest.values()],
    subscribe: (fn) => { subs.add(fn); return () => subs.delete(fn); },
    emit: (e) => { latest.set(e.type, e); subs.forEach((fn) => fn(e)); } };
  return m;
}
const post = (get, body) => get('/api/call', { method: 'POST', body: JSON.stringify(body) });

test('call listen override is validated and passed to the manager', async (t) => {
  const call = fakeCall();
  const get = await start(t, { source, brain: fakeBrain, call });
  const link = 'https://meet.google.com/abc-defg-hij';
  for (const listen of ['bad', null, 1]) assert.equal((await post(get, { link, listen })).status, 400);
  assert.equal((await post(get, { link, listen: 'audio' })).status, 202);
  assert.deepEqual(call.options, [{ listen: 'audio' }]);
});

test('explicit audio is a 400 when STT is not configured', async (t) => {
  const call = fakeCall();
  call.start = async () => { throw new Error('stt-not-configured'); };
  const get = await start(t, { source, brain: fakeBrain, call });
  const response = await post(get, { link: 'https://meet.google.com/abc-defg-hij', listen: 'audio' });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'stt-not-configured' });
});

test('call page renders each hearing state as text', () => {
  const nodes = Object.fromEntries(['call-hearing', 'call-state-text', 'call-join', 'call-leave', 'call-listen'].map((id) => [id, { textContent: '', disabled: false }]));
  const doc = { getElementById: (id) => nodes[id] };
  for (const [state, expected] of [
    ['captions', 'Hearing: captions'], ['captions-off', 'Hearing: captions are not on yet; Factory cannot hear'], ['own', 'Hearing: own transcription'],
    ['no-audio', 'Hearing: own transcription (no audio received)'],
    ['notice-failed', 'Hearing: own transcription (call notice failed)'],
  ]) { handleCall(doc, { type: 'hearing', state }); assert.equal(nodes['call-hearing'].textContent, expected); }
  handleCall(doc, { type: 'hearing', state: 'notice-failed', listen: 'platform' });
  assert.equal(nodes['call-hearing'].textContent, 'Hearing: captions (call notice failed)');
  handleCall(doc, { type: 'hearing', state: 'captions', notConfigured: true });
  assert.equal(nodes['call-hearing'].textContent, 'Hearing: captions (own transcription not configured)');
  handleCall(doc, { type: 'hearing', state: 'captions-off', notConfigured: true });
  assert.equal(nodes['call-hearing'].textContent, 'Hearing: captions are not on yet; Factory cannot hear (own transcription not configured)');
});

test('call routes: 401/403, link validation, 409, DELETE', async (t) => {
  const call = fakeCall();
  const get = await start(t, { source, brain: fakeBrain, call });
  assert.equal((await get('/api/call', { method: 'POST' }, null)).status, 401);
  assert.equal((await get('/api/call/events', {}, 'x@example.com')).status, 403);
  for (const link of ['http://meet.google.com/abc-defg-hij', 'https://evil.example/abc-defg-hij',
    'https://meet.google.com:444/abc-defg-hij', 'https://u@meet.google.com/abc-defg-hij',
    'https://meet.google.com/abc-defg-hij/x', 'https://meet.google.com/abc-defg-hij?a=1',
    'https://meet.google.com/abc-defg-hij#f', 'https://meet.google.com/ABC-defg-hij', 'nope', 5,
    'http://teams.microsoft.com/l/meetup-join/x', 'https://teams.microsoft.com/l/other/x', 'https://teams.microsoft.com/l/meetup-join/x#f',
    'https://teams.microsoft.com.evil.example/l/meetup-join/x', 'https://teams.live.com/meet/', 'https://teams.live.com/other/1', 'https://x.teams.live.com/meet/1',
    'https://teams.live.com/meet/1?p=a b', `https://teams.microsoft.com/l/meetup-join/${'a'.repeat(2100)}`]) {
    assert.equal((await post(get, { link })).status, 400, String(link));
  }
  assert.deepEqual(call.started, []);
  for (const link of ['https://teams.microsoft.com/l/meetup-join/19%3ameeting_x%40thread.v2/0?context=%7b%22Tid%22%3a%22t%22%7d', 'https://teams.live.com/meet/9300000000?p=abc', 'https://teams.microsoft.com/meet/1234567890123?p=AbC']) {
    assert.equal((await post(get, { link })).status, 202, link);
    assert.equal(call.started.at(-1), link); // passed on unchanged
    await get('/api/call', { method: 'DELETE' });
  }
  call.started.length = 0; call.stopped.length = 0;
  assert.equal((await post(get, { link: 'https://meet.google.com/abc-defg-hij' })).status, 202);
  assert.deepEqual(call.started, ['https://meet.google.com/abc-defg-hij']);
  assert.equal((await post(get, { link: 'https://meet.google.com/abc-defg-hij' })).status, 409);
  assert.equal((await get('/api/call', { method: 'DELETE' })).status, 200);
  assert.deepEqual(call.stopped, ['requested']);
});

test('call routes refuse valid Zoom invites before starting a call when Zoom is disabled', async (t) => {
  const call = fakeCall();
  const get = await start(t, { source, brain: fakeBrain, call });
  for (const link of ['https://zoom.us/j/123456789', 'https://us02web.zoom.us/wc/join/123456789?pwd=dummy']) {
    const response = await post(get, { link });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: 'zoom-unavailable' });
  }
  assert.deepEqual(call.started, []);
});

test('call routes accept only ordinary Zoom invite links when Zoom is enabled', async (t) => {
  const call = fakeCall();
  const get = await start(t, { source, brain: fakeBrain, call, zoomEnabled: true });
  const links = ['https://zoom.us/j/123456789', 'https://us02web.zoom.us/j/1234567890/?pwd=dummy%2Bpass',
    'https://zoom.us/wc/join/12345678901?pwd=dummy', 'https://us02web.zoom.us/wc/join/123456789'];
  for (const link of links) {
    assert.equal((await post(get, { link })).status, 202, link);
    await get('/api/call', { method: 'DELETE' });
  }
  for (const link of ['http://zoom.us/j/123456789', 'https://zoom.us/my/personal', 'https://zoomgov.com/j/123456789',
    'https://x.y.zoom.us/j/123456789', 'https://zoom.us.example.com/j/123456789', 'https://zoom.us/j/12345678',
    'https://zoom.us/wc/join/123456789012', 'https://zoom.us:444/j/123456789', 'https://zoom.us:443/j/123456789',
    'https://guest:pass@zoom.us/j/123456789', 'https://zoom.us/j/123456789#fragment',
    'https://zoom.us/j/123456789?pwd=dummy&other=1', 'https://zoom.us/j/123456789?pwd=x&pwd=y',
    'https://zoom.us/j/123456789?pwd=', 'https://zoom.us/j/123456789?%70wd=dummy', 'https://zoom.us/j/123456789?other=1']) {
    assert.equal((await post(get, { link })).status, 400, link);
  }
  assert.deepEqual(call.started, links);
});

test('call events stream as SSE and unsubscribe on close', async (t) => {
  const call = fakeCall();
  const get = await start(t, { source, brain: fakeBrain, call });
  const ctl = new AbortController();
  const r = await get('/api/call/events', { signal: ctl.signal });
  assert.equal(r.headers.get('content-type'), 'text/event-stream');
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  const reader = r.body.getReader();
  await reader.read(); // ': open'
  call.emit({ type: 'state', state: 'lobby' });
  const { value } = await reader.read();
  assert.equal(new TextDecoder().decode(value), 'data: {"type":"state","state":"lobby"}\n\n');
  assert.equal(call.subs.size, 1);
  ctl.abort();
  for (let i = 0; i < 50 && call.subs.size; i++) await new Promise((r2) => setTimeout(r2, 20));
  assert.equal(call.subs.size, 0);
});

test('subscribing during a call replays state so the page enables Leave', async (t) => {
  const call = fakeCall();
  const get = await start(t, { source, brain: fakeBrain, call });
  call.running = true;
  call.emit({ type: 'state', state: 'in-call' });
  const ctl = new AbortController();
  const r = await get('/api/call/events', { signal: ctl.signal });
  const reader = r.body.getReader();
  let body = '';
  while (!body.includes('data: ')) body += new TextDecoder().decode((await reader.read()).value);
  const event = JSON.parse(body.match(/data: ([^\n]+)/)[1]);
  const nodes = Object.fromEntries(['call-state-text', 'call-join', 'call-leave'].map((id) => [id, { textContent: '', disabled: true }]));
  handleCall({ getElementById: (id) => nodes[id] }, event);
  assert.equal(nodes['call-state-text'].textContent, 'in-call');
  assert.equal(nodes['call-leave'].disabled, false);
  ctl.abort();
});

test('call routes are absent without a manager', async (t) => {
  const get = await start(t, { source, brain: fakeBrain });
  assert.equal((await get('/api/call/events')).status, 404);
});

function fakeActions() {
  const calls = [];
  const a = { calls,
    list: () => ({ pending: [], history: [] }),
    approve: async (...args) => { calls.push(['approve', ...args]); return { status: 200, text: 'ok', action: { id: 'x' } }; },
    reject: async (...args) => { calls.push(['reject', ...args]); return { status: 200, text: 'no' }; } };
  return a;
}

async function startActions(t, opts) {
  const server = createApp({ roles: rolesFor(`${ME},other@example.com`, ME), source, brain: fakeBrain, ...opts });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const host = `127.0.0.1:${server.address().port}`;
  return (p, { method = 'POST', headers = {}, body = { hash: 'h' }, email = ME } = {}) => fetch(`http://${host}${p}`, { method,
    headers: { 'X-Forwarded-Email': email, 'X-RFactory-Action': '1', Origin: `http://${host}`, ...headers },
    body: method === 'POST' ? JSON.stringify(body) : undefined });
}

test('action routes are absent without writes (404)', async (t) => {
  const get = await startActions(t, {});
  assert.equal((await get('/api/actions', { method: 'GET' })).status, 404);
  assert.equal((await get('/api/actions/x/approve')).status, 404);
});

test('approve route: missing header, foreign origin, non-approver and wrong hash are each refused', async (t) => {
  const actions = fakeActions();
  actions.approve = async (id, email, hash) => {
    actions.calls.push(['approve', id, email, hash]);
    if (!['owner@example.com'].includes(email)) return { status: 403, text: 'Forbidden.' };
    return hash === 'good' ? { status: 200, text: 'ok' } : { status: 409, text: 'no longer pending' };
  };
  const get = await startActions(t, { actions });
  const path = '/api/actions/abc-1/approve';
  assert.equal((await get(path, { headers: { 'X-RFactory-Action': '0' } })).status, 403);
  assert.equal((await get(path, { headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await get(path, { headers: { Origin: '' } })).status, 403);
  assert.deepEqual(actions.calls, []);
  assert.equal((await get(path, { email: 'other@example.com', body: { hash: 'good' } })).status, 403);
  assert.equal((await get(path, { body: { hash: 'bad' } })).status, 409);
  assert.equal((await get(path, { body: {} })).status, 400);
  assert.equal((await get(path, { body: { hash: 'good', action: 'delete_card' } })).status, 200);
  assert.deepEqual(actions.calls.at(-1), ['approve', 'abc-1', ME, 'good']);
  assert.equal((await get('/api/actions/abc-1/reject')).status, 200);
  assert.equal(actions.calls.at(-1)[0], 'reject');
  const list = await (await get('/api/actions', { method: 'GET' })).json();
  assert.deepEqual(list, { pending: [], history: [], can_approve: true });
  assert.equal((await (await get('/api/actions', { method: 'GET', email: 'other@example.com' })).json()).can_approve, false);
});

test('an admin who is not an approver gets can_approve: false', async (t) => {
  const get = await startActions(t, { actions: fakeActions(), roles: rolesFor(`${ME},admin@example.com`, ME, 'admin@example.com') });
  assert.equal((await (await get('/api/actions', { method: 'GET', email: 'admin@example.com' })).json()).can_approve, false);
});

test('main() throws roles-not-members before listening when an approver is not a member', async () => {
  const saved = { ...process.env };
  Object.assign(process.env, { RFACTORY_ALLOWED_EMAILS: ME, RFACTORY_APPROVERS: 'x@example.com' });
  try { await assert.rejects(require('../server.js').main(), /roles-not-members/); }
  finally { for (const k of ['RFACTORY_ALLOWED_EMAILS', 'RFACTORY_APPROVERS']) { if (k in saved) process.env[k] = saved[k]; else delete process.env[k]; } }
});

test('vendored noVNC 1.6.0 is served as JavaScript and pinned by VERSION', async (t) => {
  const get = await start(t, { source, brain: fakeBrain });
  const r = await get('/vendor/novnc/core/rfb.js');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /^text\/javascript/);
  assert.equal((await get('/vendor/novnc/vendor/pako/lib/zlib/deflate.js')).status, 200);
  assert.match(fs.readFileSync(path.join(__dirname, '../public/vendor/novnc/VERSION'), 'utf8'), /1\.6\.0/);
});

test('server.js passes brain and redactor to createDesktop (a trailing // comment must not swallow them)', () => {
  const src = fs.readFileSync(path.join(__dirname, '../server.js'), 'utf8');
  const call = src.slice(src.indexOf('.createDesktop({'));
  const code = call.slice(0, call.indexOf('openVnc')).split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n');
  assert.match(code, /\bbrain,/);
  assert.match(code, /\bredactor,/);
});

test('the production login uses the runner login route and fails unless the guest answers ok:true', async () => {
  const calls = [];
  const mk = (body) => makeLogin(async (route, b) => { calls.push([route, b]); return body; });
  await mk({ ok: true })({ desktop_id: 'd1', profile: 'p', hosts: ['https://x'], extra: 1 });
  assert.deepEqual(calls, [['login', { desktop_id: 'd1', profile: 'p', hosts: ['https://x'] }]]);
  await assert.rejects(mk({ ok: false })({ desktop_id: 'd1', profile: 'p', hosts: [] }), /login-failed/);
  await assert.rejects(mk({})({ desktop_id: 'd1', profile: 'p', hosts: [] }), /login-failed/);
});

function fakeShares() {
  const calls = [];
  const s = { calls, list: () => ({ pending: [], running: null, history: [] }),
    approve: async (id, email, hash) => { calls.push(['approve', id, email, hash]);
      if (email !== ME) return { status: 403, text: 'Forbidden.' };
      return hash === 'good' ? { status: 200, text: 'Sharing the board.' } : { status: 409, text: 'This share is no longer pending.' }; },
    reject: async (...args) => { calls.push(['reject', ...args]); return { status: 200, text: 'Share rejected.' }; },
    stop: async (email, id) => { calls.push(['stop', email, ...(id ? [id] : [])]); return { status: 200, text: 'Stopped sharing.' }; } };
  return s;
}

test('share routes are absent without a manager (404)', async (t) => {
  const get = await startActions(t, {});
  assert.equal((await get('/api/shares', { method: 'GET' })).status, 404);
  assert.equal((await get('/api/shares/stop')).status, 404);
});

test('share approve and stop: header, origin, approver and hash are checked', async (t) => {
  const shares = fakeShares();
  const get = await startActions(t, { shares });
  const path = '/api/shares/abc-1/approve';
  for (const p of [path, '/api/shares/stop']) {
    assert.equal((await get(p, { headers: { 'X-RFactory-Action': '0' } })).status, 403);
    assert.equal((await get(p, { headers: { Origin: 'https://evil.example' } })).status, 403);
    assert.equal((await get(p, { headers: { Origin: '' } })).status, 403);
  }
  assert.deepEqual(shares.calls, []);
  assert.equal((await get(path, { email: 'other@example.com', body: { hash: 'good' } })).status, 403);
  assert.equal((await get(path, { body: { hash: 'bad' } })).status, 409);
  assert.equal((await get(path, { body: {} })).status, 400);
  assert.equal((await get(path, { body: { hash: 'good' } })).status, 200);
  assert.equal((await get('/api/shares/abc-1/reject')).status, 200);
  assert.equal((await get('/api/shares/stop', { email: 'other@example.com', body: {} })).status, 200); // any allowlisted user
  assert.deepEqual(shares.calls.at(-1), ['stop', 'other@example.com']);
  assert.deepEqual(await (await get('/api/shares', { method: 'GET' })).json(), { pending: [], running: null, history: [], can_approve: true });
  assert.equal((await (await get('/api/shares', { method: 'GET', email: 'other@example.com' })).json()).can_approve, false);
});

test('writes off, shares on: the record is built and written, there is no writer or action manager', async () => {
  const { composeWrites } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-shares-'));
  const redactor = makeRedactor([]);
  const scope = { name: 'F', writes_enabled: false, shares_enabled: true, source: { kind: 'cfactory' } };
  const file = path.join(dir, `${new Date().toISOString().slice(0, 10)}.jsonl`);
  fs.writeFileSync(file, `${JSON.stringify({ kind: 'share', id: 's1', state: 'running' })}\n`);
  try {
    const { actions, shares } = await composeWrites({ scope, source: { boardView: async () => ({}) }, brain: fakeBrain, redactor, roles: rolesFor(ME, ME), dir });
    assert.equal(actions, null);
    assert.ok(shares);
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.deepEqual(lines.at(-1) && [lines.at(-1).id, lines.at(-1).state, lines.at(-1).reason], ['s1', 'stopped', 'restart']);
    const off = await composeWrites({ scope: { ...scope, shares_enabled: false }, source, brain: fakeBrain, redactor, roles: rolesFor(ME, ME), dir });
    assert.deepEqual(off, { actions: null, shares: null, investigations: null });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('investigation routes are absent without a manager (404)', async (t) => {
  const get = await startActions(t, {});
  assert.equal((await get('/api/investigations', { method: 'GET' })).status, 404);
  assert.equal((await get('/api/investigations/stop')).status, 404);
});

test('investigation approve, reject and stop: header, origin, member, approver and hash are checked', async (t) => {
  const investigations = fakeShares(); // the same manager surface as shares
  const get = await startActions(t, { investigations });
  const path = '/api/investigations/abc-1/approve';
  for (const p of [path, '/api/investigations/abc-1/reject', '/api/investigations/stop']) {
    assert.equal((await get(p, { headers: { 'X-RFactory-Action': '0' } })).status, 403);
    assert.equal((await get(p, { headers: { Origin: 'https://evil.example' } })).status, 403);
    assert.equal((await get(p, { headers: { Origin: '' } })).status, 403);
    assert.equal((await get(p, { email: 'stranger@example.com' })).status, 403);
  }
  assert.deepEqual(investigations.calls, []);
  assert.equal((await get(path, { email: 'other@example.com', body: { hash: 'good' } })).status, 403);
  assert.equal((await get(path, { body: { hash: 'bad' } })).status, 409);
  assert.equal((await get(path, { body: {} })).status, 400);
  assert.equal((await get(path, { body: { hash: 'good' } })).status, 200);
  assert.equal((await get('/api/investigations/abc-1/reject')).status, 200);
  assert.equal((await get('/api/investigations/stop', { email: 'other@example.com', body: { id: 'abc-1' } })).status, 200);
  assert.deepEqual(investigations.calls.at(-1), ['stop', 'other@example.com', 'abc-1']);
  assert.equal((await (await get('/api/investigations', { method: 'GET' })).json()).can_approve, true);
  assert.equal((await get('/api/shares', { method: 'GET' })).status, 404); // one manager does not open the other's routes
});

test('#216 a command run output and report are listed to the page, not to a CLI session', async (t) => {
  const run = { id: 'c1', grant_id: 'g1', output: 'OUT', report: { findings: 'QUOTED' } };
  const spoken = { id: 's1', report: { findings: 'kept' } };
  const investigations = { list: () => ({ pending: [], running: run, active: [run], history: [run, spoken] }) };
  const get = await startActions(t, { investigations });
  const list = async (headers) => (await get('/api/investigations', { method: 'GET', headers })).json();
  const page = await list({});
  assert.equal(page.history[0].output, 'OUT');
  const cli = await list({ authorization: 'Bearer synthetic' });
  assert.doesNotMatch(JSON.stringify(cli), /OUT|QUOTED/);
  assert.deepEqual([cli.running.id, cli.active[0].id, cli.history[1]], ['c1', 'c1', spoken]);
});

test('investigations are composed only when on, and recover before they are returned', async () => {
  const { composeWrites } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-investigations-'));
  const writeKey = path.join(dir, 'write-key');
  fs.writeFileSync(writeKey, `cfk_${'A'.repeat(16)}`, { mode: 0o600 });
  const scope = { name: 'F', writes_enabled: true, investigations_enabled: true,
    source: { kind: 'cfactory', repository_id: 1, mcp_url: 'https://cfactory.example/mcp', write_key_file: writeKey } };
  const file = path.join(dir, `${new Date().toISOString().slice(0, 10)}.jsonl`);
  fs.writeFileSync(file, `${JSON.stringify({ kind: 'investigation', id: 'i1', state: 'starting' })}\n`); // no card: nothing was dispatched
  const compose = (over) => composeWrites({ scope: { ...scope, ...over }, source, brain: fakeBrain, redactor: makeRedactor([]), roles: rolesFor(ME, ME), dir });
  try {
    assert.equal((await compose({ investigations_enabled: false })).investigations, null);
    const { investigations } = await compose({});
    assert.equal(investigations.list().running, null);
    const read = () => JSON.parse(fs.readFileSync(file, 'utf8').trim().split('\n').at(-1));
    // the closing row is written in the background
    for (let n = 0; n < 200 && read().state === 'starting'; n++) await new Promise((r) => setTimeout(r, 10));
    const last = read();
    assert.deepEqual([last.id, last.state, last.reason], ['i1', 'stopped', 'restart']);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('lookups on with writes and shares off: the record is created; off builds nothing', async () => {
  const { composeWrites, composeLookups } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-lookups-'));
  const redactor = makeRedactor([]);
  const scope = { name: 'F', writes_enabled: false, lookups_enabled: true, source: { kind: 'cfactory', repository_id: 2 } };
  try {
    const made = await composeWrites({ scope, source, brain: fakeBrain, redactor, roles: rolesFor(ME, ME), dir });
    assert.equal(made.actions, null);
    assert.equal(made.shares, null);
    await made.record.append({ kind: 'lookup', outcome: 'answered' });
    assert.equal(fs.readdirSync(dir).length, 1);
    const createSource = () => { throw new Error('lookups off builds no source'); };
    assert.equal(await composeLookups({ scope: { ...scope, lookups_enabled: false }, redactor, createSource }), null);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('close PR evidence reads GitHub with the lookup token, and will not start without one', async () => {
  const { composeWrites } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-close-pulls-'));
  const writeKey = path.join(dir, 'write-key');
  fs.writeFileSync(writeKey, `cfk_${'A'.repeat(16)}`, { mode: 0o600 });
  const scope = { name: 'F', writes_enabled: true, close_pr_evidence_enabled: true,
    source: { kind: 'cfactory', repository_id: 1, mcp_url: 'https://cfactory.example/mcp', write_key_file: writeKey,
      github_read: { owner: 'olaf', repo: 'demo' } } };
  const card = { card_key: 'FCT-9', title: 'Card', status: 'backlog', updated_at: '2026-11-17T11:00:00Z',
    repository_id: 1, stage_runs: {}, issue_ref: 'olaf/demo#4' };
  const sent = [];
  const fetch = async (url, init) => {
    sent.push([url, init.headers.Authorization]);
    return new Response(JSON.stringify({ data: { repository: { issue: { closedByPullRequestsReferences: {
      pageInfo: { hasNextPage: false }, nodes: [{ number: 7, state: 'MERGED', repository: { nameWithOwner: 'olaf/demo' } }] } } } } }));
  };
  const compose = (githubToken) => composeWrites({ scope, source: { getCard: async () => ({ card, inRepository: true }) },
    brain: fakeBrain, redactor: makeRedactor([]), roles: rolesFor(ME, ME), dir, githubToken, fetch });
  try {
    await assert.rejects(compose(undefined), /close-pr-evidence-token/);
    const { actions } = await compose('synthetic-read-token');
    await actions.startCall(1, { projectId: 'project-a' });
    const close = await actions.submit({ action: 'move_card', args: { card_key: 'FCT-9', status: 'done' } }, ME,
      { generation: 1, snapshotKeys: new Set(['FCT-9']), evidence: true });
    assert.equal(close.action.evidence.pull_request, 'olaf/demo#4: #7 merged');
    assert.deepEqual(sent, [['https://api.github.com/graphql', 'Bearer synthetic-read-token']]);
    await actions.startCall(2, { projectId: 'project-a' }); // expires the proposal and its timer
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the GitHub binding must be the board repository, or start-up fails', async () => {
  const { composeLookups } = require('../server.js');
  const redactor = makeRedactor([]);
  const scope = { lookups_enabled: true, source: { repository_id: 2, github_read: { owner: 'Olaf', repo: 'demo' } } };
  const built = [];
  const board = (project) => (options) => { built.push(options); return { start: async () => {}, repositoryProject: async () => project }; };
  for (const project of ['olaf/other', undefined]) {
    await assert.rejects(composeLookups({ scope, createSource: board(project), redactor, token: 'token-value' }), /^Error: github-binding-mismatch$/);
  }
  for (const [token, github] of [['token-value', { owner: 'Olaf', repo: 'demo' }], [undefined, null]]) {
    const made = await composeLookups({ scope, key: 'read-key', createSource: board('olaf/demo'), redactor, token });
    assert.deepEqual([built.at(-1).bounded, built.at(-1).key, built.at(-1).repositoryId], [true, 'read-key', 2]);
    assert.deepEqual(made.project, { repositoryId: 2, github });
    assert.match(made.lookupUrl, /^http:\/\/127\.0\.0\.1:\d+\/mcp$/);
    await made.endpoint.close();
  }
});

// #52: projects. CFactory's repository_ids and repo_paths are sorted on their own, so zipping them would mismatch here.
const ALPHA = '11111111-1111-1111-1111-111111111111';
const BETA = '22222222-2222-2222-2222-222222222222';
const HIDDEN = '33333333-3333-3333-3333-333333333333';
const project = (id, name, repository_ids, repo_paths) => ({ id, name, slug: name.toLowerCase(), repository_ids, repo_paths, created_at: null });
function projectWorld() {
  const w = { calls: [], gate: null, fail: null, children: [],
    projects: [project(ALPHA, 'Alpha', [1, 2], ['o/a', 'o/z']), project(BETA, 'Beta', [3], ['o/b']), project(HIDDEN, 'Hidden', [4], ['o/h'])],
    repos: [{ id: 1, project: 'o/z' }, { id: 2, project: 'o/mirror', intake_project: 'o/a' }, { id: 3, project: 'o/b' }, { id: 4, project: 'o/h' }] };
  const cfactory = async (name, value) => {
    w.calls.push(name);
    await w.gate;
    if (w.fail === name) throw new Error('project-resolve-failed');
    return value();
  };
  w.source = {
    listProjects: () => cfactory('listProjects', () => w.projects),
    listRepositories: () => cfactory('listRepositories', () => w.repos),
    resolveProject: (ref) => cfactory('resolveProject', () => {
      const found = w.projects.find((p) => [p.slug, p.id].includes(ref.toLowerCase()));
      return found ? { project: found } : { error: 'unknown' };
    }),
    forRepositories: (ids, { name }) => ({
      snapshot: async () => ({ items: [], fetched_at: 'F', newest_update: null }),
      standupData: async () => ({ ...boardData, cards: [{ card_key: `CARD-${ids.join('')}`, title: name, status: 'done', stage_runs: { code: { status: 'failed' } } }] }),
      reviewData: async (key) => (key === `CARD-${ids.join('')}`
        ? { found: true, card: { card_key: key, title: name, status: 'done' }, discussion: { available: false }, freshness: boardData.freshness } : { found: false }),
    }),
    standupData: async () => { throw new Error('default-source-read'); },
  };
  return w;
}
const scope52 = { projects: { allow: [{ id: ALPHA }, { id: BETA }] }, source: { repository_id: 2 } };
const LINK = 'https://meet.google.com/abc-defg-hij';
const posting = (body) => ({ method: 'POST', body: JSON.stringify(body) });
const until = async (done) => { while (!done()) await new Promise((r) => setTimeout(r, 5)); };

async function projectApp(t, { callOptions, ...opts } = {}) {
  const { createCallManager } = require('../call.js');
  const { EventEmitter } = require('node:events');
  const w = projectWorld();
  w.input = [];
  const spawn = () => {
    if (w.spawnFails) throw new Error('spawn-failed');
    const c = new EventEmitter();
    c.stdin = new EventEmitter(); c.stdin.write = (line) => { w.input.push(line); return true; };
    c.stdout = new EventEmitter(); c.stdout.setEncoding = () => {};
    c.stderr = new EventEmitter(); c.kill = () => {};
    w.children.push(c);
    return c;
  };
  w.call = createCallManager({ spawn, source: w.source, brain: fakeBrain, tts: { voice: 'v', say: async (s) => ({ wav: Buffer.from(s), voice: 'v' }) }, redactor: makeRedactor([]), botCmd: ['bot'], ...callOptions });
  const get = await start(t, { source: w.source, scope: scope52, call: w.call, ...opts });
  const reply = async (url, init) => { const r = await get(url, init); return [r.status, await r.json()]; };
  const begin = (id = ALPHA) => reply('/api/call', posting({ link: LINK, project_id: id }));
  const hang = (generation) => reply('/api/call', { method: 'DELETE', body: JSON.stringify({ generation }) });
  const stop = async () => { const stopping = w.call.stop(); w.children.at(-1).emit('close', 0); await stopping; };
  return { w, get, reply, begin, hang, stop };
}

test('POST /api/call returns the generation of the call it started', async (t) => {
  for (const bound of [true, false]) {
    await t.test(bound ? 'bound' : 'unbound', async (t) => {
      const call = fakeCall(7);
      Object.defineProperty(call, 'generation', { get: () => 8 });
      const get = await start(t, { call, source: bound ? projectWorld().source : source, scope: bound ? scope52 : undefined });
      const response = await post(get, { link: LINK, ...(bound && { project_id: ALPHA }) });
      assert.deepEqual([response.status, await response.json()], [202, { ok: true, generation: 7 }]);
    });
  }
});

test('composeProviders hands each Google entry its own key', async () => {
  const { composeProviders } = require('../server.js');
  const { destinationHash } = require('../../core/src/brains/destination.js');
  const first = 'a'.repeat(32), second = 'b'.repeat(32);
  const googleKeys = new Map([['/private/first', first], ['/private/second', second]]);
  const config = { provider: 'google', model: 'gemini-2.5-flash', key_file: '/private/second',
    base_url: 'https://generativelanguage.googleapis.com/v1beta', input_usd_per_million: 1, output_usd_per_million: 5 };
  config.approved_hash = destinationHash({ ...config, kind: 'google' });
  const redactor = makeRedactor([first, second]);
  const fetcher = async (url, { headers }) => {
    assert.equal(url, config.base_url + '/models/' + config.model + ':generateContent');
    assert.equal(headers['x-goog-api-key'], second);
    return Response.json({ modelVersion: config.model, usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 5 },
      candidates: [{ finishReason: 'STOP', content: { role: 'model', parts: [{ text: 'Found it.' }] } }] });
  };
  assert.notEqual(typeof composeProviders({ extras: {}, redactor }).gemini, 'function');
  const { gemini, openAi } = composeProviders({ extras: { googleKeys }, redactor, fetcher });
  assert.notEqual(typeof openAi, 'function');
  const env = process.env;
  try {
    process.env = {};
    const result = await gemini(config, {}, { deadline: Date.now() + 1000, signal: new AbortController().signal,
      question: 'Is it ready?', lookup: { tools: [], remaining: () => 0, budgetUsd: 1 } });
    assert.equal(result.text, 'Found it.');
  } finally { process.env = env; }
});

test('call start rejects out-of-project models before dispatch and only publishes safe choices', async (t) => {
  const openAi = { provider: 'openai', model: 'gpt-5-mini' };
  const claude = { provider: 'anthropic', model: 'default' };
  const gemini = { provider: 'google', model: 'gemini-2.5-flash' };
  const scope = { ...scope52, lookups_enabled: true, projects: { allow: [
    { id: ALPHA, providers: [claude, { ...openAi, key_file: '/private/openai', base_url: 'https://api.openai.com/v1', approved_hash: 'private-approval' },
      { ...gemini, key_file: '/private/google', base_url: 'https://generativelanguage.googleapis.com/v1beta', approved_hash: 'private-google-approval' }] },
    { id: BETA },
  ] } };
  const dispatched = [];
  const f = await projectApp(t, { scope, callOptions: { scope, quietMs: 0, lookups: {},
    lookupsFor: () => ({ lookups: {}, githubs: [] }), project: {},
    endpoint: { register: () => 'token', revoke() {}, toolsFor: () => [] }, record: { append: async () => {} },
    openAi: async ({ provider }, _snapshot, { question }) => { dispatched.push([provider, question]); return { text: 'Found it.', cost: 0 }; },
    gemini: async ({ provider }, _snapshot, { question }) => { dispatched.push([provider, question]); return { text: 'Found it.', cost: 0 }; },
    brain: { turn: async () => { dispatched.push(['anthropic']); return { text: 'Found it.', cost: 0 }; } },
  } });
  t.after(async () => { if (f.w.call.running) await f.stop(); });
  const [status, result] = await f.reply('/api/projects/resolve?slug=alpha');
  assert.equal(status, 200);
  assert.deepEqual(result.providers, [claude, openAi, gemini]);
  assert.doesNotMatch(JSON.stringify(result), /private|api\.openai|key_file|base_url|googleapis/);
  const [, projects] = await f.reply('/api/projects');
  assert.deepEqual(projects[0].providers, [claude, openAi, gemini]);
  assert.doesNotMatch(JSON.stringify(projects), /key_file|base_url|googleapis/);
  assert.equal(projects[1].providers, undefined);
  const post = (project_id, choice) => f.reply('/api/call', posting({ link: LINK, project_id, ...choice }));
  for (const [id, choice] of [[BETA, openAi], [ALPHA, { ...openAi, model: 'unapproved' }], [ALPHA, { provider: 'openai' }],
    [ALPHA, { ...gemini, model: 'gemini-unapproved' }]]) {
    assert.deepEqual(await post(id, choice), [403, { error: 'provider-unavailable' }]);
  }
  assert.equal(f.w.children.length, 0);
  assert.deepEqual(dispatched, []);
  assert.deepEqual(await post(ALPHA, openAi), [202, { ok: true, generation: 1 }]);
  assert.deepEqual(f.w.call.current().find(({ type }) => type === 'provider'), { type: 'provider', ...openAi });
  f.w.children[0].stdout.emit('data', JSON.stringify({ type: 'heard', id: 'q', speaker: 'Caller', text: 'Factory, is it ready?' }) + '\n');
  for (let attempt = 0; !dispatched.length && attempt < 25; attempt++) await new Promise((resolve) => setTimeout(resolve, 5));
  assert.deepEqual(dispatched, [['openai', 'is it ready?']]);
});

test('pairing HTTP routes enforce roles, strict origin, generation and project, and keep secrets off the wire and disk', async (t) => {
  const { composeWrites } = require('../server.js');
  const { createGrantManager } = require('../grants.js');
  const { createScheduleRegistry, hashLink } = require('../schedule.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'call-audit-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const link = 'https://teams.microsoft.com/meet/123?p=fixture-only-passcode';
  const redactor = makeRedactor([]);
  const viewer = 'viewer@example.com';
  const approver = 'other@example.com';
  const roles = rolesFor(`${ME},${viewer},${approver}`, `${ME},${approver}`);
  const makeSchedule = () => createScheduleRegistry({ dir, validLink: (url) => url === link, projectMode: true });
  const compose = () => composeWrites({ scope: scope52, roles, redactor, dir, callsEnabled: true });
  const { actions, shares, investigations, record } = await compose();
  assert.equal(actions, null);
  assert.equal(shares, null);
  assert.equal(investigations, null);
  const schedule = makeSchedule();
  const grantManager = createGrantManager({ record, roles, schedule });
  const { get, w, stop } = await projectApp(t, { roles, redactor, schedule, callOptions: { grants: grantManager, record } });
  t.after(async () => { if (w.call.running) await stop(); });
  const request = async (method, path, { body, project = ALPHA, email = ME, headers = {} } = {}) => {
    const response = await get(`${path}?project=${project}`, { method, body: body && JSON.stringify(body),
      headers: { Origin: get.base, 'Sec-Fetch-Site': 'same-origin', 'x-rfactory-action': '1', ...headers } }, email);
    return [response.status, await response.json()];
  };
  const schedules = '/api/call/schedules';
  const grants = '/api/call/grant';
  const now = Date.now();
  const slotBody = { link, starts_at: now - 1000, ends_at: now + 120000, project_id: BETA };
  const [created, { slot }] = await request('POST', schedules, { body: slotBody, email: ME.toUpperCase() });
  assert.equal(created, 201);
  assert.equal(slot.created_by, ME);
  assert.equal(slot.project_id, ALPHA);
  const scheduleResult = await request('GET', schedules, { email: viewer });
  assert.deepEqual(scheduleResult, [200, { slots: [slot], can_approve: false }]);
  assert.deepEqual(await request('GET', schedules, { project: BETA }), [200, { slots: [], can_approve: true }]);
  assert.equal((await request('DELETE', `${schedules}/${slot.id}`, { project: BETA }))[0], 404);
  assert.deepEqual(await request('POST', schedules, { body: { ...slotBody, link: 'private-invalid-url' } }), [400, { error: 'invalid-slot' }]);
  assert.equal((await request('POST', schedules, { body: slotBody, email: viewer }))[0], 403);
  assert.equal((await request('DELETE', `${schedules}/${slot.id}`, { email: viewer }))[0], 403);
  for (const headers of [{ 'x-rfactory-action': '' }, { 'Sec-Fetch-Site': 'cross-site' }, { Origin: 'https://foreign.example' }]) {
    assert.equal((await request('POST', schedules, { body: slotBody, headers }))[0], 403);
    assert.equal((await request('DELETE', `${schedules}/${slot.id}`, { headers }))[0], 403);
  }

  assert.equal((await get('/api/call', posting({ link, project_id: ALPHA }))).status, 202);
  const { generation } = w.call;
  assert.equal((await request('POST', `${grants}/request`, { body: { generation, scope: 'tests' } }))[0], 409);
  const child = w.children[0];
  const output = (msg) => child.stdout.emit('data', `${JSON.stringify(msg)}\n`);
  output({ type: 'state', state: 'in-call' });
  assert.deepEqual(await request('POST', `${grants}/request`, { body: { generation, scope: 'tests' } }),
    [409, { error: 'display-unavailable' }]);
  output({ type: 'pairing-display', ready: true });
  const write = child.stdin.write;
  child.stdin.write = (line) => {
    if (line.startsWith('{')) {
      const { type, code_id } = JSON.parse(line);
      if (type === 'pairing-code') output({ type: 'pairing-result', code_id, displayed: true });
    }
    return write(line);
  };
  for (const verb of ['request', 'verify', 'revoke']) {
    const mutation = `${grants}/${verb}`;
    for (const headers of [{ 'x-rfactory-action': '' }, { 'Sec-Fetch-Site': 'same-site' }, { Origin: 'https://foreign.example' }]) {
      assert.equal((await request('POST', mutation, { headers, body: { generation } }))[0], 403);
    }
    assert.equal((await request('POST', mutation, { body: { generation }, email: viewer }))[0], 403);
    assert.deepEqual(await request('POST', mutation, { body: { generation }, project: BETA }), [409, { error: 'not-this-project' }]);
    assert.deepEqual(await request('POST', mutation, { body: { generation: generation - 1 } }), [409, { error: 'stale-generation' }]);
  }
  const abort = new AbortController();
  t.after(() => abort.abort());
  const events = await get(`/api/call/events?project=${ALPHA}`, { signal: abort.signal });
  const reader = events.body.getReader();
  const issued = await request('POST', `${grants}/request`, { body: { generation, scope: 'tests' } });
  assert.deepEqual(issued, [200, { ok: true }]);
  const { code } = w.input.filter((line) => line.startsWith('{')).map((line) => JSON.parse(line)).find(({ type }) => type === 'pairing-code');
  const pending = await request('GET', grants, { email: viewer });
  const pendingStatus = { grant: null, pending: true, can_verify: false, can_approve: false, scheduled: true, display_ready: true, generation };
  assert.deepEqual(pending, [200, pendingStatus]);
  assert.deepEqual(await request('GET', grants, { email: approver }), [200, { ...pendingStatus, can_approve: true }]);
  assert.deepEqual(await request('GET', grants, { email: ME.toUpperCase() }),
    [200, { ...pendingStatus, can_approve: true, can_verify: true }]);
  const submitted = 'private-wrong-entry';
  const invalid = await request('POST', `${grants}/verify`, { body: { generation, code: submitted } });
  assert.deepEqual(invalid, [400, { error: 'invalid-code' }]);
  const [verified, { grant }] = await request('POST', `${grants}/verify`, { body: { generation, code } });
  assert.equal(verified, 200);
  assert.equal(grant.scope, 'tests');
  const outside = await request('GET', grants, { project: BETA });
  assert.deepEqual(outside, [200, { grant: null, pending: false, can_verify: false, can_approve: true, scheduled: false, display_ready: false }]);
  assert.deepEqual(await (await get(grants)).json(), outside[1]);
  assert.deepEqual(await request('GET', grants, { project: BETA, email: viewer }), [200, { ...outside[1], can_approve: false }]);
  assert.deepEqual(await request('GET', grants, { project: HIDDEN }), [403, { error: 'project-not-allowed' }]);
  assert.deepEqual(await request('GET', grants), [200, { ...pendingStatus, pending: false, grant, can_approve: true }]);
  const revoked = await request('POST', `${grants}/revoke`, { body: { generation, grant_id: grant.grant_id } });
  assert.deepEqual(revoked, [200, { ok: true, revoked: true }]);

  let sse = '';
  while (!sse.includes('"state":"revoked"')) {
    const { value, done } = await reader.read();
    assert.equal(done, false);
    sse += Buffer.from(value).toString();
  }
  await reader.cancel();
  assert.match(sse, /"type":"grant-updated","state":"granted"/);
  const { record: reopenedRecord } = await compose();
  const auditFile = fs.readdirSync(dir).find((name) => name.endsWith('.jsonl'));
  const rows = await reopenedRecord.readDay(auditFile.slice(0, -6));
  assert.deepEqual(rows.map(({ entry }) => entry.state), ['code-issued', 'code-rejected', 'granted', 'revoked']);
  for (const { entry } of rows) assert.equal(entry.link_hash, hashLink(link));
  assert.deepEqual(makeSchedule().list({ projectId: ALPHA }), [slot]);
  const published = JSON.stringify([scheduleResult, issued, pending, invalid, grant, outside, revoked, sse, rows,
    fs.readFileSync(path.join(dir, 'schedules.json'), 'utf8')]);
  for (const secret of [link, 'fixture-only-passcode', code, submitted]) assert.ok(!published.includes(secret));
  assert.equal((await request('DELETE', `${schedules}/${slot.id}`))[0], 200);
  await stop();
  assert.deepEqual(await request('GET', grants), outside);
  const legacy = await start(t, { source, roles, schedule, call: w.call });
  assert.deepEqual(await (await legacy(grants)).json(), { ...outside[1], generation });
});

test('#216 a command run is offered and started only on the page, by an approver with a tests grant', async (t) => {
  const { createGrantManager } = require('../grants.js');
  const { createInvestigationManager } = require('../investigations.js');
  const { createScheduleRegistry } = require('../schedule.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'call-command-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { publicKey, sign } = await deviceFixture();
  const member = 'member@example.com';
  const roles = rolesFor(`${ME},${member}`, ME);
  const redactor = makeRedactor([]);
  const record = { append: async () => {}, readDay: async () => [], unfinishedInvestigations: () => [] };
  const schedule = createScheduleRegistry({ dir, validLink: () => true, projectMode: true });
  const grantManager = createGrantManager({ record, roles, schedule });
  const investigations = createInvestigationManager({ readSource: {}, writer: {}, brain: fakeBrain, record, redactor, roles, enabled: true,
    grants: grantManager, scope: { investigations_enabled: true, elevated_commands_enabled: true, source: { kind: 'cfactory', repository_id: 2 } } });
  await investigations.recover();
  const options = { roles, schedule, investigations, cliApprovals: '1', cliDecisionKey: publicKey,
    callOptions: { grants: grantManager, record, investigations } };
  const app = await projectApp(t, options);
  const forRepositories = app.w.source.forRepositories;
  app.w.source.forRepositories = (...args) => ({ ...forRepositories(...args), investigateAvailable: async () => true,
    investigationContext: async (id) => ({ repository_id: id, repo: 'o/z', sha: 'a'.repeat(40), test_command: 'npm test' }) });
  t.after(async () => { if (app.w.call.running) await app.stop(); });
  const request = async (method, path, { body, project = ALPHA, email = ME, headers = {} } = {}) => {
    const response = await app.get(`${path}?project=${project}`, { method, body: body && JSON.stringify(body),
      headers: { Origin: app.get.base, 'Sec-Fetch-Site': 'same-origin', 'x-rfactory-action': '1', ...headers } }, email);
    return [response.status, await response.json()];
  };
  const grants = '/api/call/grant';
  const now = Date.now();
  await request('POST', '/api/call/schedules', { body: { link: LINK, starts_at: now - 1000, ends_at: now + 120000 } });
  assert.equal((await app.begin())[0], 202);
  const { generation } = app.w.call;
  const child = app.w.children[0];
  const output = (msg) => child.stdout.emit('data', `${JSON.stringify(msg)}\n`);
  output({ type: 'state', state: 'in-call' });
  output({ type: 'pairing-display', ready: true });
  const write = child.stdin.write;
  child.stdin.write = (line) => {
    if (line.startsWith('{')) {
      const { type, code_id } = JSON.parse(line);
      if (type === 'pairing-code') output({ type: 'pairing-result', code_id, displayed: true });
    }
    return write(line);
  };
  const [, offered] = await request('GET', grants);
  assert.ok(offered.commands.length >= 1);
  const [{ repository_id, label }] = offered.commands;
  assert.ok(Number.isInteger(repository_id) && label && !label.includes('/'));
  assert.equal('commands' in (await request('GET', grants, { project: BETA }))[1], false);
  const command = `${grants}/command`;
  const body = { generation, repository_id };
  assert.equal((await request('POST', command, { body, email: member }))[0], 403);
  assert.equal((await request('POST', command, { body, headers: { Origin: 'https://foreign.example' } }))[0], 403);
  assert.equal((await request('POST', command, { body, headers: { Authorization: 'Bearer cli-session' } }))[0], 403);
  assert.deepEqual(await request('POST', command, { body }), [409, { error: 'Needs elevation' }]);
  assert.deepEqual(await request('POST', command, { body: { ...body, generation: generation - 1 } }), [409, { error: 'stale-generation' }]);
  assert.deepEqual(await request('POST', command, { body, project: BETA }), [409, { error: 'not-this-project' }]);
  assert.equal((await request('POST', `${grants}/request`, { body: { generation, scope: 'tests' } }))[0], 200);
  const { code } = app.w.input.filter((line) => line.startsWith('{')).map((line) => JSON.parse(line)).find(({ type }) => type === 'pairing-code');
  assert.equal((await request('POST', `${grants}/verify`, { body: { generation, code } }))[0], 200);
  assert.deepEqual(await request('POST', command, { body }), [202, { ok: true }]);
  const [{ id, hash }] = investigations.list().pending;
  const cli = await app.get(`/api/investigations/${id}/approve?project=${ALPHA}`, { ...posting({ hash }),
    headers: { authorization: 'Bearer ' + await sign(), 'x-rfactory-action': 'cli', 'content-type': 'application/json' } }, ME);
  assert.equal(cli.status, 403);
  assert.equal(investigations.list().pending.length, 1);
  const none = await start(t, { source: app.w.source, scope: scope52, call: app.w.call, ...options, investigations: null });
  const gone = await none(`${command}?project=${ALPHA}`, { ...posting(body),
    headers: { Origin: none.base, 'Sec-Fetch-Site': 'same-origin', 'x-rfactory-action': '1' } }, ME);
  assert.equal(gone.status, 404);
});

test('project start: allowlist before CFactory, exact id only, failures free the slot', async (t) => {
  const a = await projectApp(t);
  for (const id of [undefined, HIDDEN, 'alpha', ALPHA.slice(1), ['x']]) {
    assert.deepEqual(await a.begin(id === undefined ? null : id), [403, { error: 'project-not-allowed' }]);
  }
  assert.deepEqual(a.w.calls, []);
  const { projects, repos } = a.w;
  for (const [break_, mend, status, error] of [
    [() => { a.w.projects = []; }, () => { a.w.projects = projects; }, 404, 'project-unknown'],
    [() => { a.w.fail = 'listProjects'; }, () => { a.w.fail = null; }, 502, 'project-resolve-failed'],
    [() => { a.w.fail = 'listRepositories'; }, () => { a.w.fail = null; }, 502, 'project-resolve-failed'],
    [() => { a.w.repos = repos.slice(1); }, () => { a.w.repos = repos; }, 502, 'project-resolve-failed'],
    [() => { a.w.spawnFails = true; }, () => { a.w.spawnFails = false; }, 500, 'call-error'],
  ]) {
    break_();
    assert.deepEqual(await a.begin(), [status, { error }]);
    assert.deepEqual((await a.reply('/api/call/status'))[1], { running: false, starting: false });
    mend();
    assert.equal((await a.begin())[0], 202);
    await a.stop();
  }
});

test('project start: one slot while resolving and during teardown; Stop names its call', async (t) => {
  const a = await projectApp(t);
  let open;
  a.w.gate = new Promise((resolve) => { open = resolve; });
  const first = a.begin();
  await until(() => a.w.calls.length);
  assert.deepEqual(await a.begin(BETA), [409, { error: 'busy' }]);
  assert.deepEqual((await a.reply('/api/call/status'))[1], { running: false, starting: true });
  assert.deepEqual(await a.hang(0), [409, { error: 'starting' }]);
  open();
  assert.equal((await first)[0], 202);
  assert.equal(a.w.children.length, 1);
  assert.deepEqual((await a.reply('/api/call/status'))[1], { running: true, starting: false });
  for (const stale of [0, 2, '1', undefined]) assert.deepEqual(await a.hang(stale), [409, { error: 'stale-generation' }]);
  assert.equal(a.w.call.running, true);
  const stopping = a.hang(1);
  await new Promise((r) => setTimeout(r, 30));
  assert.deepEqual(await a.begin(BETA), [409, { error: 'busy' }]); // the child has not exited yet
  a.w.children[0].emit('close', 0);
  assert.equal((await stopping)[0], 200);
  assert.equal((await a.begin(BETA))[0], 202);
  await a.stop();
});

test('project binding is joined by id and frozen: a new repository appears in the next call only', async (t) => {
  const a = await projectApp(t);
  await a.begin();
  const bound = () => a.w.call.current().find((e) => e.type === 'project').repositories;
  assert.deepEqual(bound(), [{ id: 1, path: 'o/z' }, { id: 2, path: 'o/a' }]);
  a.w.projects = [project(ALPHA, 'Alpha', [1, 2, 4], ['o/a', 'o/h', 'o/z']), ...a.w.projects.slice(1)];
  assert.equal(bound().length, 2);
  await a.stop();
  await a.begin();
  assert.deepEqual(bound().map((r) => r.id), [1, 2, 4]);
  await a.stop();
});

test('project events: only the running project\'s stream; it ends with its call and sees nothing of the next', async (t) => {
  const a = await projectApp(t);
  const stream = (id) => a.get(`/api/call/events?project=${id}`).then((r) => r.text()); // resolves only when the server closes
  const events = (text) => text.split('\n').filter((l) => l.startsWith('data: ')).map((l) => JSON.parse(l.slice(6)));
  assert.deepEqual(events(await stream(ALPHA)), [{ type: 'idle' }]);
  await a.begin(ALPHA);
  assert.deepEqual(events(await stream(BETA)), [{ type: 'busy' }]);
  assert.deepEqual(events(await (await a.get('/api/call/events')).text()), [{ type: 'busy' }]);
  const response = await a.get(`/api/call/events?project=${ALPHA}`);
  const whole = response.text();
  await a.stop();
  await a.begin(BETA);
  const seen = events(await whole);
  assert.deepEqual(seen.slice(-2), [{ type: 'state', state: 'stopped' }, { type: 'ended' }]);
  assert.equal(seen.find((e) => e.type === 'project').name, 'Alpha');
  assert.doesNotMatch(JSON.stringify(seen), /Beta/);
  const next = await a.get(`/api/call/events?project=${BETA}`);
  const nextText = next.text();
  await a.stop();
  assert.doesNotMatch(await nextText, /Alpha/);
});

test('project routes: page, picker and slug resolution', async (t) => {
  const a = await projectApp(t);
  assert.match(await (await a.get('/p/alpha')).text(), /<script src="\/app\.js">/);
  assert.equal((await a.get('/p/alpha', {}, null)).status, 401);
  const alpha = { id: ALPHA, name: 'Alpha', slug: 'alpha', repositories: [{ id: 1, path: 'o/z' }, { id: 2, path: 'o/a' }] };
  assert.deepEqual(await a.reply('/api/projects'), [200, [alpha, { id: BETA, name: 'Beta', slug: 'beta', repositories: [{ id: 3, path: 'o/b' }] }]]);
  assert.deepEqual(await a.reply('/api/projects/resolve?slug=ALPHA'), [200, alpha]);
  for (const query of ['', '?slug=', '?slug=nope', `?slug=${ALPHA}`]) { // an id resolves in CFactory, but is not a canonical slug
    assert.deepEqual(await a.reply(`/api/projects/resolve${query}`), [404, { error: 'project-unknown' }]);
  }
  assert.deepEqual(await a.reply('/api/projects/resolve?slug=hidden'), [403, { error: 'project-not-allowed' }]);
  a.w.repos = [];
  assert.deepEqual(await a.reply('/api/projects/resolve?slug=alpha'), [502, { error: 'project-resolve-failed' }]);
});

test('project picker leaves out and logs a project that cannot be joined; a CFactory error is a 502', async (t) => {
  const logged = [];
  t.mock.method(console, 'error', (line) => logged.push(line));
  const a = await projectApp(t);
  a.w.repos = a.w.repos.filter((r) => r.id !== 2);
  const [status, body] = await a.reply('/api/projects');
  assert.deepEqual([status, body.map((p) => p.name)], [200, ['Beta']]);
  assert.deepEqual(logged, [`rfactory-web: project skipped: ${ALPHA} repository-missing`]);
  for (const name of ['listProjects', 'listRepositories']) {
    a.w.fail = name;
    assert.deepEqual(await a.reply('/api/projects'), [502, { error: 'project-resolve-failed' }]);
  }
});

test('project reads: standup, review and approval lists are the requested project\'s', async (t) => {
  const held = { pending: [{ id: 'p' }], history: [{ id: 'h' }], running: { id: 'r' }, active: [{ id: 'r' }] };
  const manager = { list: () => held };
  const a = await projectApp(t, { actions: manager, shares: manager, investigations: manager });
  assert.deepEqual((await a.reply(`/api/standup?project=${BETA}`, { method: 'POST' }))[1].items.map((i) => i.id), ['CARD-3']);
  assert.deepEqual((await a.reply(`/api/review?project=${ALPHA}`))[1].failed.map((c) => c.card_key), ['CARD-12']);
  assert.equal((await a.reply(`/api/review/CARD-12?project=${ALPHA}`))[0], 200);
  assert.equal((await a.reply(`/api/review/CARD-3?project=${ALPHA}`))[0], 404);
  for (const kind of ['actions', 'shares', 'investigations']) {
    assert.deepEqual(await a.reply(`/api/${kind}?project=${ALPHA}`), [200, { ...held, can_approve: false }]);
    const [status, body] = await a.reply(`/api/${kind}?project=${BETA}`);
    assert.equal(status, 200);
    assert.doesNotMatch(JSON.stringify(body), /"id"/);
    assert.deepEqual([body.pending, body.history ?? []], [[], []]);
  }
  a.w.calls.length = 0;
  for (const url of ['/api/review', '/api/review/CARD-12', '/api/actions', `/api/shares?project=${HIDDEN}`, '/api/investigations?project=alpha']) {
    assert.deepEqual(await a.reply(url), [403, { error: 'project-not-allowed' }]);
  }
  assert.deepEqual(await a.reply('/api/standup', { method: 'POST' }), [403, { error: 'project-not-allowed' }]);
  assert.deepEqual(a.w.calls, []);
  a.w.fail = 'listProjects';
  assert.deepEqual(await a.reply(`/api/actions?project=${ALPHA}`), [502, { error: 'project-resolve-failed' }]);
  assert.deepEqual(await a.reply(`/api/standup?project=${ALPHA}`, { method: 'POST' }), [502, { error: 'project-resolve-failed' }]);
});

test('without a projects block the project routes are absent', async (t) => {
  const get = await start(t, { source, brain: fakeBrain, call: fakeCall(), scope: { source: { repository_id: 2 } } });
  for (const url of ['/p/alpha', '/api/projects', '/api/projects/resolve?slug=alpha', '/api/call/status']) assert.equal((await get(url)).status, 404, url);
});

test('project lookups: the endpoint serves each turn its own repositories', async (t) => {
  const { composeLookups } = require('../server.js');
  const { createCfactorySource } = require('@rfactory/core/src/sources/cfactory.js');
  const sdk = (name) => require(require.resolve(`@modelcontextprotocol/sdk/${name}`, { paths: [path.dirname(require.resolve('@rfactory/core/src/scope.js'))] }));
  const { Client } = sdk('client/index.js');
  const { StreamableHTTPClientTransport } = sdk('client/streamableHttp.js');
  const cards = [1, 2, 3].map((id) => ({ card_key: `FCT-${id}`, title: `card ${id}`, repository_id: id }));
  const mcp = { callTool: async ({ name, arguments: args }) => {
    const value = name === 'cfactory_list_git_repositories' ? { repositories: [1, 2, 3].map((id) => ({ id, project: `o/r${id}` })), default_repository_id: 2 }
      : name === 'cfactory_get_card' ? cards.find((c) => c.card_key === args.card_key) : { cards };
    return { content: [{ type: 'text', text: JSON.stringify(value) }] };
  } };
  const made = await composeLookups({ scope: { lookups_enabled: true, source: { repository_id: 2, mcp_url: 'http://127.0.0.1:1/mcp' } },
    key: 'k', redactor: makeRedactor([]), createSource: (options) => createCfactorySource({ ...options, client: mcp }) });
  t.after(() => made.endpoint.close());
  const found = async (lookups) => {
    const controller = new AbortController();
    const token = made.endpoint.register({ project: made.project, lookups, tools: ['find_cards'], controller, signal: controller.signal,
      deadline: Date.now() + 10000, rounds: 0, reads: [] });
    const client = new Client({ name: 'test', version: '0' });
    await client.connect(new StreamableHTTPClientTransport(new URL(made.lookupUrl), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
    const result = await client.callTool({ name: 'find_cards', arguments: { text: 'card' } });
    await client.close();
    return JSON.parse(result.content[0].text).result.map((c) => c.card_key);
  };
  assert.deepEqual(await found(made.lookupsFor({ projectId: 'project-a', name: 'Project A',
    repositories: [{ id: 1, path: 'o/r1' }, { id: 3, path: 'o/r3' }] }).lookups), ['FCT-1', 'FCT-3']);
  assert.deepEqual(await found(undefined), ['FCT-2']);
});

const entriesOf = () => [{ id: 'x', project_id: ALPHA }, { id: 'y', project_id: BETA }, { id: 'old' }]; // an older entry has no project_id: it is the default repository's (ALPHA)
async function deviceFixture() {
  const { generateKeyPair, SignJWT } = require('jose');
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const claims = { iss: 'https://keycloak.freundcloud.org.uk/realms/factory', aud: 'rfactory', typ: 'Bearer',
    azp: 'rfactory-cli', exp: Math.floor(Date.now() / 1000) + 300, email: ME };
  const sign = (changes = {}) => new SignJWT({ ...claims, ...changes }).setProtectedHeader({ alg: 'RS256' }).sign(privateKey);
  return { publicKey, sign };
}

test('a signed device decision without Origin reaches the bound action as cli', async (t) => {
  const { publicKey, sign } = await deviceFixture();
  const actions = fakeActions();
  actions.list = () => ({ pending: entriesOf() });
  const { get } = await projectApp(t, { roles: rolesFor(ME, ME), actions, cliApprovals: '1', cliDecisionKey: publicKey });
  const result = await get(`/api/actions/x/approve?project=${ALPHA}`, { ...posting({ hash: 'h' }),
    headers: { authorization: 'Bearer ' + await sign(), 'content-type': 'application/json', 'x-rfactory-action': 'cli' } });
  assert.equal(result.status, 200);
  assert.deepEqual(actions.calls, [['approve', 'x', ME, 'h', 'cli']]);
});

for (const cliApprovals of ['0', '1']) {
  test(`page decision refuses Authorization with CLI approvals ${cliApprovals}`, async (t) => {
    const { publicKey, sign } = await deviceFixture();
    const actions = fakeActions();
    actions.list = () => ({ pending: entriesOf() });
    const { get } = await projectApp(t, { roles: rolesFor(ME, ME), actions, cliApprovals, cliDecisionKey: publicKey });
    const headers = { origin: get.base, 'x-rfactory-action': '1', 'content-type': 'application/json' };
    const post = (extra) => get(`/api/actions/x/approve?project=${ALPHA}`, {
      ...posting({ hash: 'h' }), headers: { ...headers, ...extra } });
    assert.equal((await post({ authorization: 'Bearer ' + await sign() })).status, 403);
    assert.deepEqual(actions.calls, []);
    assert.equal((await post({})).status, 200);
    assert.deepEqual(actions.calls, [['approve', 'x', ME, 'h', 'page']]);
  });
}

test('CLI decision refusals never reach a manager', async (t) => {
  const { publicKey, sign } = await deviceFixture();
  const member = 'member@example.com', admin = 'admin@example.com';
  const roles = rolesFor([ME, member, admin].join(','), ME, admin);
  const actions = fakeActions(), notes = fakeNotes();
  actions.list = () => ({ pending: entriesOf() });
  const shares = { ...actions, stop: async (...args) => { actions.calls.push(args); return { status: 200 }; } };
  const make = (options) => start(t, { source: projectWorld().source, scope: scope52, roles, actions, notes, shares,
    cliApprovals: '1', cliDecisionKey: publicKey, ...options });
  const get = await make({});
  const token = await sign();
  const post = ({ server = get, bearer = token, path = 'actions/x/reject', project = ALPHA, email = ME,
    headers = {}, body = { hash: 'h' } } = {}) => server('/api/' + path + '?project=' + project, { ...posting(body),
    headers: { authorization: 'Bearer ' + bearer, 'x-rfactory-action': 'cli', 'content-type': 'application/json', ...headers } }, email);
  for (const changes of [{ iss: 'https://wrong.example' }, { aud: 'wrong' }, { azp: 'web' }, { typ: 'ID' },
    { exp: 1 }, { exp: undefined }, { email: undefined }, { email: ' ' }, { email: member }]) {
    assert.equal((await post({ bearer: await sign(changes) })).status, 403);
  }
  assert.equal((await post({ bearer: await (await deviceFixture()).sign() })).status, 403);
  for (const headers of [{ cookie: '' }, { cookie: 'session=fixture', authorization: '' }, { authorization: '' },
    { authorization: 'Bearer invalid' }, { 'x-rfactory-action': '1' }, { 'x-rfactory-action': '' },
    { 'content-type': 'text/plain' }, { 'sec-fetch-site': 'cross-site' }, { origin: 'null' },
    { origin: 'https://foreign.example' }, { origin: get.base }]) assert.equal((await post({ headers })).status, 403);
  assert.equal((await post({ email: null })).status, 401);
  for (const email of [member, admin, 'unknown@example.com']) {
    assert.equal((await post({ email, bearer: await sign({ email }) })).status, 403);
  }
  for (const options of [{ scope: null }, { cliApprovals: '0' }, { cliApprovals: 'true' }]) {
    assert.equal((await post({ server: await make(options) })).status, 403);
  }
  for (const project of ['', HIDDEN]) assert.equal((await post({ project })).status, 403);
  assert.equal((await post({ project: BETA })).status, 409);
  assert.equal((await post({ path: 'shares/stop', body: { id: 'gone' } })).status, 409);
  for (const id of [undefined, '', ['x'], 'a/b', 'a'.repeat(65)]) {
    assert.equal((await post({ path: 'shares/stop', body: { id } })).status, 400);
  }
  assert.equal((await post({ path: 'notes/s1/approve' })).status, 403);
  // Node's parsed headers can expose just the first Authorization field.
  const duplicateStatus = await new Promise((resolve, reject) => {
    const req = require('node:http').request(get.base + '/api/actions/x/reject?project=' + ALPHA, { method: 'POST',
      headers: { authorization: ['Bearer ' + token, 'Bearer ' + token], 'x-forwarded-email': ME,
        'x-rfactory-action': 'cli', 'content-type': 'application/json' } }, (res) => {
      res.resume(); resolve(res.statusCode);
    });
    req.on('error', reject); req.end(JSON.stringify({ hash: 'h' }));
  });
  assert.equal(duplicateStatus, 403);
  assert.deepEqual(notes.calls, []);
  assert.deepEqual(actions.calls, []);
  assert.equal((await post({ path: 'shares/stop', body: { id: 'x' }, email: member,
    bearer: await sign({ email: member.toUpperCase() }) })).status, 200);
  assert.deepEqual(actions.calls, [[member, 'x', 'cli']]);
});

test('CLI proposes an investigation into the running call, and every other request reaches no manager', async (t) => {
  const { publicKey, sign } = await deviceFixture();
  const member = 'member@example.com', admin = 'admin@example.com';
  const roles = rolesFor([ME, member, admin].join(','), ME, admin);
  const calls = [];
  let answer = { status: 202, text: 'Approve the investigation on the RFactory page.', investigation: { id: 'abc-1', hash: 'h' } };
  const investigations = { ...fakeShares(), requestAgent: async (...args) => { calls.push(args); return answer; } };
  const options = { roles, investigations, cliApprovals: '1', cliDecisionKey: publicKey };
  const app = await projectApp(t, options);
  const token = await sign();
  const post = ({ server = app.get, bearer = token, query = '?project=' + ALPHA, email = ME, headers = {}, body } = {}) =>
    server('/api/investigations' + query, { ...posting(body), headers: { authorization: 'Bearer ' + bearer,
      'x-rfactory-action': 'cli', 'content-type': 'application/json', ...headers } }, email);
  const request = 'why does it fail';
  assert.equal((await post({ body: { generation: 1, request } })).status, 409); // no call
  const [, { generation }] = await app.begin();
  const body = { generation, request };

  for (const headers of [{ cookie: 'session=fixture' }, { authorization: 'Bearer invalid' }, { authorization: '' },
    { 'x-rfactory-action': '1' }, { origin: app.get.base }, { origin: 'https://foreign.example' },
    { 'content-type': 'text/plain' }]) assert.equal((await post({ body, headers })).status, 403);
  for (const email of [member, admin]) {
    assert.equal((await post({ body, email, bearer: await sign({ email }) })).status, 403);
  }
  for (const query of ['', '?project=nope', `?project=${ALPHA}&project=${ALPHA}`]) {
    assert.equal((await post({ body, query })).status, 403);
  }
  for (const over of [{ cliApprovals: '0' }, { investigations: null }, { investigations: fakeShares() }, { call: null }]) {
    const server = await start(t, { source: app.w.source, scope: scope52, call: app.w.call, ...options, ...over });
    assert.equal((await post({ server, body })).status, 403);
  }
  for (const bad of [null, [], { request }, { ...body, hash: 'h' }, { ...body, generation: '1' }, { generation },
    { ...body, request: 1 }, { ...body, repository: 1 }]) {
    assert.equal((await post({ body: bad })).status, 400, JSON.stringify(bad));
  }
  assert.equal((await post({ body: { generation: generation + 1, request } })).status, 409);
  assert.equal((await post({ body, query: '?project=' + BETA })).status, 409);
  assert.deepEqual(calls, []);

  const ok = await post({ body: { ...body, repository: 'r' }, bearer: await sign({ email: ME.toUpperCase() }) });
  assert.deepEqual([ok.status, await ok.json()], [202, { investigation: { id: 'abc-1', state: 'pending' } }]);
  const [name, project, seen, input, viewOf, origin] = calls[0];
  assert.deepEqual([name, project, seen, input, typeof viewOf, origin],
    [ME, ALPHA, generation, { request, repository: 'r' }, 'function', { kind: 'cli', email: ME }]);
  assert.equal((await post({ body: { generation, request: '"'.repeat(2500) } })).status, 202); // past the 4096 default
  const sent = calls.length;
  await assert.rejects(post({ body: { generation, request: 'x'.repeat(17000) } })); // past 16384 the server drops the connection
  assert.equal(calls.length, sent);
  answer = { status: 409, text: 'The call or investigation slot is unavailable.' };
  const refused = await post({ body });
  assert.deepEqual([refused.status, await refused.json()], [409, { text: answer.text }]);
  answer = null;
  const broken = await post({ body });
  assert.deepEqual([broken.status, await broken.json()], [500, { error: 'internal' }]);
  await app.stop();
});

test('project approvals: approve, reject and stop act on an entry of the requested project only', async (t) => {
  const done = [];
  const act = (name) => async (...args) => { done.push([name, ...args]); return { status: 200, text: 'ok' }; };
  const manager = { list: (includeExpired) => ({ pending: [...entriesOf(), ...(includeExpired ? [{ id: 'stale', project_id: ALPHA }] : [])],
    running: { id: 'log', project_id: BETA, repository_id: 3 }, active: [], history: [] }),
  approve: act('approve'), reject: act('reject'), stop: act('stop') };
  const roles = rolesFor(ME, ME);
  const a = await projectApp(t, { roles, actions: manager, shares: manager, investigations: manager });
  const base = await a.get('/api/config');
  assert.equal((await base.json()).projects, true);
  const origin = new URL(base.url).origin;
  const send = async (path, body) => {
    const r = await new Promise((resolve, reject) => {
      const req = require('node:http').request(`${origin}${path}`, { method: 'POST',
        headers: { 'x-forwarded-email': ME, 'x-rfactory-action': '1', origin } }, (res) => {
        let text = ''; res.on('data', (d) => { text += d; }); res.on('end', () => resolve([res.statusCode, JSON.parse(text)]));
      });
      req.on('error', reject); req.end(JSON.stringify(body));
    });
    return r;
  };
  const routes = (id) => [`actions/${id}/approve`, `actions/${id}/reject`, `shares/${id}/approve`, `shares/${id}/reject`, 'shares/stop',
    `investigations/${id}/approve`, `investigations/${id}/reject`, 'investigations/stop'];
  for (const route of routes('x')) {
    assert.deepEqual(await send(`/api/${route}`, { hash: 'h', id: 'x' }), [403, { error: 'project-not-allowed' }], route);
    assert.deepEqual(await send(`/api/${route}?project=${HIDDEN}`, { hash: 'h', id: 'x' }), [403, { error: 'project-not-allowed' }]);
    assert.deepEqual(await send(`/api/${route}?project=${BETA}`, { hash: 'h', id: 'x' }), [409, { error: 'not-this-project' }], route); // ALPHA's entry
  }
  for (const route of routes('old')) assert.deepEqual(await send(`/api/${route}?project=${BETA}`, { hash: 'h', id: 'old' }), [409, { error: 'not-this-project' }], route);
  for (const route of routes('stale')) assert.deepEqual(await send(`/api/${route}?project=${BETA}`, { hash: 'h', id: 'stale' }),
    [409, { error: 'not-this-project' }], route);
  assert.deepEqual(done, []);
  for (const route of routes('x')) assert.equal((await send(`/api/${route}?project=${ALPHA}`, { hash: 'h', id: 'x' }))[0], 200, route);
  for (const route of routes('old')) assert.equal((await send(`/api/${route}?project=${ALPHA}`, { hash: 'h', id: 'old' }))[0], 200, route);
  for (const route of routes('y')) assert.equal((await send(`/api/${route}?project=${BETA}`, { hash: 'h', id: 'y' }))[0], 200, route);
  assert.ok(done.every((d) => d.at(-1) === 'page'));
  assert.deepEqual(done.filter((d) => d[0] === 'stop').map((d) => d.slice(1, -1)), [[ME, 'x'], [ME, 'x'], [ME, 'old'], [ME, 'old'], [ME, 'y'], [ME, 'y']]);
  // a running log share, opened by BETA's investigation: stopped from BETA's page only
  assert.deepEqual(await send(`/api/shares/stop?project=${ALPHA}`, { id: 'log' }), [409, { error: 'not-this-project' }]);
  assert.equal(done.length, 24); // nothing reached the manager
  assert.equal((await send(`/api/shares/stop?project=${BETA}`, { id: 'log' }))[0], 200);
  await a.begin(ALPHA);
  a.w.fail = 'listProjects';
  assert.equal((await send(`/api/shares/stop?project=${ALPHA}`, { id: 'x' }))[0], 200); // the running call answers for itself
  assert.equal((await send(`/api/shares/stop?project=${BETA}`, { id: 'y' }))[0], 502);
  await a.stop();
});

test('project approval lists show a project its own entries, in all three lists', async (t) => {
  const mk = (project_id, id) => ({ id, ...(project_id ? { project_id } : {}) });
  const rows = () => [mk(ALPHA, 'a'), mk(BETA, 'b'), mk(undefined, 'old'), { ...mk(BETA, 'log'), repository_id: 3 }];
  const manager = { list: () => ({ pending: rows(), running: mk(BETA, 'b'), active: rows(), history: rows() }) };
  const a = await projectApp(t, { roles: rolesFor(ME, ME), actions: manager, shares: manager, investigations: manager });
  const ids = (list) => [list.pending, list.active, list.history].map((l) => l.map((e) => e.id));
  for (const kind of ['actions', 'shares', 'investigations']) {
    const alpha = (await a.reply(`/api/${kind}?project=${ALPHA}`))[1];
    assert.deepEqual(ids(alpha), [['a', 'old'], ['a', 'old'], ['a', 'old']], kind);
    assert.equal(alpha.running, null);
    const beta = (await a.reply(`/api/${kind}?project=${BETA}`))[1];
    assert.deepEqual(ids(beta), [['b', 'log'], ['b', 'log'], ['b', 'log']], kind);
    assert.equal(beta.running.id, 'b');
    assert.equal(beta.can_approve, true);
  }
  assert.equal((await a.reply(`/api/actions?project=${HIDDEN}`))[0], 403);
});

test('project lookups: GitHub only with the default repository, and a project turn never falls back to it', async (t) => {
  const { composeLookups } = require('../server.js');
  const views = [];
  const createSource = () => ({ start: async () => {}, repositoryProject: async () => 'o/r2', forRepositories: (ids) => { views.push(ids); return {}; },
    lookupCards: async () => { throw new Error('default-repository-read'); } });
  const made = await composeLookups({ scope: { lookups_enabled: true, source: { repository_id: 2, mcp_url: 'x', github_read: { owner: 'o', repo: 'r2' } } },
    key: 'k', redactor: makeRedactor([]), token: 'token-value', createSource });
  t.after(() => made.endpoint.close());
  const ctx = (extra) => ({ project: { ...made.project, ...extra }, tools: ['find_cards', 'get_issue'] });
  const bound = (ids) => ({ projectId: 'project-a', name: 'Project A', repositories: ids.map((id) => ({ id, path: `o/r${id}` })) });
  const both = made.lookupsFor(bound([1, 2]));
  assert.deepEqual(both.githubs.map((g) => g.repositoryId), [2]);
  assert.deepEqual(both.lookups.tools(ctx()).map((x) => x.name), ['find_cards', 'get_issue']);
  assert.match(made.lookupsFor(bound([2])).lookups.tools(ctx()).at(-1).description, /GitHub repository o\/r2/);
  const other = made.lookupsFor(bound([3]));
  assert.deepEqual(other.githubs, []);
  assert.deepEqual(other.lookups.tools(ctx()).map((x) => x.name), ['find_cards']);
  const sdk = (name) => require(require.resolve(`@modelcontextprotocol/sdk/${name}`, { paths: [path.dirname(require.resolve('@rfactory/core/src/scope.js'))] }));
  const { Client } = sdk('client/index.js');
  const { StreamableHTTPClientTransport } = sdk('client/streamableHttp.js');
  const controller = new AbortController();
  const token = made.endpoint.register({ ...ctx({ bound: true }), controller, signal: controller.signal, rounds: 0, reads: [] }); // no lookups of its own
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(made.lookupUrl), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  assert.deepEqual((await client.listTools()).tools, []);
  assert.equal((await client.callTool({ name: 'find_cards', arguments: { text: 'x' } })).isError, true);
  await client.close();
});

test('project lookups: Jira binding is per-project and captured immutably at call startup', async (t) => {
  const { composeLookups } = require('../server.js');
  const createSource = () => ({ start: async () => {}, forRepositories: () => ({}) });
  const created = [];
  const createJiraRead = ({ binding, token }) => {
    created.push({ binding, token });
    return {
      issue: async (key) => ({ key, title: 'Jira item', state: 'done', source_state: 'Done' }),
      list: async () => [],
    };
  };
  const scope = {
    lookups_enabled: true,
    source: { repository_id: 1, mcp_url: 'x' },
    projects: {
      allow: [
        { id: 'proj-a', jira_read: { cloud_id: '11111111-1111-4111-8111-111111111111', projects: ['ABC'], email: 'bot@example.com', token_file: '/run/secrets/jira' } },
        { id: 'proj-b' },
      ],
    },
  };
  const made = await composeLookups({ scope, key: 'k', redactor: makeRedactor([]), jiraTokens: { 'proj-a': 'jira-tok-1' }, createSource, createJiraRead });
  t.after(() => made.endpoint.close());

  const a = made.lookupsFor({ projectId: 'proj-a', name: 'A', repositories: [{ id: 1, path: 'o/r1' }] });
  const b = made.lookupsFor({ projectId: 'proj-b', name: 'B', repositories: [{ id: 1, path: 'o/r1' }] });
  assert.deepEqual(a.jira, { projects: ['ABC'] });
  assert.equal(b.jira, null);

  // Mutating scope after startup must not affect the active call's Jira binding
  scope.projects.allow[0].jira_read.projects.push('EVIL');
  scope.projects.allow[0].jira_read.cloud_id = '22222222-2222-4222-8222-222222222222';
  assert.deepEqual(created[0].binding.projects, ['ABC']);
  assert.equal(created[0].binding.cloud_id, '11111111-1111-4111-8111-111111111111');

  const ctxA = { project: { bound: true, jira: a.jira }, tools: ['find_cards', 'jira_issue', 'jira_list'], signal: new AbortController().signal, reads: [] };
  const ctxB = { project: { bound: true, jira: b.jira }, tools: ['find_cards', 'jira_issue', 'jira_list'], signal: new AbortController().signal, reads: [] };
  assert.deepEqual(a.lookups.tools(ctxA).map((x) => x.name), ['find_cards', 'jira_issue', 'jira_list']);
  assert.deepEqual(b.lookups.tools(ctxB).map((x) => x.name), ['find_cards']);
  assert.deepEqual(await a.lookups.call(ctxA, 'jira_issue', { key: 'EVIL-1' }), { error: 'lookup-refused' });
  assert.deepEqual(await b.lookups.call(ctxB, 'jira_issue', { key: 'ABC-1' }), { error: 'lookup-refused' });
});

// #58: standup notes routes
function fakeNotes() {
  const calls = [];
  const reply = (name) => async (...args) => { calls.push([name, ...args]); return { status: 200, text: 'ok' }; };
  return { calls, list: (...args) => { calls.push(['list', ...args]); return { sets: [], can_approve: true }; },
    edit: reply('edit'), remove: reply('remove'), propose: reply('propose'), approve: reply('approve'), discard: reply('discard'),
    download: async (...args) => { calls.push(['download', ...args]); return args[0] === 'ready' ? { status: 200, body: '# Notes\n', filename: 'standup-2026-11-27.md' } : { status: 404, text: 'Not found.' }; } };
}

test('notes routes are absent without a manager (404)', async (t) => {
  const get = await startActions(t, {});
  assert.equal((await get('/api/notes', { method: 'GET' })).status, 404);
  assert.equal((await get('/api/notes/s1/approve')).status, 404);
  assert.equal((await get('/api/notes/s1/download', { method: 'GET' })).status, 404);
  assert.equal((await get('/api/notes/s1/publication', { method: 'GET' })).status, 404);
});

test('notes routes pass the contract arguments to the manager and refuse bad bodies', async (t) => {
  const notes = fakeNotes();
  const get = await startActions(t, { notes });
  assert.equal((await (await get('/api/notes', { method: 'GET', email: 'other@example.com' })).json()).can_approve, true);
  assert.deepEqual(notes.calls.at(-1), ['list', 'other@example.com', undefined]);
  assert.equal((await get('/api/notes/s1/approve', { body: { hash: 'h1' } })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['approve', 's1', ME, 'h1', undefined]);
  assert.equal((await get('/api/notes/s1/approve', { body: {} })).status, 400);
  assert.equal((await get('/api/notes/s1/discard', { body: null })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['discard', 's1', ME, undefined]);
  assert.equal((await get('/api/notes/s1/n1/remove', { body: null })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['remove', 's1', 'n1', ME, undefined]);
  assert.equal((await get('/api/notes/s1/n1/edit', { body: { kind: 'action', text: 't', owner: 'o', due: 'd', cards: ['X'] } })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['edit', 's1', 'n1', ME, { kind: 'action', text: 't', owner: 'o', due: 'd' }, undefined]);
  assert.equal((await get('/api/notes/s1/n1/edit', { body: null })).status, 400);
  assert.equal((await get('/api/notes/s1/n1/propose', { body: { what: 'close', confirm: 'c' } })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['propose', 's1', 'n1', ME, { what: 'close', confirm: 'c' }, undefined]);
  assert.equal((await get('/api/notes/s1/n1/propose', { body: { what: 'delete' } })).status, 400);
  assert.equal((await get('/api/notes/s1/download')).status, 404); // a POST to download is no route
  assert.equal((await get('/api/notes/s1', { method: 'GET' })).status, 404);
});

test('notes changes need the action header and the same origin; a rejected manager answers 500', async (t) => {
  const notes = fakeNotes();
  const get = await startActions(t, { notes });
  const before = notes.calls.length;
  assert.equal((await get('/api/notes/s1/approve', { headers: { 'X-RFactory-Action': '0' } })).status, 403);
  assert.equal((await get('/api/notes/s1/discard', { headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await get('/api/notes/s1/n1/remove', { headers: { Origin: '' } })).status, 403);
  assert.equal(notes.calls.length, before);
  notes.approve = async () => { throw new Error('boom'); };
  const failed = await get('/api/notes/s1/approve', { body: { hash: 'h' } });
  assert.deepEqual([failed.status, await failed.json()], [500, { error: 'internal' }]);
});

test('notes download is 404 before approval and carries both headers after', async (t) => {
  const get = await startActions(t, { notes: fakeNotes() });
  assert.equal((await get('/api/notes/s1/download', { method: 'GET' })).status, 404);
  const file = await get('/api/notes/ready/download', { method: 'GET', email: 'other@example.com' });
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('content-type'), 'text/markdown; charset=utf-8');
  assert.equal(file.headers.get('content-disposition'), 'attachment; filename="standup-2026-11-27.md"');
  assert.equal(await file.text(), '# Notes\n');
});

test('notes routes in a deployment with projects need an allowed project and pass it on', async (t) => {
  const notes = fakeNotes();
  const get = await startActions(t, { notes, scope: scope52 });
  for (const query of ['', `?project=${HIDDEN}`, '?project=alpha']) {
    assert.equal((await get(`/api/notes${query}`, { method: 'GET' })).status, 403);
    assert.equal((await get(`/api/notes/s1/approve${query}`, { body: { hash: 'h' } })).status, 403);
    assert.equal((await get(`/api/notes/ready/download${query}`, { method: 'GET' })).status, 403);
  }
  assert.deepEqual(notes.calls, []);
  assert.equal((await get(`/api/notes?project=${ALPHA}`, { method: 'GET' })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['list', ME, ALPHA]);
  assert.equal((await get(`/api/notes/s1/approve?project=${BETA}`, { body: { hash: 'h' } })).status, 200);
  assert.deepEqual(notes.calls.at(-1), ['approve', 's1', ME, 'h', BETA]);
});

test('notes routes with the real manager: another project\'s set is 404; a member reads and cannot change', async (t) => {
  const real = require('../notes.js').createNotesManager({ record: { append: async () => {} }, redactor: makeRedactor([]), roles: rolesFor(`${ME},other@example.com`, ME), actions: null });
  real.startCall(1, { project: { id: BETA, name: 'Beta' } });
  real.note({ kind: 'decision', text: 'Synthetic decision.' }, { snapshotKeys: new Set(), speaker: 'Someone', generation: 1 });
  real.endCall();
  const get = await startActions(t, { notes: real, scope: scope52 });
  const listed = async (project, email) => (await get(`/api/notes?project=${project}`, { method: 'GET', email })).json();
  const [set] = (await listed(BETA, ME)).sets;
  assert.deepEqual((await listed(ALPHA, ME)).sets, []);
  assert.equal((await get(`/api/notes/${set.id}/approve?project=${ALPHA}`, { body: { hash: set.hash } })).status, 404);
  assert.equal((await get(`/api/notes/${set.id}/discard?project=${ALPHA}`, { body: null })).status, 404);
  assert.equal((await get(`/api/notes/${set.id}/download?project=${ALPHA}`, { method: 'GET' })).status, 404);
  // a member sees the set without the approval text and is refused every change
  const member = await listed(BETA, 'other@example.com');
  assert.deepEqual([member.can_approve, member.sets.length, member.sets[0].markdown], [false, 1, undefined]);
  for (const tail of ['approve', 'discard', `${set.notes[0].id}/remove`, `${set.notes[0].id}/edit`]) {
    assert.equal((await get(`/api/notes/${set.id}/${tail}?project=${BETA}`, { body: { hash: set.hash, kind: 'decision', text: 'x' }, email: 'other@example.com' })).status, 403, tail);
  }
  assert.equal((await get(`/api/notes/${set.id}/approve?project=${BETA}`, { body: { hash: set.hash } })).status, 200);
  assert.equal((await get(`/api/notes/${set.id}/download?project=${BETA}`, { method: 'GET', email: 'other@example.com' })).status, 200);
});

test('notes publication sends the approved binding and exact downloaded bytes through scoped MCP without pairing', async (t) => {
  const { composeWrites } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-publication-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const world = projectWorld();
  const roles = rolesFor(`${ME},other@example.com`, ME);
  const repo = 'https://github.com/o/b';
  const key = `cfk_${'N'.repeat(24)}`;
  const notesKeyFile = path.join(dir, 'notes-key');
  fs.writeFileSync(notesKeyFile, key, { mode: 0o600 });
  const writes = [], lookups = [];
  const destinationCalls = [], denied = [];
  let githubId = 123456, repositoryUrl = repo, visibility = 'private';
  let notesRead = true, notesWrite = true, authorizations = 0;
  let reply;
  const mcp = http.createServer(async (req, res) => {
    if (req.headers.authorization !== `Bearer ${key}`) return res.writeHead(401).end();
    if (req.method !== 'POST') return res.writeHead(405).end();
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const { method, id, params } = JSON.parse(Buffer.concat(chunks));
    if (id === undefined) return res.writeHead(202).end();
    const respond = (result) => res.writeHead(200, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ jsonrpc: '2.0', id, result }));
    if (method === 'initialize') {
      authorizations++;
      return respond({ protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'cfactory', version: '1' } });
    }
    const { name, arguments: args } = params;
    const canCall = name === 'cfactory_publish_notes_pr' ? notesWrite : notesRead;
    if (!canCall) {
      denied.push(name);
      return res.writeHead(403).end();
    }
    let payload;
    if (name === 'cfactory_notes_publication_destination') {
      destinationCalls.push(args);
      payload = { repository_id: 3, repository_url: repositoryUrl, github_repository_id: githubId,
        visibility, public_allowed: true };
    } else if (name === 'cfactory_publish_notes_pr') {
      writes.push(args);
      return res.destroy();
    } else if (name === 'cfactory_notes_publication_status') {
      lookups.push(args);
      payload = reply;
    } else {
      return res.writeHead(404).end();
    }
    return respond({ content: [{ type: 'text', text: JSON.stringify(payload) }] });
  });
  await new Promise((resolve) => mcp.listen(0, '127.0.0.1', resolve));
  t.after(() => mcp.close());
  const scope = { ...scope52, writes_enabled: false, notes_enabled: true,
    source: { ...scope52.source, kind: 'cfactory', mcp_url: `http://127.0.0.1:${mcp.address().port}/mcp`,
      notes_publication_key_file: notesKeyFile } };
  const compose = (notesPublicationMode) => composeWrites({ scope, source: world.source, brain: { note() {} },
    redactor: makeRedactor([]), roles, dir, callsEnabled: false, notesPublicationMode });
  fs.chmodSync(notesKeyFile, 0o640);
  await assert.rejects(compose('on'), /notes-publication-key-file/);
  assert.equal((await compose('off')).notes.publications, null);
  await assert.rejects(compose('ON'), /notes-publication-mode/);
  fs.chmodSync(notesKeyFile, 0o600);
  const alias = path.join(dir, 'read-key');
  fs.symlinkSync(notesKeyFile, alias);
  scope.source.key_file = alias;
  await assert.rejects(compose('on'), /notes-publication-key-file/);
  delete scope.source.key_file;
  const { notes, record } = await compose('on');
  notes.startCall(1, { project: { id: BETA, name: 'Beta', repositories: [{ id: 3, path: 'o/b' }] } });
  notes.note({ kind: 'decision', text: 'Résumé \uD800.' }, { snapshotKeys: new Set(), speaker: 'Someone', generation: 1 });
  notes.endCall();
  const get = await startActions(t, { notes, source: world.source, scope, roles });
  const read = { method: 'GET' };
  const [set] = (await (await get(`/api/notes?project=${BETA}`, read)).json()).sets;
  const base = `/api/notes/${set.id}`;
  const ep = (suffix = '', projectId = BETA) => `${base}/publication${suffix}?project=${projectId}`;
  const destination = { repository_id: '3' };
  assert.equal((await get(ep(), read)).status, 409);
  assert.equal((await get(`${base}/approve?project=${BETA}`, { body: { hash: set.hash } })).status, 200);
  notesRead = false;
  assert.deepEqual(await (await get(ep(), read)).json(), { repositories: [] });
  assert.deepEqual(denied, ['cfactory_notes_publication_destination']);
  notesRead = true;
  assert.deepEqual(await (await get(ep(), read)).json(), { repositories: [{ id: '3', name: 'o/b' }] });
  assert.equal((await get(ep('', ALPHA), read)).status, 404);
  assert.equal((await get(ep('', HIDDEN), read)).status, 403);
  assert.equal((await get(ep(), { ...read, email: 'other@example.com' })).status, 403);
  assert.equal((await get(ep('/preview'), { body: destination, headers: { Origin: 'https://foreign.example' } })).status, 403);
  assert.equal((await get(ep('/preview'), { body: { repository_id: '2' } })).status, 409);
  const preview = () => get(ep('/preview'), { body: destination }).then((response) => response.json());
  const confirm = ({ operation_id, hash }) => get(ep('/confirm'), { body: { ...destination, operation_id, hash } });
  const outdated = await preview();
  const original = world.projects[1];
  world.projects[1] = project(BETA, 'Beta', [4], ['o/h']);
  assert.equal((await confirm(outdated)).status, 409);
  assert.deepEqual(writes, []);
  world.projects[1] = original;
  for (const change of [
    (changed) => { githubId = changed ? 987654 : 123456; },
    (changed) => { repositoryUrl = changed ? 'https://github.com/o/c' : repo; },
    (changed) => { visibility = changed ? 'public' : 'private'; },
  ]) {
    const stale = await preview();
    change(true);
    assert.equal((await confirm(stale)).status, 409);
    change(false);
  }
  assert.deepEqual(writes, []);
  const reviewed = await preview();
  assert.equal((await confirm(reviewed)).status, 202);
  const download = await get(`${base}/download?project=${BETA}`, read);
  const content = await download.text();
  assert.equal(content, reviewed.markdown);
  assert.match(content, /Résumé �/);
  assert.equal(writes.length, 1);
  assert.deepEqual(writes[0], { operation_id: reviewed.operation_id, project_id: BETA,
    repository_id: 3, repository_url: repo, github_repository_id: 123456, visibility: 'private',
    path: reviewed.path, content, content_sha256: require('node:crypto').createHash('sha256').update(content).digest('hex') });
  assert.ok(destinationCalls.length > 0);
  assert.ok(destinationCalls.every((args) => JSON.stringify(args) === JSON.stringify({ project_id: BETA, repository_id: 3 })));
  const [entry] = record.notePublications();
  assert.equal(entry.github_repository_id, 123456);
  assert.doesNotMatch(JSON.stringify(entry), /Résumé|cfk_/);
  const rediscovered = await get(ep('/preview'), { body: destination });
  assert.equal(rediscovered.status, 409);
  const existing = await rediscovered.json();
  assert.equal(existing.outcome, 'unconfirmed');
  assert.equal(existing.operation_id, reviewed.operation_id);
  assert.equal(existing.markdown, undefined);
  const status = `${ep('/status')}&operation_id=${existing.operation_id}`;
  reply = { operation_id: entry.id, path: entry.path, content_sha256: entry.content_sha256,
    outcome: 'succeeded', repository_id: 4, github_repository_id: 123456, pull_request_number: 2, pull_request_url: `${repo}/pull/2` };
  assert.equal((await (await get(status, read)).json()).outcome, 'unconfirmed');
  reply.repository_id = '3';
  assert.equal((await (await get(status, read)).json()).outcome, 'unconfirmed');
  reply.repository_id = 3;
  reply.github_repository_id = 987654;
  assert.equal((await (await get(status, read)).json()).outcome, 'unconfirmed');
  assert.deepEqual(lookups, Array.from({ length: 3 }, () => ({ operation_id: reviewed.operation_id })));
  // Reopen with the writer scope withdrawn and a pre-binding audit row.
  await record.append({ ...entry, github_repository_id: undefined });
  notesWrite = false;
  delete reply.github_repository_id;
  const drained = await compose('drain');
  assert.equal(drained.notes.publications.canPublish, false);
  for (let attempt = 0; attempt < 100 && drained.record.notePublications()[0].state !== 'succeeded'; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.equal(drained.record.notePublications()[0].state, 'succeeded');
  const getDrained = await startActions(t, { notes: drained.notes, source: world.source, scope, roles });
  assert.equal((await getDrained(ep('/confirm'), { body: { ...destination, ...reviewed } })).status, 404);
  assert.equal((await (await getDrained(status, read)).json()).pull_request_url, `${repo}/pull/2`);
  assert.ok(authorizations >= 2);
  assert.deepEqual(lookups, Array.from({ length: 4 }, () => ({ operation_id: reviewed.operation_id })));
  assert.deepEqual(denied, ['cfactory_notes_publication_destination']);
  assert.equal(writes.length, 1);
});

test('stalled publication recovery does not delay notes startup or download', async (t) => {
  const { composeWrites } = require('../server.js');
  const { createRecord } = require('../actions-record.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-recovery-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const redactor = makeRedactor([]);
  await createRecord({ dir, redactor }).append({ id: 'fixture', kind: 'notes-publication', state: 'pending' });
  let finish;
  const stalled = new Promise((r) => { finish = r; });
  t.after(() => finish({ outcome: 'pending' }));
  const { notes } = await composeWrites({ scope: { notes_enabled: true }, redactor, brain: { note() {} }, dir,
    roles: rolesFor(ME, ME), callsEnabled: false,
    notesPublication: { destination() {}, publish() {}, status: () => stalled },
  });
  notes.startCall(1);
  notes.note({ kind: 'decision', text: 'Synthetic decision.' }, { snapshotKeys: new Set(), speaker: 'Someone', generation: 1 });
  notes.endCall();
  const [set] = notes.list(ME).sets;
  assert.equal((await notes.approve(set.id, ME, set.hash)).status, 200);
  assert.equal((await notes.download(set.id)).status, 200);
  assert.equal((await Promise.race([stalled.then(() => 'finished'), Promise.resolve('pending')])), 'pending');
});

test('composeWrites with only notes on builds the record and the notes manager, no writer', async () => {
  const { composeWrites } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-notes-'));
  const scope = { name: 'F', writes_enabled: false, shares_enabled: false, notes_enabled: true, source: { kind: 'cfactory' } };
  const brain = { ...fakeBrain, note: async () => ({ note: 'none' }) };
  try {
    const made = await composeWrites({ scope, source, brain, redactor: makeRedactor([]), roles: rolesFor(ME, ME), dir });
    assert.equal(made.actions, null);
    assert.equal(made.shares, null);
    assert.ok(made.record);
    assert.equal(typeof made.notes.startCall, 'function');
    await assert.rejects(composeWrites({ scope, source, brain: fakeBrain, redactor: makeRedactor([]), roles: rolesFor(ME, ME), dir }), /notes-need-brain/);
    const off = await composeWrites({ scope: { ...scope, notes_enabled: false }, source, brain, redactor: makeRedactor([]), roles: rolesFor(ME, ME), dir });
    assert.equal(off.notes ?? null, null);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('project GitHub bindings match each repository, ignore mismatches and duplicate names, and never fall back', async (t) => {
  const { composeLookups } = require('../server.js');
  const bindings = (github_read) => ({ allow: [{ id: 'a', github_read }] });
  const scope = { lookups_enabled: true, source: { repository_id: 9, mcp_url: 'x' }, projects: bindings([
    { repository_id: 1, owner: 'Owner', repo: 'One' }, { repository_id: 2, owner: 'Owner', repo: 'Two' }]) };
  const createSource = () => ({ start: async () => {}, forRepositories: (ids) => ({ ids }) });
  const made = await composeLookups({ scope, key: 'k', redactor: makeRedactor([]), tokens: { 1: 'token-one', 2: 'token-two' }, createSource });
  t.after(() => made.endpoint.close());
  const binding = { projectId: 'a', repositories: [{ id: 1, path: 'owner/one' }, { id: 2, path: 'OWNER/TWO' }] };
  const fetcher = globalThis.fetch, requested = [];
  globalThis.fetch = async (url, init) => {
    requested.push([String(url), init.headers.Authorization]);
    const pathname = new URL(url).pathname;
    const data = pathname.endsWith('/commits/main') ? { sha: 'a'.repeat(40) } : pathname.endsWith('/issues/7')
      ? { title: 'issue seven', state: 'open' } : { default_branch: 'main' };
    return new Response(JSON.stringify(data));
  };
  try {
    const selected = made.lookupsFor(binding);
    assert.deepEqual(selected.githubs.map((g) => g.repositoryId), [1, 2]);
    assert.equal(selected.lookups.tools({ project: { github: null, githubs: selected.githubs }, tools: ['get_issue'] }).length, 1);
    const controller = new AbortController();
    const ctx = { project: { bound: true, github: null, githubs: selected.githubs }, tools: ['get_issue'],
      signal: controller.signal, reads: [] };
    for (const repo of ['owner/one', 'owner/two']) await selected.lookups.call(ctx, 'get_issue', { number: 7, repo });
    assert.deepEqual(ctx.reads.map((r) => r.repo), ['Owner/One', 'Owner/Two']);
    assert.deepEqual(requested.map(([, auth]) => auth),
      ['Bearer token-one', 'Bearer token-one', 'Bearer token-one', 'Bearer token-two', 'Bearer token-two', 'Bearer token-two']);
    assert.ok(requested.slice(0, 3).every(([url]) => url.includes('/Owner/One')));
    assert.ok(requested.slice(3).every(([url]) => url.includes('/Owner/Two')));
  } finally { globalThis.fetch = fetcher; }
  const errors = []; const original = console.error;
  console.error = (line) => errors.push(line);
  try {
    const unmatched = made.lookupsFor({ ...binding, repositories: [{ id: 1, path: 'other/repo' }] });
    assert.deepEqual(unmatched.githubs, []);
    assert.deepEqual(unmatched.lookups.tools({ project: { github: null, githubs: [] }, tools: ['get_issue', 'find_cards'] }).map((x) => x.name), ['find_cards']);
    const duplicate = made.lookupsFor({ ...binding, repositories: [{ id: 1, path: 'owner/one' }, { id: 2, path: 'owner/one' }] });
    assert.deepEqual(duplicate.githubs.map((g) => g.repositoryId), [1]); // only the matching binding survives
    const misconfigured = await composeLookups({ scope: { ...scope, projects: bindings([
      { repository_id: 1, owner: 'Owner', repo: 'One' }, { repository_id: 2, owner: 'owner', repo: 'one' }]) },
    key: 'k', redactor: makeRedactor([]), tokens: { 1: 'one', 2: 'two' }, createSource });
    t.after(() => misconfigured.endpoint.close());
    assert.deepEqual(misconfigured.lookupsFor(binding).githubs.map((g) => g.repositoryId), [1]);
    const sameName = await composeLookups({ scope: { ...scope, projects: bindings([
      { repository_id: 1, owner: 'Owner', repo: 'One' }, { repository_id: 2, owner: 'owner', repo: 'one' }]) },
    key: 'k', redactor: makeRedactor([]), tokens: { 1: 'one', 2: 'two' }, createSource });
    t.after(() => sameName.endpoint.close());
    assert.deepEqual(sameName.lookupsFor({ ...binding, repositories: [{ id: 1, path: 'owner/one' }, { id: 2, path: 'owner/one' }] }).githubs, []);
  } finally { console.error = original; }
  assert.ok(errors.length >= 3);
  assert.ok(errors.every((line) => /^rfactory-web: github-binding-unmatched [12]$/.test(line)));
});

// slice web-github (#2): a GitHub source gives the older reply, redacted, and nothing else
const SECRET = 'planted-secret-value-123';
const ghItems = [
  { id: 'o/r#1', kind: 'issue', title: 'one', state: 'done', evidence: [], updated_at: '2026-01-01' },
  { id: 'o/r#2', kind: 'issue', title: 'two', state: 'in_progress', evidence: [], updated_at: '2026-01-03' },
  { id: 'o/r#3', kind: 'issue', title: 'three', state: 'blocked', evidence: [] },
  { id: 'o/r#4', kind: 'issue', title: 'four', state: 'blocked', evidence: [] },
  { id: 'o/r#5', kind: 'issue', title: 'five', state: 'left', evidence: [] },
  { id: 'o/r#6', kind: 'issue', title: 'six', state: 'unknown', evidence: [] },
];
const ghSource = (over = {}) => {
  const calls = [];
  return { calls, kind: 'github', snapshot: async (...args) => { calls.push(args);
    return { items: ghItems, fetched_at: 'F', newest_update: '2026-01-03', truncated: false, ...over }; } };
};
const GH_KEYS = ['counts', 'destination', 'fetched_at', 'items', 'newest_update', 'summary', 'summary_error', 'truncated', 'unknown'];

test('GitHub standup: the older layout, the fixed sentence, no arguments taken from the request', async (t) => {
  const gh = ghSource();
  const get = await start(t, { source: gh, redactor: makeRedactor([]) });
  const r = await get('/api/standup', { method: 'POST' });
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.deepEqual(Object.keys(body).sort(), GH_KEYS);
  assert.deepEqual(body.unknown.map((i) => i.id), ['o/r#6']);
  assert.equal(body.summary, 'Repository: 1 done, 1 in progress, 2 blocked, 1 left, 1 unknown.');
  assert.deepEqual([body.fetched_at, body.truncated, body.summary_error, body.destination], ['F', false, null, 'the server']);
  const other = await get('/api/standup?project=x&repo=o/other', { method: 'POST', body: JSON.stringify({ repo: 'o/other', project: 'y' }) });
  assert.deepEqual(await other.json(), body);
  assert.deepEqual(gh.calls, [[], []]);
  const cut = await start(t, { source: ghSource({ truncated: true }), redactor: makeRedactor([]) });
  assert.equal((await (await cut('/api/standup', { method: 'POST' })).json()).summary,
    'Repository: 1 done, 1 in progress, 2 blocked, 1 left, 1 unknown. The repository has more items than were read.');
});

test('GitHub standup: planted secrets are redacted; source errors give only codes', async (t) => {
  const leaky = { ...ghSource(), snapshot: async () => ({ items: [{ ...ghItems[0], title: `t ${SECRET}`, evidence: [`e ${SECRET}`] }, ghItems[5]],
    fetched_at: 'F', newest_update: null, truncated: false }) };
  const get = await start(t, { source: leaky, redactor: makeRedactor([SECRET]) });
  const text = await (await get('/api/standup', { method: 'POST' })).text();
  assert.ok(!text.includes(SECRET));
  assert.match(text, /t \[redacted\]/);
  assert.match(text, /e \[redacted\]/);
  for (const [message, code] of [['source-timeout', 'source-timeout'], [`boom ${SECRET}`, 'source-error']]) {
    const bad = await start(t, { source: { kind: 'github', snapshot: async () => { throw new Error(message); } }, redactor: makeRedactor([SECRET]) });
    const r = await bad('/api/standup', { method: 'POST' });
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), { error: code });
  }
});

test('GitHub app: review, call, approval routes are 404 and the source is never touched; config says github', async (t) => {
  const boom = () => { throw new Error('touched'); };
  const gh = { kind: 'github', snapshot: boom, standupData: boom, reviewData: boom };
  const get = await start(t, { source: gh, redactor: makeRedactor([]) });
  for (const p of ['/api/review', '/api/review/KEY-1', '/api/review/%00']) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get('/api/review', {}, 'x@example.com')).status, 403);
  assert.equal((await get('/api/review', {}, null)).status, 401);
  for (const p of ['/api/actions', '/api/shares', '/api/investigations']) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get('/api/call', { method: 'POST', body: '{}' })).status, 404);
  assert.deepEqual(await (await get('/api/config')).json(), { commit: '', projects: false, source: 'github' });
  const cf = await start(t, { source, brain: fakeBrain });
  assert.ok(!('source' in await (await cf('/api/config')).json()));
});

test('composeStandalone refuses each CFactory switch and a missing token, and returns the started source', async () => {
  const { composeStandalone } = require('../server.js');
  const made = [];
  const createSource = (o) => { made.push(o); return { started: false, async start() { this.started = true; } }; };
  const ok = { scope: {}, token: 'tok-12345678', env: { GITHUB_MCP_SERVER_BIN: '/bin/x' }, createSource };
  for (const bad of [{ scope: { shares_enabled: true } }, { scope: { lookups_enabled: true } },
    { env: { RFACTORY_CALLS: '1' } }, { env: { RFACTORY_DESKTOP: '1' } }]) {
    await assert.rejects(composeStandalone({ ...ok, ...bad }), /^Error: unsupported-scope$/);
  }
  await assert.rejects(composeStandalone({ ...ok, token: '' }), /^Error: github-token-missing$/);
  assert.equal(made.length, 0);
  const source = await composeStandalone(ok);
  assert.equal(source.started, true);
  assert.deepEqual([made[0].bin, made[0].token], ['/bin/x', 'tok-12345678']);
});

test('composeStandalone allows calls only for github + claude-cli, without the Factory switches', async () => {
  const { composeStandalone } = require('../server.js');
  const made = [];
  const createSource = (o) => { made.push(o); return { async start() {} }; };
  const scope = { source: { kind: 'github' }, brain: { kind: 'claude-cli' } };
  const ok = { scope, token: 'tok-12345678', env: { RFACTORY_CALLS: '1' }, createSource };
  assert.ok(await composeStandalone(ok));
  made.length = 0;
  const refused = [
    ...['writes_enabled', 'investigations_enabled', 'notes_enabled', 'agents', 'meeting_workspaces', 'shares_enabled', 'lookups_enabled']
      .map((field) => ({ scope: { ...scope, [field]: true } })),
    { env: { RFACTORY_CALLS: '1', RFACTORY_DESKTOP: '1' } },
    ...['jira', 'gitlab', 'linear', 'local-git'].map((kind) => ({ scope: { ...scope, source: { kind } } })),
    ...['ollama', 'openai-compat'].map((kind) => ({ scope: { ...scope, brain: { kind } } })),
    { scope: { source: { kind: 'github' } } },
  ];
  for (const bad of refused) {
    await assert.rejects(composeStandalone({ ...ok, ...bad }), { message: 'unsupported-scope' }, JSON.stringify(bad));
  }
  assert.equal(made.length, 0);
});

test('standalone github: only an approver from the page origin starts a call', async (t) => {
  const call = fakeCall();
  const APPROVER = 'approver@example.com';
  const request = await listen(t, createApp({ scope: {}, source: { kind: 'github' }, redactor: makeRedactor([]),
    roles: rolesFor(`${ME},${APPROVER}`, APPROVER), call }));
  const post = (email, headers) => request('/api/call', { method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ link: 'https://meet.google.com/abc-defg-hij' }) }, email);
  const page = { 'X-RFactory-Action': '1', Origin: request.base };
  for (const [email, headers] of [[ME, page], [APPROVER, { Origin: request.base }], [APPROVER, { ...page, Origin: 'https://evil.example' }]]) {
    const r = await post(email, headers);
    assert.equal(r.status, 403);
  }
  assert.equal(call.started.length, 0);
  assert.equal((await post(APPROVER, page)).status, 202);
  assert.equal(call.started.length, 1);
});

test('main() starts a GitHub scope with the fake MCP binary; a failing start-up leaks no token', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-github-'));
  const saved = { ...process.env };
  const stderr = process.stderr.write;
  t.after(() => {
    process.stderr.write = stderr;
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
    Object.assign(process.env, saved);
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const token = 'synthetic-web-token-9876';
  const tokenFile = path.join(dir, 'token');
  fs.writeFileSync(tokenFile, `${token}\n`, { mode: 0o600 });
  const scopeFile = path.join(dir, 'scope.json');
  fs.writeFileSync(scopeFile, JSON.stringify({ name: 'gh', source: { kind: 'github', owner: 'o', repo: 'r', token_file: tokenFile },
    brain: { kind: 'claude-cli', home: dir, approved_hash: '', destination: 'third-party' }, writes_enabled: false }));
  const recorded = require('../../core/test/fixtures/github-tools-1.14.0.json');
  let n = 0;
  const fakeBin = (config) => {
    const bin = path.join(dir, `fake-${n++}.js`);
    fs.writeFileSync(bin, `#!${process.execPath}\nrequire(${JSON.stringify(path.join(__dirname, '../../core/test/fake-github-mcp.js'))}).run(${JSON.stringify({ tools: recorded, results: { list_issues: { issues: [] }, list_pull_requests: [] }, ...config })});\n`, { mode: 0o755 });
    return bin;
  };
  Object.assign(process.env, { RFACTORY_SCOPE_FILE: scopeFile, RFACTORY_ALLOWED_EMAILS: ME, PORT: '0', GITHUB_MCP_SERVER_BIN: fakeBin({}) });
  for (const k of ['RFACTORY_APPROVERS', 'RFACTORY_ADMINS', 'RFACTORY_CALLS', 'RFACTORY_DESKTOP']) delete process.env[k];
  const server = await require('../server.js').main();
  try {
    await new Promise((r) => (server.listening ? r() : server.once('listening', r)));
    const url = `http://127.0.0.1:${server.address().port}/api/standup`;
    const r = await fetch(url, { method: 'POST', headers: { 'X-Forwarded-Email': ME } });
    assert.equal(r.status, 200);
    const body = await r.json();
    assert.ok(body.fetched_at && body.truncated === false);
    assert.equal((await fetch(url, { method: 'POST', headers: { 'X-Forwarded-Email': 'x@example.com' } })).status, 403);
  } finally { await new Promise((r) => server.close(r)); }
  process.env.RFACTORY_CALLS = '1';
  // what main() hands the call manager: `scope` is what removes the token variable from the bot's environment
  const callModule = require('../call.js');
  const { createCallManager } = callModule;
  let args;
  callModule.createCallManager = (options) => createCallManager(args = options);
  let calling;
  try { calling = await require('../server.js').main(); } finally { callModule.createCallManager = createCallManager; }
  try {
    await new Promise((r) => (calling.listening ? r() : calling.once('listening', r)));
    assert.equal(args.scope?.source.kind, 'github');
    assert.ok(args.source && args.brain && args.redactor);
    for (const k of ['avatar', 'listen', 'language']) assert.ok(k in args && args[k] === args.scope[k], k);
    for (const k of ['actions', 'shares', 'notes', 'investigations', 'desktop', 'meetings']) assert.equal(k in args, false, k);
    const base = `http://127.0.0.1:${calling.address().port}`;
    const config = await (await fetch(`${base}/api/config`, { headers: { 'X-Forwarded-Email': ME } })).json();
    assert.equal(config.source, 'github');
    assert.equal(config.listen, 'auto');
    const start = await fetch(`${base}/api/call`, { method: 'POST', headers: { 'X-Forwarded-Email': ME, 'Content-Type': 'application/json',
      'X-RFactory-Action': '1', Origin: base }, body: JSON.stringify({ link: 'https://meet.google.com/abc-defg-hij' }) });
    assert.equal(start.status, 403);
  } finally { await new Promise((r) => calling.close(r)); delete process.env.RFACTORY_CALLS; }
  let written = '';
  process.stderr.write = (chunk, ...rest) => { written += chunk; return stderr.call(process.stderr, chunk, ...rest); };
  const failingPidFile = path.join(dir, 'failing-child.pid');
  process.env.GITHUB_MCP_SERVER_BIN = fakeBin({ tools: [], stderrToken: true, pidFile: failingPidFile });
  const failure = await require('../server.js').main().then(() => null, (e) => e);
  process.stderr.write = stderr;
  assert.ok(failure, 'start-up must reject');
  assert.match(String(failure.message), /missing tool/);
  assert.equal(fs.existsSync(failingPidFile), true, 'start-up reached the child');
  assert.ok(!String(failure.message).includes(token) && !written.includes(token));
});

const jiraCloudId = '11111111-2222-3333-4444-555555555555';
const jiraToken = 'synthetic-web-jira-token';
const jiraScope = (token_file) => ({
  name: 'team-abc',
  source: { kind: 'jira', cloud_id: jiraCloudId, project: 'ABC', email: 'rfactory-reader@example.com',
    token_file, flagged_field: 'customfield_10021' },
  mapping: { status: { 'Waiting for customer': 'blocked' } },
  brain: { destination: 'rfactory-host' },
  writes_enabled: false,
});
const jiraItems = [
  { id: 'ABC-1', kind: 'issue', title: 'Done', state: 'done' },
  { id: 'ABC-2', kind: 'issue', title: 'Title ' + SECRET, source_state: 'Status ' + SECRET, state: 'unknown' },
];

test('Jira standup: exact reply, redaction, and summary for complete, empty and truncated reads', async (t) => {
  let result = { items: jiraItems, fetched_at: 'F', newest_update: 'N', truncated: false };
  const calls = [];
  const source = { kind: 'jira', snapshot: async (...args) => { calls.push(args); return result; } };
  const get = await start(t, { source, scope: jiraScope(), redactor: makeRedactor([SECRET]) });
  const post = { method: 'POST' };
  const response = await get('/api/standup', post);
  assert.equal(response.status, 200);
  const body = await response.json();
  const summary = 'Jira project ABC: 1 done, 0 in progress, 0 blocked, 0 left, 1 unknown.';
  const empty = 'Jira project ABC: 0 done, 0 in progress, 0 blocked, 0 left, 0 unknown.';
  const cut = ' The project has more issues than were read.';
  assert.deepEqual(Object.keys(body).sort(),
    ['counts', 'destination', 'fetched_at', 'items', 'newest_update', 'summary', 'summary_error', 'truncated', 'unknown']);
  assert.deepEqual(body.counts, { done: 1, in_progress: 0, blocked: 0, left: 0, unknown: 1 });
  assert.deepEqual([body.summary, body.summary_error, body.destination, body.fetched_at, body.newest_update, body.truncated],
    [summary, null, 'the server', 'F', 'N', false]);
  assert.deepEqual(body.items[1], { ...jiraItems[1], title: 'Title [redacted]', source_state: 'Status [redacted]' });
  assert.deepEqual(body.unknown, [body.items[1]]);
  assert.ok(!JSON.stringify(body).includes(SECRET));
  const different = await get('/api/standup?project=XYZ', { ...post, body: JSON.stringify({ project: 'XYZ' }) });
  assert.deepEqual(await different.json(), body);
  assert.deepEqual(calls, [[], []]);

  for (const [items, truncated, expected] of [
    [jiraItems, true, summary + cut],
    [[], false, empty + ' No issues matched the search for non-Done issues or issues updated in the last 14 days. If you expected matches, check that the Jira account can see the project.'],
    [[], true, empty + cut],
  ]) {
    result = { ...result, items, truncated };
    const r = await get('/api/standup', post);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).summary, expected);
  }
});

test('Jira standup maps source failures to fixed 502 error codes', async (t) => {
  let message;
  const source = { kind: 'jira', snapshot: async () => { throw new Error(message); } };
  const get = await start(t, { source, scope: jiraScope(), redactor: makeRedactor([]) });
  for (const [failure, code] of [
    ['jira-http-401', 'source-auth'], ['jira-http-403', 'source-auth'], ['source-timeout', 'source-timeout'],
    ['jira-http-429', 'source-error'], ['jira-paging', 'source-error'],
  ]) {
    message = failure;
    const r = await get('/api/standup', { method: 'POST' });
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), { error: code });
  }
});

test('Jira app only permits member requests for static files, config and standup', async (t) => {
  const calls = [];
  const boom = () => { calls.push('unexpected dependency call'); throw new Error('touched'); };
  const double = new Proxy({}, { get: () => boom });
  const call = new Proxy({ config: { listen: 'audio', sttConfigured: true } },
    { get: (target, key) => Object.hasOwn(target, key) ? target[key] : boom });
  const get = await start(t, { source: { kind: 'jira', snapshot: boom }, call, actions: double,
    shares: double, investigations: double, notes: double, profiles: { runner: double }, desktop: {}, scope: jiraScope() });
  for (const [url, method = 'GET'] of [
    ['/api/review'], ['/api/review/K-1'], ['/api/actions'], ['/api/actions/1/approve', 'POST'], ['/api/shares'],
    ['/api/investigations'], ['/api/call', 'POST'], ['/api/call', 'DELETE'], ['/api/call/events'], ['/api/projects'],
    ['/api/notes'], ['/api/profiles'], ['/p/x'], ['/api/nope'], ['/api/standup'], ['/api/config', 'POST'],
    ['/desktop.html'], ['/live.html'], ['/live.js'], ['/', 'HEAD'],
  ]) {
    const r = await get(url, { method });
    assert.equal(r.status, 404, method + ' ' + url);
    if (method !== 'HEAD') assert.deepEqual(await r.json(), { error: 'not-found' });
  }
  for (const url of ['/', '/app.js', '/api/config']) assert.equal((await get(url)).status, 200, url);
  assert.deepEqual(await (await get('/api/config')).json(), { commit: '', projects: false, source: 'jira' });
  for (const url of ['/', '/api/nope']) {
    assert.equal((await get(url, {}, 'x@example.com')).status, 403);
    assert.equal((await get(url, {}, null)).status, 401);
  }
  assert.deepEqual(calls, []);
});

test('Jira credential environment names are refused regardless of case or word order', () => {
  const { refuseJiraEnv, refuseKeyEnv } = require('../server.js');
  for (const name of ['JIRA_API_TOKEN', 'ATLASSIAN_TOKEN', 'TOKEN_JIRA', 'rfactory_jira_key', 'secret_atlassian', 'jira_password']) {
    const env = { [name]: jiraToken };
    assert.throws(() => refuseJiraEnv(env), { message: 'key-in-environment' });
    if (/atlassian/i.test(name)) assert.throws(() => refuseKeyEnv(env), /key-in-environment/);
    else assert.doesNotThrow(() => refuseKeyEnv(env));
  }
  assert.doesNotThrow(() => refuseJiraEnv({ RFACTORY_SCOPE_FILE: '/tmp/scope', JIRA_PROJECT: 'ABC' }));
});

test('composeStandalone checks Jira switches and the token without starting or fetching', async () => {
  const { composeStandalone } = require('../server.js');
  const calls = [];
  const source = { kind: 'jira', start: () => assert.fail('unexpected start'), snapshot: () => assert.fail('unexpected read') };
  const scope = jiraScope();
  const options = { scope, token: jiraToken, env: {}, createSource: (args) => { calls.push(args); return source; } };
  for (const bad of [{ scope: { ...scope, shares_enabled: true } }, { scope: { ...scope, lookups_enabled: true } },
    { env: { RFACTORY_CALLS: '1' } }, { env: { RFACTORY_DESKTOP: '1' } }]) {
    await assert.rejects(composeStandalone({ ...options, ...bad }), { message: 'unsupported-scope' });
  }
  await assert.rejects(composeStandalone({ ...options, token: '' }), { message: 'jira-token-missing' });
  assert.deepEqual(calls, []);
  const fetcher = globalThis.fetch;
  try {
    globalThis.fetch = () => assert.fail('unexpected fetch');
    assert.equal(await composeStandalone(options), source);
    assert.deepEqual(calls, [{ scope, token: jiraToken }]);
    assert.equal((await composeStandalone({ scope, token: jiraToken, env: {} })).kind, 'jira');
  } finally { globalThis.fetch = fetcher; }
});

function jiraStartupFixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-jira-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const tokenFile = path.join(dir, 'token');
  const scope = jiraScope(tokenFile);
  const scopeFile = path.join(dir, 'scope.json');
  fs.writeFileSync(tokenFile, jiraToken + '\n', { mode: 0o600 });
  fs.writeFileSync(scopeFile, JSON.stringify(scope));
  return { scope, tokenFile, env: { NODE_PATH: process.env.NODE_PATH || '', RFACTORY_SCOPE_FILE: scopeFile, RFACTORY_ALLOWED_EMAILS: ME } };
}

test('main starts Jira on loopback and waits until a member requests a standup to fetch', async (t) => {
  const { main } = require('../server.js');
  const { env } = jiraStartupFixture(t);
  const probe = http.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise((resolve, reject) => probe.close((error) => error ? reject(error) : resolve()));
  const saved = process.env;
  const realFetch = globalThis.fetch;
  const urls = [];
  let server;
  try {
    process.env = { ...env, PORT: String(port) };
    globalThis.fetch = async (url) => { urls.push(url); throw new Error('Jira unreachable'); };
    server = await main();
    if (!server.listening) await once(server, 'listening');
    assert.equal(server.address().address, '127.0.0.1');
    assert.deepEqual(urls, []);
    const post = (email) => realFetch('http://127.0.0.1:' + port + '/api/standup', {
      method: 'POST', headers: { 'X-Forwarded-Email': email },
    });
    const result = await post(ME);
    assert.equal(result.status, 502);
    assert.deepEqual(await result.json(), { error: 'source-error' });
    assert.equal((await post('x@example.com')).status, 403);
    assert.deepEqual(urls.map((url) => url.origin + url.pathname),
      ['https://api.atlassian.com/ex/jira/' + jiraCloudId + '/rest/api/3/search/jql']);
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
    if (server?.listening) await new Promise((resolve) => server.close(resolve));
  }
});

test('Jira startup exits with only a fixed code for bad token mode or credentials in the environment', (t) => {
  const { env, scope, tokenFile } = jiraStartupFixture(t);
  const base64 = Buffer.from(scope.source.email + ':' + jiraToken).toString('base64');
  for (const [mode, extra, code] of [
    [0o644, {}, 'jira-token-file-mode'],
    [0o600, { JIRA_API_TOKEN: jiraToken }, 'key-in-environment'],
  ]) {
    fs.chmodSync(tokenFile, mode);
    const result = spawnSync(process.execPath, [path.join(__dirname, '../server.js')],
      { env: { ...env, ...extra }, encoding: 'utf8', timeout: 10000 });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.equal(result.stderr.trim(), 'rfactory-web: ' + code);
    assert.equal(result.stdout, '');
    assert.ok(!result.stderr.includes(jiraToken) && !result.stderr.includes(base64));
  }
});

test('workspace HTTP and event projections enforce project membership and requester isolation', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-workspace-http-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { randomUUID } = require('node:crypto');
  const { createMeetings } = require('../meetings.js');
  const meetings = createMeetings({ dir });
  const id = randomUUID();
  meetings.start(id, 'repo:1');
  const peer = 'peer@example.com', outsider = 'outside@example.com';
  const orphan = randomUUID();
  meetings.start(orphan, 'repo:1');
  const replies = new Map();
  const get = await start(t, {
    source: { ...source, listProjects: async () => [], listRepositories: async () => [] },
    roles: rolesFor([ME, peer, outsider].join(','), outsider),
    scope: { projects: { allow: [{ id: 'repo:1' }, { id: 'repo:2' }] },
      meeting_workspaces: { members: { 'repo:1': [ME, peer], 'repo:2': [outsider] } } },
    meetings,
    call: {
      meetingState: (liveId, email) => liveId === id
        ? { state: 'in-call', hearing: 'captions', outcomes: [], question: replies.get(email) } : null,
      askMeeting: (_id, email, text) => {
        const q = { id: randomUUID(), text, state: 'queued' };
        replies.set(email, q);
        return { id: q.id, state: q.state };
      },
      subscribe: () => () => {},
    },
  });
  const endpoint = '/api/meetings/' + id;
  for (const suffix of ['', '/events']) assert.equal((await get(endpoint + suffix, {}, outsider)).status, 404);
  assert.equal((await get('/meetings/' + id, {}, outsider)).status, 404);
  const post = (body, extra = {}) => get(endpoint + '/questions', { method: 'POST', body: JSON.stringify(body), headers: extra });
  assert.equal((await post({ text: 'private one' })).status, 403);
  const headers = { origin: get.base, 'x-rfactory-action': '1' };
  assert.equal((await post({ text: 'private one', provider: 'other' }, headers)).status, 400);
  assert.equal((await post({ text: 'private one' }, headers)).status, 202);
  assert.equal((await (await get(endpoint)).json()).question.text, 'private one');
  assert.equal((await (await get(endpoint, {}, peer)).json()).question, undefined);
  for (const [email, sees] of [[ME, true], [peer, false]]) {
    const response = await get(endpoint + '/events', {}, email);
    const reader = response.body.getReader();
    try {
      const { value } = await reader.read();
      assert.equal(Buffer.from(value).toString().includes('private one'), sees);
    } finally { await reader.cancel(); }
  }
  const list = await (await get('/api/meetings?project=repo:1')).json();
  assert.equal(list.active_href, '/meetings/' + id);
  assert.deepEqual(list.meetings.map(({ id }) => id), [id]);
  assert.equal(list.meetings[0].href, '/meetings/' + id);
  assert.equal(list.meetings[0].state, 'in-call');
  for (const suffix of ['', '/events']) assert.equal((await get('/api/meetings/' + orphan + suffix)).status, 404);
});

test('legacy notes routes apply the workspace grant to a bound set and honour deletion', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-workspace-notes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { randomUUID } = require('node:crypto');
  const { createMeetings } = require('../meetings.js');
  const { createNotesManager } = require('../notes.js');
  const { createRecord } = require('../actions-record.js');
  const id = randomUUID(), projectId = 'repo:1', outsider = 'outside@example.com';
  const meetings = createMeetings({ dir: path.join(dir, 'meetings') });
  const roles = rolesFor([ME, outsider].join(','), [ME, outsider].join(','));
  const redactor = makeRedactor([]);
  const record = createRecord({ dir: path.join(dir, 'actions'), redactor });
  const notes = createNotesManager({ record, redactor, roles, meetings,
    mayUseMeeting: (project, email) => project === projectId && email === ME });
  meetings.start(id, projectId);
  notes.startCall(1, { meetingId: id, project: { id: projectId, name: 'Alpha' } });
  notes.note({ kind: 'decision', text: 'Approved only by the test approver' }, { generation: 1 });
  meetings.finish(id);
  notes.endCall();
  const { id: setId, hash } = notes.list(ME, projectId).sets[0];

  const get = await start(t, {
    source: { ...source, listProjects: async () => [], listRepositories: async () => [] },
    roles, redactor, meetings, notes,
    scope: { projects: { allow: [{ id: projectId }] }, meeting_workspaces: { members: { [projectId]: [ME] } } },
  });
  const project = '?project=' + encodeURIComponent(projectId);
  assert.deepEqual((await (await get('/api/notes' + project, {}, outsider)).json()).sets, []);
  const root = '/api/notes/' + setId;
  const headers = { origin: get.base, 'x-rfactory-action': '1' };
  const post = { method: 'POST', headers, body: JSON.stringify({ hash }) };
  for (const operation of ['approve', 'discard', 'note/edit', 'note/remove', 'note/propose']) {
    assert.equal((await get(root + '/' + operation + project, post, outsider)).status, 404);
  }
  assert.equal((await get(root + '/approve' + project, post)).status, 200);
  assert.equal((await get(root + '/download' + project, {}, outsider)).status, 404);
  assert.match(await (await get(root + '/download' + project)).text(), /Approved only/);
  const outcome = await (await get('/api/meetings/' + id)).json();
  assert.equal(outcome.recap.state, 'saved');
  assert.equal((await get('/api/meetings/' + id, { method: 'DELETE', headers })).status, 204);
  assert.equal((await get(root + '/download' + project)).status, 404);
  assert.equal((await get(root + '/approve' + project, post)).status, 404);

  const second = randomUUID();
  meetings.start(second, projectId);
  notes.startCall(2, { meetingId: second, project: { id: projectId, name: 'Alpha' } });
  notes.note({ kind: 'decision', text: 'Discard this draft' }, { generation: 2 });
  meetings.finish(second);
  notes.endCall();
  const [draft] = notes.list(ME, projectId).sets;
  const workspace = '/api/meetings/' + second;
  assert.equal((await (await get(workspace)).json()).recap.state, 'awaiting-approval');
  assert.equal((await get('/api/notes/' + draft.id + '/discard' + project, post)).status, 200);
  assert.equal((await (await get(workspace)).json()).recap.state, 'unavailable');
});

test('composed card shares use the scoped source and rebind; a foreign page cannot approve the tuple', async (t) => {
  const roles = rolesFor(ME, ME);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-card-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const binding = { projectId: ALPHA, name: 'Alpha', repositories: [{ id: 2 }] };
  const ids = [];
  const source = { resolveShareCard: async (key) => ({ repository_id: 2, card_key: key }) };
  const { shares } = await require('../server.js').composeWrites({ scope: { shares_enabled: true, card_shares_enabled: true,
    name: 'Factory', source: { repository_id: 2 } }, dir, roles, redactor: makeRedactor([]), source,
    rebind: async (id) => { ids.push(id); return binding; } });
  const desktop = { onEvent() {} };
  await shares.startCall(1, { desktop });
  const ask = () => shares.request({ view: 'card', card_key: 'FCT-12' }, 'Caller');
  assert.equal((await ask()).share?.view, 'card');
  await shares.startCall(2, { desktop, binding, view: source });
  const { share } = await ask();
  assert.deepEqual(ids, [ALPHA]);
  const a = await projectApp(t, { roles, shares });
  const origin = new URL((await a.get('/api/config')).url).origin;
  const result = await a.reply(`/api/shares/${share.id}/approve?project=${BETA}`, {
    ...posting({ hash: share.hash }), headers: { 'x-rfactory-action': '1', origin } });
  assert.deepEqual(result, [409, { error: 'not-this-project' }]);
  assert.equal(shares.list().pending[0].id, share.id);
  await shares.endCall();
});

test('old runner refusing card view-open never produces a running approval acknowledgement', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-card-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const scope = { name: 'Factory', shares_enabled: true, card_shares_enabled: true, source: { repository_id: 2 } };
  const roles = rolesFor(ME, ME);
  const cardSource = { resolveShareCard: async (key) => ({ card_key: key, repository_id: 2 }),
    cardView: async (key, repository_id, project) => ({ project, repository_id, at: new Date().toISOString(),
      card: { key, title: 'Test', column: 'ready', priority: null, tier: null, stages: { plan: 'none', code: 'none', test: 'none' } } }) };
  const { shares } = await require('../server.js').composeWrites({ scope, source: cardSource, roles, dir, redactor: makeRedactor([]) });
  const routes = [], states = [];
  shares.subscribe((event) => states.push(event.share.state));
  const desktop = require('../share-desktop.js').createShareDesktop({ desktopId: 'd1', runner: {
    list: async () => ({ status: 200, body: { desktops: [{ desktop_id: 'd1', nonce: 'nonce' }] } }),
    call: async (route, body) => {
      routes.push([route, body.view]);
      return route === 'view-open' && !['board', 'log'].includes(body.view) ? { status: 400, body: { error: 'bad-message' } } : { status: 200, body: { ok: true } };
    },
  } });
  await shares.startCall(1, { desktop });
  t.after(() => shares.endCall());
  const { share } = await shares.request({ view: 'card', card_key: 'FCT-12' }, ME);
  const get = await start(t, { shares, roles, scope, source: cardSource });
  const response = await get('/api/shares/' + share.id + '/approve', { ...posting({ hash: share.hash }), headers: { origin: get.base, 'x-rfactory-action': '1' } });
  assert.equal(response.status, 200);
  const { text } = await response.json();
  await until(() => states.includes('failed'));
  assert.deepEqual(routes.filter(([route]) => ['view-open', 'share-start'].includes(route)), [['view-open', 'card']]);
  assert.ok(!states.includes('running'));
  assert.match(text, /approved|starting/i);
  assert.doesNotMatch(text, /^sharing\b/i);
});

test('durable card share records preserve the frozen label and redact untrusted fields', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-card-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const prefix = '😀'.repeat(71) + 'token=';
  const secret = 'cfk_abcdefghijklmnopqrstuvwx', project = prefix + '[re';
  const scope = { name: prefix + secret, shares_enabled: true, card_shares_enabled: true, source: { repository_id: 2 } };
  const { shares, record } = await require('../server.js').composeWrites({ scope, roles: rolesFor(ME, ME), dir, redactor: makeRedactor([secret]),
    source: { resolveShareCard: async (key) => ({ card_key: key, repository_id: 2 }) } });
  await shares.startCall(1, { desktop: { onEvent() {} } });
  const { share } = await shares.request({ view: 'card', card_key: 'FCT-12' }, 'speaker ' + secret);
  const [{ approval_text }] = shares.list().pending;
  await shares.endCall();
  const rows = (await record.readDay(share.proposed_at.slice(0, 10))).map(({ entry }) => entry);
  assert.deepEqual(rows.map((r) => r.state), ['proposed', 'expired']);
  assert.deepEqual(rows.map((r) => r.project), [project, project]);
  assert.equal(rows[0].approval_text, approval_text);
  assert.ok(rows.every((r) => r.proposed_by === 'speaker [redacted]'));
  assert.doesNotMatch(JSON.stringify(rows), new RegExp(secret));
  await record.append({ kind: 'share', view: 'card', id: 'untrusted', project: secret, approval_text: secret, reason: secret });
  const { entry } = (await record.readDay(share.proposed_at.slice(0, 10))).at(-1);
  assert.deepEqual([entry.project, entry.approval_text, entry.reason], Array(3).fill('[redacted]'));
});

test('Jira note routes resolve a bound transition and dispatch only the reviewed decision', async t => {
  const { composeWrites } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jira-notes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const writeKey = path.join(dir, 'write');
  fs.writeFileSync(writeKey, 'cfk_' + 'A'.repeat(24), { mode: 0o600 });
  const cloud_id = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  const write = { project: 'RFT', issue_type_id: '1', transition_id: '2', destination_status_id: '3' };
  const scope = { ...scope52, notes_enabled: true, writes_enabled: true,
    source: { ...scope52.source, write_key_file: writeKey },
    projects: { allow: [{ id: ALPHA, jira_read: { cloud_id, projects: ['RFT'], email: 'read@example.test' }, jira_write: write }] } };
  const assignedRoles = rolesFor(ME + ',second@example.test,member@example.test', ME + ',second@example.test');
  let revoked = false;
  const roles = { has: (email, role) => !(revoked && role === 'approver') && assignedRoles.has(email, role) };
  const binding = { projectId: ALPHA, writable: true, repositories: [] };
  const trace = [];
  const issue = { key: 'RFT-9', id: '100', fields: { project: { key: 'RFT' }, status: { name: 'Ready', id: '7' },
    updated: '2026-12-12T01:00:00Z' }, transitions: [{ id: '2', name: 'Complete', to: { id: '3', name: 'Done' } }] };
  const names = { [ME]: 'Olivia', 'second@example.test': 'Sam' };
  let gatesOpen = true;
  let beforePost = () => {};
  const { actions, notes, record } = await composeWrites({ scope, roles, dir, rebind: async () => binding,
    source, brain: { note() {} }, redactor: makeRedactor([]), approverNames: names, jiraGatesOpen: () => gatesOpen,
    jiraWriteBindings: { [ALPHA]: { cloud_id, ...write, email: 'write@example.test', token: 'writer-synthetic' } },
    jiraTokens: { [ALPHA]: 'reader-synthetic' }, fetch: async (url, options) => {
      trace.push({ path: url.pathname, ...options, body: options.body && await new Response(options.body).text() });
      if (options.method === 'POST') return new Response(null, { status: 204 });
      if (url.pathname.endsWith('/transitions')) { beforePost(); beforePost = () => {}; return Response.json({ transitions: issue.transitions }); }
      return Response.json({ ...issue, transitions: [] });
    } });
  const get = await startActions(t, { scope, roles, source: projectWorld().source, actions, notes });
  await actions.startCall(1, { binding });
  notes.startCall(1, { project: { id: ALPHA }, writable: true });
  const propose = async (text, body = { what: 'jira', operation: 'transition' }, kind = 'decision') => {
    notes.note({ kind, text }, { generation: 1 });
    const set = notes.list(ME, ALPHA).sets[0];
    return get(`/api/notes/${set.id}/${set.notes.at(-1).id}/propose?project=${ALPHA}`, { body });
  };
  for (const text of ['RFX-9 is done', 'RFT-9 might be done', 'RFT-9 and RFT-8 are done']) assert.equal((await propose(text)).status, 409);
  for (const text of ['Ask user@example.test', 'A'.repeat(201)]) {
    assert.equal((await propose(text, { what: 'jira', operation: 'create' }, 'action')).status, 409);
  }
  assert.equal((await propose('RFT-9 is done', { what: 'jira', operation: 'transition', displayName: 'Fake' })).status, 400);
  assert.equal((await propose('RFT-9 is done', { what: 'close', operation: 'transition' })).status, 400);
  assert.equal(trace.length, 0);
  const pending = async (email = ME) => (await (await get('/api/actions?project=' + ALPHA, { method: 'GET', email })).json()).pending[0];
  assert.equal((await propose('RFT-9 is done.')).status, 202);
  const first = await pending();
  const approve = (item, body = { hash: item.hash }, email = ME) => get(`/api/actions/${item.id}/approve?project=${ALPHA}`, { body, email });
  assert.equal(first.args.status, 'Ready');
  assert.equal(first.args.destination_status, 'Done');
  assert.equal(first.args.transition, 'Complete');
  assert.equal(trace.length, 2);
  assert.equal(trace[0].headers.Authorization, 'Basic ' + Buffer.from('read@example.test:reader-synthetic').toString('base64'));
  assert.equal(trace[1].method, 'GET');
  assert.match(trace[1].path, /issue\/100\/transitions$/);
  assert.equal(trace[1].headers.Authorization, 'Basic ' + Buffer.from('write@example.test:writer-synthetic').toString('base64'));
  const other = await pending('second@example.test');
  assert.notEqual(first.hash, other.hash);
  assert.equal((await pending('member@example.test')).hash, null);
  assert.equal((await approve(first, { hash: first.hash }, 'member@example.test')).status, 403);
  assert.equal((await approve(first, { hash: other.hash })).status, 409);
  assert.equal((await approve(first, { hash: first.hash, approved_by: ME })).status, 400);
  for (const name of ['', 'name@example.test', 'First\nLast']) {
    names[ME] = name;
    assert.equal((await approve(first)).status, 409);
  }
  names[ME] = 'Olivia';
  write.transition_id = '4';
  assert.equal((await approve(first)).status, 409);
  write.transition_id = '2';
  assert.equal(trace.length, 2);
  assert.equal((await propose('RFT-9 is done')).status, 202);
  const next = await pending();
  assert.equal((await approve(next)).status, 200);
  const [post] = trace.filter(r => r.method === 'POST');
  assert.match(post.path, /issue\/100\/transitions$/);
  assert.match(post.body, /Approved in RFactory by Olivia/);
  assert.equal(post.headers.Authorization, 'Basic ' + Buffer.from('write@example.test:writer-synthetic').toString('base64'));
  assert.equal(notes.list(ME, ALPHA).sets[0].proposals.at(-1).issue_key, 'RFT-9');

  assert.equal((await propose('RFT-9 done')).status, 202);
  beforePost = () => notes.closeIntake();
  await approve(await pending());
  assert.equal(trace.filter(r => r.method === 'POST').length, 1);
  notes.startCall(1, { project: { id: ALPHA }, writable: true });
  assert.equal((await propose('RFT-9 done')).status, 202);
  beforePost = () => { gatesOpen = false; };
  await approve(await pending());
  assert.equal(trace.filter(r => r.method === 'POST').length, 1);
  gatesOpen = true;
  assert.equal((await propose('RFT-9 done')).status, 202);
  beforePost = () => { revoked = true; };
  await approve(await pending());
  assert.equal(trace.filter(r => r.method === 'POST').length, 1);
  revoked = false;
  assert.equal((await propose('RFT-9 done')).status, 202);
  const append = record.append;
  record.append = async row => { if (row.state === 'executing') throw new Error('disk'); return append(row); };
  assert.equal((await approve(await pending())).status, 500);
  assert.equal(trace.filter(r => r.method === 'POST').length, 1);
});

test('restart with all write switches off reconciles an interrupted Jira write once', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jira-restart-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const redactor = makeRedactor([]);
  const record = require('../actions-record.js').createRecord({ dir, redactor });
  await record.append({ id: 'pending', action: 'jira_create', state: 'executing' });
  for (let n = 0; n < 2; n++) {
    const made = await require('../server.js').composeWrites({ scope: { writes_enabled: false }, callsEnabled: false, dir, redactor });
    assert.equal(made.actions, null);
  }
  assert.deepEqual((await record.readDay(new Date().toISOString().slice(0, 10))).map(r => r.entry.state), ['executing', 'uncertain']);
});

test('workspace Jira note access follows the viewer for lists, events and decisions', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jira-workspace-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const outsider = 'second@example.test', members = [ME, outsider];
  const roles = rolesFor(members.join(','), members.join(','));
  const meetingId = require('node:crypto').randomUUID();
  const meetings = require('../meetings.js').createMeetings({ dir: path.join(dir, 'meetings') });
  meetings.start(meetingId, ALPHA);
  const writeFile = path.join(dir, 'writer');
  fs.writeFileSync(writeFile, 'cfk_' + 'A'.repeat(24), { mode: 0o600 });
  const cloud_id = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  const write = { project: 'RFT', issue_type_id: '1', transition_id: '2', destination_status_id: '3' };
  const scope = { ...scope52, writes_enabled: true, notes_enabled: true, source: { ...scope52.source, write_key_file: writeFile },
    meeting_workspaces: { members: { [ALPHA]: members } },
    projects: { allow: [{ id: ALPHA, jira_read: { cloud_id, projects: ['RFT'], email: 'read@example.test' }, jira_write: write }] } };
  const { actions, notes } = await require('../server.js').composeWrites({ scope, dir, roles, meetings, brain: { note() {} },
    redactor: makeRedactor([]), approverNames: { [ME]: 'Owner', [outsider]: 'Second' }, jiraGatesOpen: () => true,
    jiraWriteBindings: { [ALPHA]: { ...write, cloud_id, email: 'write@example.test', token: 'writer-synthetic' } },
    jiraTokens: { [ALPHA]: 'reader-synthetic' } });
  const events = [];
  actions.subscribe(e => events.push(e));
  const call = { running: true, project: { id: ALPHA }, generation: 1, current: () => events, subscribe: () => () => {} };
  const get = await startActions(t, { source: projectWorld().source, scope, roles, meetings, actions, notes, call });
  await actions.startCall(1, { binding: { projectId: ALPHA, writable: true, repositories: [] } });
  notes.startCall(1, { meetingId, project: { id: ALPHA }, writable: true });
  notes.note({ kind: 'action', text: 'Private workspace task' }, { generation: 1 });
  const [set] = notes.list(ME, ALPHA).sets;
  assert.equal((await notes.propose(set.id, set.notes[0].id, ME, { what: 'jira', operation: 'create' }, ALPHA)).status, 202);
  const list = async email => (await get('/api/actions?project=' + ALPHA, { method: 'GET', email })).json();
  const [old] = (await list(outsider)).pending;
  scope.meeting_workspaces.members[ALPHA] = [ME];
  assert.deepEqual((await list(outsider)).pending, []);
  const stream = async () => {
    const reader = (await get('/api/call/events?project=' + ALPHA + '&generation=1', { method: 'GET', email: outsider })).body.getReader();
    try {
      let body = '';
      while (!body.includes('replay-complete')) {
        const { value, done } = await reader.read();
        assert.equal(done, false);
        body += Buffer.from(value).toString();
      }
      return body;
    } finally { await reader.cancel(); }
  };
  assert.doesNotMatch(await stream(), /Private workspace task/);
  for (const verb of ['approve', 'reject']) assert.equal((await actions[verb](old.id, outsider, old.hash)).status, 409);
  const [item] = (await list(ME)).pending;
  assert.equal((await actions.reject(item.id, ME, item.hash)).status, 200);
  assert.deepEqual((await list(outsider)).history, []);
  assert.doesNotMatch(await stream(), /Private workspace task/);
});

const gitlabToken = 'synthetic-web-gitlab-token';
const gitlabScope = (token_file) => ({
  name: 'gitlab-team', source: { kind: 'gitlab', project: 'team/project', token_file },
  brain: { destination: 'rfactory-host' }, writes_enabled: false,
});

test('GitLab standup binds the project and redacts the full reply for complete, truncated and empty reads', async (t) => {
  const item = { kind: 'merge_request', id: 'team/project!1', title: SECRET, state: 'unknown',
    source_state: SECRET, evidence: [SECRET] };
  const clean = { ...item, title: '[redacted]', source_state: '[redacted]', evidence: ['[redacted]'] };
  const scope = gitlabScope();
  scope.source.project = 'team/' + SECRET;
  let raw;
  const source = { kind: 'gitlab', snapshot: async (...args) => { assert.deepEqual(args, []); return raw; } };
  const get = await start(t, { source, scope, redactor: makeRedactor([SECRET]) });
  const empty = ' No issues or merge requests were returned. If you expected items, check that the GitLab token has read_api access to the project.';
  const cut = ' The project has more items than were read.';
  for (const [items, truncated, suffix] of [[[item], false, ''], [[item], true, cut], [[], false, empty], [[], true, cut]]) {
    raw = { items, truncated, fetched_at: 'F', newest_update: items.length ? 'N' : null };
    const r = await get('/api/standup?project=elsewhere', { method: 'POST', body: '{"project":"elsewhere"}' });
    assert.equal(r.status, 200);
    const unknown = items.length ? [clean] : [];
    assert.deepEqual(await r.json(), {
      ...raw, items: unknown, unknown, counts: { done: 0, in_progress: 0, blocked: 0, left: 0, unknown: items.length },
      summary: `GitLab project team/[redacted]: 0 done, 0 in progress, 0 blocked, 0 left, ${items.length} unknown.` + suffix,
      destination: 'the server', summary_error: null,
    });
  }
});

test('GitLab standup maps failures to fixed 502 replies', async (t) => {
  let message;
  const source = { kind: 'gitlab', snapshot: async () => { throw new Error(message); } };
  const get = await start(t, { source, scope: gitlabScope() });
  for (const [failure, code] of [['gitlab-http-401', 'source-auth'], ['gitlab-http-403', 'source-auth'],
    ['source-timeout', 'source-timeout'], ['gitlab-http-429', 'source-error'], ['gitlab-paging', 'source-error']]) {
    message = failure;
    const r = await get('/api/standup', { method: 'POST' });
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), { error: code });
  }
});

for (const kind of ['gitlab', 'local-git']) test(kind + ' allowlist isolates Factory dependencies and checks membership first', async (t) => {
  const forbidden = new Proxy({}, { get: (_obj, key) => assert.fail('unexpected dependency read: ' + String(key)) });
  const source = { kind, snapshot: () => assert.fail('unexpected snapshot') };
  const server = createApp({ source, scope: { ...gitlabScope(), source: { kind } }, roles: rolesFor(ME), call: forbidden, actions: forbidden,
    shares: forbidden, investigations: forbidden, notes: forbidden, desktop: forbidden, meetings: forbidden });
  assert.equal(server.listenerCount('upgrade'), 0);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const [url, method = 'GET'] of [['/api/review'], ['/api/actions'], ['/api/actions/1/approve', 'POST'],
    ['/api/shares'], ['/api/investigations'], ['/api/notes'], ['/api/meetings'], ['/api/call', 'POST'], ['/api/call/events'],
    ['/api/projects'], ['/api/profiles'], ['/p/test'], ['/live.js'], ['/desktop.html'], ['/api/nope'],
    ['/api/standup'], ['/api/config', 'POST'], ['/', 'HEAD']]) {
    const r = await fetch(base + url, { method, headers: { 'X-Forwarded-Email': ME } });
    assert.equal(r.status, 404, method + ' ' + url);
    if (method !== 'HEAD') assert.deepEqual(await r.json(), { error: 'not-found' });
  }
  for (const url of ['/', '/app.js', '/api/config']) {
    assert.equal((await fetch(base + url, { headers: { 'X-Forwarded-Email': ME } })).status, 200);
  }
  assert.equal((await fetch(base + '/api/nope')).status, 401);
  assert.equal((await fetch(base + '/api/nope', { headers: { 'X-Forwarded-Email': 'other@example.com' } })).status, 403);
});

test('refuseGitlabEnv checks credential names regardless of case, order or value', () => {
  const { refuseGitlabEnv } = require('../server.js');
  for (const name of ['GITLAB_TOKEN', 'key_gitLab', 'RFACTORY_GITLAB_PASSWORD', 'secret_gitlab', 'Gl_ToKeN']) {
    assert.throws(() => refuseGitlabEnv({ [name]: '' }), { message: 'key-in-environment' });
  }
  assert.doesNotThrow(() => refuseGitlabEnv({ GITLAB_PROJECT: 'team/project', GL_TOKEN_FILE: '/path' }));
});

test('composeStandalone refuses Factory features and missing GitLab tokens before creating the source', async () => {
  const { composeStandalone } = require('../server.js');
  const scope = gitlabScope();
  const source = { kind: 'gitlab' };
  const options = { scope, token: gitlabToken, env: {}, createSource: () => assert.fail('unexpected source') };
  for (const field of ['shares_enabled', 'lookups_enabled', 'investigations_enabled', 'notes_enabled',
    'projects', 'agents', 'meeting_workspaces']) {
    await assert.rejects(composeStandalone({ ...options, scope: { ...scope, [field]: true } }), { message: 'unsupported-scope' });
  }
  for (const name of ['RFACTORY_CALLS', 'RFACTORY_DESKTOP']) {
    await assert.rejects(composeStandalone({ ...options, env: { [name]: '1' } }), { message: 'unsupported-scope' });
  }
  await assert.rejects(composeStandalone({ ...options, token: '' }), { message: 'gitlab-token-missing' });
  assert.equal(await composeStandalone({ ...options, scope: { ...scope, writes_enabled: true }, createSource: () => source }), source); // #208
  assert.equal(await composeStandalone({ ...options, createSource: args => {
    assert.deepEqual(args, { scope, token: gitlabToken });
    return source;
  } }), source);
});

for (const kind of ['gitlab', 'linear']) test('main starts ' + kind + ' on loopback with only scope and roles, deferring reads until member standup', async (t) => {
  const { main } = require('../server.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-' + kind + '-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const tokenFile = path.join(dir, 'token');
  const scopeFile = path.join(dir, 'scope.json');
  fs.writeFileSync(tokenFile, gitlabToken, { mode: 0o600 });
  fs.writeFileSync(scopeFile, JSON.stringify(kind === 'gitlab' ? gitlabScope(tokenFile) : linearScope(tokenFile)));
  const probe = http.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const credentialEnv = kind === 'gitlab' ? 'GL_TOKEN' : 'LINEAR_KEY';
  const saved = process.env;
  const realFetch = globalThis.fetch;
  const urls = [];
  try {
    process.env = { RFACTORY_SCOPE_FILE: scopeFile, RFACTORY_ALLOWED_EMAILS: ME, PORT: String(port), [credentialEnv]: gitlabToken };
    await assert.rejects(main(), { message: 'key-in-environment' });
    delete process.env[credentialEnv];
    globalThis.fetch = async (url, init) => {
      urls.push([String(url), init.headers['PRIVATE-TOKEN'] ?? init.headers.Authorization]);
      return new Response(null, { status: 403 });
    };
    const server = await main();
    t.after(() => server.close());
    if (!server.listening) await once(server, 'listening');
    assert.equal(server.address().address, '127.0.0.1');
    const base = 'http://127.0.0.1:' + port;
    const headers = { 'X-Forwarded-Email': ME };
    assert.deepEqual(await (await realFetch(base + '/api/config', { headers })).json(), { commit: '', projects: false, source: kind });
    assert.equal((await realFetch(base + '/api/standup', { method: 'POST', headers: { 'X-Forwarded-Email': 'x@example.com' } })).status, 403);
    assert.deepEqual(urls, []);
    const r = await realFetch(base + '/api/standup', { method: 'POST', headers });
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), { error: 'source-auth' });
    assert.deepEqual(urls, [[kind === 'gitlab' ? 'https://gitlab.com/api/v4/projects/team%2Fproject' : 'https://api.linear.app/graphql', gitlabToken]]);
  } finally { process.env = saved; globalThis.fetch = realFetch; }
});

test('GitLab standup redacts wrapped PATs and preserves ordinary multiline titles', async (t) => {
  const plain = 'First line\r\n  second line';
  const items = [plain, 'Review glpat-synthetic.\r\n  abcde_12345 end'].map(title => ({ state: 'unknown', title }));
  const source = { kind: 'gitlab', snapshot: async () => ({ items }) };
  const get = await start(t, { source, scope: gitlabScope(), redactor: makeRedactor([]) });
  const res = await get('/api/standup', { method: 'POST' });
  assert.equal(res.status, 200);
  const reply = await res.json();
  for (const list of [reply.items, reply.unknown]) {
    assert.deepEqual(list.map(item => item.title), [plain, 'Review [redacted] end']);
  }
});

test('composed actions refuse stale build approvals over HTTP', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-build-grant-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const writeKey = path.join(dir, 'write-key');
  fs.writeFileSync(writeKey, 'cfk_' + 'A'.repeat(16), { mode: 0o600 });
  let calls = 0;
  const upstream = http.createServer((_req, res) => { calls++; res.writeHead(503).end(); });
  upstream.listen(0, '127.0.0.1');
  await once(upstream, 'listening');
  t.after(() => upstream.close());
  const scope = { writes_enabled: true, elevated_builds_enabled: true, source: { repository_id: 1,
    write_key_file: writeKey, mcp_url: 'http://127.0.0.1:' + upstream.address().port } };
  const redactor = makeRedactor([]), roles = rolesFor(ME, ME);
  const record = require('../actions-record.js').createRecord({ dir, redactor });
  let time = 0;
  const grants = require('../grants.js').createGrantManager({ roles, record, clock: { now: () => time },
    schedule: { match: () => ({ id: 'slot', ends_at: time + 1000 }) } });
  const ctx = { sessionId: 'call', projectId: null, linkHash: 'hash', isLive: () => true, inCall: true };
  const compose = (grants) => require('../server.js').composeWrites({ scope, redactor, roles, dir, record, grants,
    source: { getCard: async () => ({ card: {}, inRepository: true }) } });
  const submit = (actions, action) => actions.submit({ action, args: { card_key: 'AF-1' } }, 'Caller',
    { generation: 1, snapshotKeys: ['AF-1'] });
  const disabled = await compose(null);
  await disabled.actions.startCall(1, { grantCtx: ctx });
  assert.equal((await submit(disabled.actions, 'code_card')).status, 403);
  const made = await compose(grants);
  assert.equal(made.record, record);
  const { actions } = made;
  const get = await start(t, { roles, source, actions });
  for (const mode of ['revoked', 'expired', 'ended']) {
    await actions.startCall(1, { grantCtx: ctx });
    const { code } = await grants.requestCode(ME, { ...ctx, scope: 'branch-write' });
    const { grant } = await grants.verifyCode(ME, { ...ctx, code });
    const items = [];
    for (const action of ['code_card', 'run_card']) {
      const result = await submit(actions, action);
      assert.equal(result.status, 202);
      items.push(result.action);
    }
    if (mode === 'revoked') await grants.revoke(ME, { grantId: grant.grant_id });
    if (mode === 'expired') time = grant.expires_at;
    if (mode === 'ended') { grants.endCall(ctx.sessionId, 'finished'); await actions.endCall(); }
    for (const item of items) {
      const res = await get('/api/actions/' + item.id + '/approve', { method: 'POST',
        headers: { origin: get.base, 'x-rfactory-action': '1' }, body: JSON.stringify({ hash: item.hash }) });
      assert.equal(res.status, 403);
      assert.match((await res.json()).text, /Needs elevation/);
    }
    assert.equal(calls, 0);
  }
});

const linearReplay = require('../../core/test/fixtures/linear-graphql.json');
const linearScope = token_file => ({ name: 'test', writes_enabled: false, brain: { destination: 'rfactory-host' },
  source: { kind: 'linear', team_id: linearReplay.team[0].request.variables.id, token_file } });

test('Linear member standup discards partial data and raw errors without logging credentials', async t => {
  const { createLinearSource } = require('@rfactory/core/src/sources/linear.js');
  const scope = linearScope(), token = 'synthetic-member-linear-key';
  const first = structuredClone(linearReplay.team[0].response);
  first.data.team.issues.nodes[0].title = 'private-first-page-marker';
  let calls = 0;
  const source = createLinearSource({ scope, token, fetch: async (_, init) => {
    assert.deepEqual(JSON.parse(init.body), linearReplay.team[calls].request);
    return Response.json(++calls === 1 ? first : linearReplay.partial);
  } });
  const get = await start(t, { source, scope, redactor: makeRedactor([token]) });
  const logs = [];
  for (const stream of [process.stdout, process.stderr]) t.mock.method(stream, 'write', chunk => { logs.push(String(chunk)); return true; });
  const r = await get('/api/standup?team_id=foreign', { method: 'POST', body: '{"project_id":"foreign"}' });
  const body = await r.text();
  assert.equal(calls, 2);
  assert.equal(r.status, 502);
  assert.deepEqual(JSON.parse(body), { error: 'source-error' });
  for (const marker of [token, 'private-first-page-marker', 'synthetic-message-marker', 'synthetic-extension-marker']) {
    assert.ok(!body.includes(marker) && !logs.join('').includes(marker));
  }
});

test('Linear routes require membership and enforce the standalone allowlist', async t => {
  const source = { kind: 'linear', snapshot: assert.fail };
  const get = await start(t, { scope: linearScope(), source });
  assert.deepEqual(await (await get('/api/config')).json(), { commit: '', projects: false, source: 'linear' });
  for (const p of ['/api/projects', '/api/call', '/api/review', '/live.js', '/desktop.html', '/api/actions']) {
    assert.equal((await get(p)).status, 404);
  }
  assert.equal((await get('/api/config', {}, null)).status, 401);
  assert.equal((await get('/api/standup', { method: 'POST' }, 'foreign@example.test')).status, 403);
});

test('Linear composition refuses credential environment names, features and missing keys', async () => {
  const { composeStandalone } = require('../server.js');
  const options = { scope: linearScope(), token: 'dummy-token', env: {}, createSource: assert.fail };
  for (const field of ['writes_enabled', 'lookups_enabled', 'shares_enabled', 'notes_enabled', 'investigations_enabled',
    'elevated_builds_enabled', 'test_watch_enabled', 'projects', 'agents', 'meeting_workspaces']) {
    await assert.rejects(composeStandalone({ ...options, scope: { ...options.scope, [field]: true } }), { message: 'unsupported-scope' });
  }
  for (const name of ['RFACTORY_CALLS', 'RFACTORY_DESKTOP']) {
    await assert.rejects(composeStandalone({ ...options, env: { [name]: '1' } }), { message: 'unsupported-scope' });
  }
  for (const name of ['LiNeAr_ToKeN', 'KEY_LINEAR', 'passwordLinear', 'secret_linear']) {
    await assert.rejects(composeStandalone({ ...options, env: { [name]: '' } }), { message: 'key-in-environment' });
  }
  await assert.rejects(composeStandalone({ ...options, token: '' }), { message: 'linear-token-missing' });
});

test('Linear standup reports scope, empty and truncated counts and fixed failures', async t => {
  const scope = linearScope();
  scope.source = { kind: 'linear', project_id: scope.source.team_id };
  let raw;
  const source = { kind: 'linear', snapshot: async (...args) => {
    assert.deepEqual(args, []);
    if (typeof raw === 'string') throw new Error(raw);
    return raw;
  } };
  const get = await start(t, { source, scope, redactor: makeRedactor([SECRET]) });
  const run = () => get('/api/standup?project=foreign', { method: 'POST' });
  for (const truncated of [false, true]) {
    raw = { items: truncated ? [{ state: 'done', title: SECRET }] : [], truncated };
    const reply = await (await run()).json();
    assert.ok(reply.summary.startsWith('Linear project ' + scope.source.project_id));
    assert.equal(reply.counts.done, raw.items.length);
    assert.match(reply.summary, truncated ? /more issues/ : /No issues/);
    if (truncated) assert.equal(reply.items[0].title, '[redacted]');
  }
  for (const [error, code] of [['linear-http-401', 'source-auth'], ['linear-http-403', 'source-auth'],
    ['source-timeout', 'source-timeout'], ['linear-http-500', 'source-error']]) {
    raw = error;
    const r = await run();
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), { error: code });
  }
});

test('startup refuses Confluence credential environment even with publication disabled', () => {
  const { refuseKeyEnv } = require('../server.js');
  for (const name of ['CONFLUENCE_API_TOKEN','CONFLUENCE_BASIC_AUTH','CONFLUENCE_AUTHORIZATION','ATLASSIAN_BASIC_AUTH'])
    assert.throws(() => refuseKeyEnv({[name]: '', RFACTORY_CONFLUENCE_NOTES:'off'}), /key-in-environment/);
  assert.doesNotThrow(() => refuseKeyEnv({RFACTORY_CONFLUENCE_NOTES:'on'}));
});

test('Confluence routes bind all verbs to owner and reject extra fields before provider access', async t => {
  const f = require('../../core/test/fixtures/confluence-notes-rest.json');
  const roles = rolesFor(ME+',other@example.com',ME+',other@example.com');
  const scope = structuredClone(scope52);
  scope.notes_enabled = true;
  scope.meeting_workspaces = {members:{[BETA]:[ME,'other@example.com']}};
  scope.projects.allow.find(p => p.id === BETA).confluence_notes = {...f.binding,approver_email:ME};
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'cf-notes-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  const {composeWrites} = require('../server.js');
  for (const key of ['RFACTORY_NOTES','RFACTORY_CONFLUENCE_NOTES']) {
    const previous = process.env[key];
    process.env[key] = 'on';
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
  const token = 'synthetic-notes-secret', pair = ME+':'+token, encoded = Buffer.from(pair).toString('base64');
  const planted = [token,pair,encoded].join(' ');
  const logs = [];
  t.mock.method(console,'error',(...args) => logs.push(args.join(' ')));
  const world = projectWorld();
  const calls = [];
  let failGet = true;
  const options = {scope,brain:{note(){}},source:world.source,roles,dir,redactor:makeRedactor([pair,encoded,token]),
    confluenceToken:token, fetch:async (url,opts) => {
      calls.push(opts.method);
      if (failGet || opts.method === 'POST') return new Response(planted,{status:403});
      return Response.json(url.endsWith('/10') ? f.parent : url.endsWith('/operations') ? f.allow : f.empty);
    }};
  assert.equal((await composeWrites(options)).notes.confluence,null);
  const {notes} = await composeWrites({...options,confluencePermission:f.allow.operations[0]});
  notes.startCall(1,{project:{id:BETA,name:'Beta'}});
  notes.note({kind:'decision',text:'Private text'},{snapshotKeys:new Set(),speaker:'Someone',generation:1});
  notes.endCall();
  const [set] = notes.list(ME,BETA).sets;
  await notes.approve(set.id,ME,set.hash,BETA);
  const get = await startActions(t,{source:world.source,scope,roles,notes});
  const url = verb => '/api/notes/'+set.id+'/confluence/'+verb+'?project='+BETA;
  const preview = async () => (await get(url('preview'),{body:{}})).json();
  const {operation_id,hash} = await preview();
  assert.match(hash,/^[a-f0-9]{64}$/);
  for (const verb of ['preview','confirm','status']) {
    const endpoint = url(verb) + (verb === 'status' ? '&operation_id='+operation_id : '');
    const opts = {method:verb === 'status' ? 'GET':'POST',body:verb === 'confirm' ? {operation_id,hash} : {}};
    for (const res of [await get(endpoint,{...opts,email:'other@example.com'}),
      await get(endpoint+'&markdown=bad',opts), ...(verb === 'status' ? [] : [await get(endpoint,{...opts,body:{...opts.body,site:'bad'}})])]) {
      assert.ok([400,403].includes(res.status));
      assert.deepEqual(Object.keys(await res.json()),['error']);
    }
  }
  scope.meeting_workspaces.members[BETA] = ['other@example.com'];
  assert.equal((await get(url('confirm'),{body:{operation_id,hash}})).status,403);
  scope.meeting_workspaces.members[BETA].push(ME);
  assert.equal((await get(url('preview'),{body:{'':''}})).status,400);
  assert.equal(calls.length,0);
  let uncertainId;
  for (const body of [{operation_id,hash},null]) {
    if (!body) failGet = false;
    const p = body ?? await preview();
    if (!body) uncertainId = p.operation_id;
    const response = await get(url('confirm'),{body:{operation_id:p.operation_id,hash:p.hash}});
    const raw = await response.text();
    assert.equal(JSON.parse(raw).text,'Confluence publication could not be confirmed.');
    const journal = fs.readdirSync(dir).filter(f => f.endsWith('.jsonl')).map(f => fs.readFileSync(path.join(dir,f),'utf8')).join('');
    for (const secret of [token,pair,encoded]) assert.ok(!(raw+journal+logs.join('')).includes(secret));
  }
  const reopened = (await composeWrites({...options,confluencePermission:f.allow.operations[0]})).notes;
  const read = await startActions(t,{source:world.source,scope,roles,notes:reopened});
  const list = email => read('/api/notes?project='+BETA,{method:'GET',email}).then(r=>r.json());
  const before = calls.length;
  const restored = await list(ME);
  assert.deepEqual(restored.sets,[]);
  const [entry] = restored.confluence_recovery;
  assert.deepEqual(entry,{set_id:set.id,project_id:BETA,operation_id:uncertainId,site:f.binding.site,
    title:'Standup '+set.started_at.slice(0,10)+' '+set.id});
  assert.equal(calls.length,before);
  const status = await read(url('status')+'&operation_id='+entry.operation_id,{method:'GET'});
  assert.equal((await status.json()).outcome,'uncertain');
  assert.deepEqual(calls.slice(before),['GET','GET']);
  const afterStatus = calls.length;
  assert.deepEqual((await list('other@example.com')).confluence_recovery ?? [],[]);
  scope.projects.allow.find(p => p.id === BETA).confluence_notes.parent_page_id = '999';
  const changed = (await composeWrites({...options,confluencePermission:f.allow.operations[0]})).notes;
  const changedGet = await startActions(t,{source:world.source,scope,roles,notes:changed});
  const hidden = await (await changedGet('/api/notes?project='+BETA,{method:'GET'})).json();
  assert.deepEqual(hidden.confluence_recovery ?? [],[]);
  assert.equal(calls.length,afterStatus);
  assert.equal(calls.filter(x=>x==='POST').length,1);
});

for (const [method,framing] of [['GET',{'content-length':'2'}],['GET',{'transfer-encoding':'chunked'}],['POST',{}]]) {
  test('Confluence rejects and drains '+method+' '+JSON.stringify(framing)+' before status lookup', async () => {
    const scope = {...scope52,meeting_workspaces:{members:{[BETA]:[ME]}}};
    let lookups = 0, drained = false, code;
    const notes = {confluence:{access:() => true,status:async () => {lookups++; return {status:200};}}};
    const app = createApp({roles:rolesFor(ME,ME),source:projectWorld().source,scope,notes});
    const operation = '00000000-0000-4000-8000-000000000001';
    const req = {method,url:'/api/notes/s/confluence/status?project='+BETA+'&operation_id='+operation,
      headers:{'x-forwarded-email':ME,...framing},resume() {drained=true;}};
    await app.listeners('request')[0](req,{writeHead(status) {code=status;},end() {}});
    assert.deepEqual([code,drained,lookups],[400,true,0]);
  });
}

test('only a retained page approval stages its exact redacted title for a separate scoped action decision', async t => {
  const marker = 'synthetic-private-marker';
  const reader = 'reader@example.com';
  const redactor = makeRedactor([marker]), roles = rolesFor(ME + ',' + reader, ME);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agreed-journal-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const writes = [];
  let models = 0, save = true, member = true;
  const scope = { ...scope52, agreed_items_enabled: true, writes_enabled: true, notes_enabled: true };
  const record = require('../actions-record.js').createRecord({ dir, redactor });
  const repositories = [{ id: 2, path: 'owner/board' }];
  const actions = require('../actions.js').createActionManager({ enabled: true, scope, roles, record, redactor,
    rebind: async projectId => ({ projectId, writable: true, repositories }), mayViewJira: () => member,
    brain: { propose() { models++; } }, writer: { apply: async (action, args, before, check, binding) => {
      assert.ok(await binding()); assert.ok(check().ok); writes.push(args); return { outcome: 'done' };
    } } });
  await actions.recover();
  const notes = require('../notes.js').createNotesManager({ actions, roles, record, redactor,
    mayUseMeeting: () => member, meetings: { get: () => ({ projectId: ALPHA }), approve: async () => save, remove: async () => true } });
  notes.startCall(1, { project: { id: ALPHA, repositories }, writable: true, meetingId: 'meeting' });
  for (const text of ['Check logs', 'Check ' + marker]) notes.note({ kind: 'action', text }, { generation: 1 });
  notes.endCall();
  const get = await startActions(t, { scope, roles, source: projectWorld().source, actions, notes });
  const resolved = async slug => (await get('/api/projects/resolve?slug=' + slug, { method: 'GET' })).json();
  assert.equal((await resolved('alpha')).agreed_items_enabled, true);
  assert.equal((await resolved('beta')).agreed_items_enabled, undefined);
  const list = () => notes.list(ME, ALPHA).sets[0];
  const set = list(), [first, second] = set.notes;
  const post = (tail, body, project = ALPHA, email = ME) => get('/api/notes/' + set.id + '/' + tail + '?project=' + project, { body, email });
  const stage = (note = first, project) => post(note.id + '/propose', { what: 'agreed_card' }, project);
  const page = hash => post('approve', { hash });
  assert.equal((await post(first.id + '/edit', { kind: 'action', text: 'Check  logs' })).status, 200);
  assert.equal(list().markdown, set.markdown);
  assert.equal((await page(set.hash)).status, 409);
  assert.notEqual((await stage()).status, 202);
  save = false;
  const hash = list().hash;
  assert.equal((await page(hash)).status, 409);
  assert.notEqual((await stage()).status, 202);
  assert.deepEqual(actions.list(false, ME).pending, []);
  save = true;
  assert.equal((await page(hash)).status, 200);
  const download = () => get('/api/notes/' + set.id + '/download?project=' + ALPHA, { method: 'GET' }).then(r => r.text());
  const bytes = await download();
  assert.equal((await post(first.id + '/propose', { what: 'agreed_card' }, ALPHA, reader)).status, 403);
  assert.equal((await post(first.id + '/propose', { what: 'agreed_card', title: 'Override' })).status, 400);
  assert.deepEqual(actions.list(false, ME).pending, []);
  assert.notEqual((await stage(first, BETA)).status, 202);
  assert.deepEqual((await Promise.all([stage(), stage()])).map(r => r.status).sort(), [202, 409]);
  assert.equal((await stage(second)).status, 202);
  assert.deepEqual(writes, []);
  const { pending } = await (await get('/api/actions?project=' + ALPHA, { method: 'GET' })).json();
  for (const [index, a] of pending.entries()) {
    assert.deepEqual([a.origin, a.project_id, a.repository_id, a.repository_path, a.args.status, a.set_id, a.note_id, a.source_hash],
      ['approved_note', ALPHA, 2, 'owner/board', 'backlog', set.id, set.notes[index].id, hash]);
  }
  assert.deepEqual(pending.map(a => a.args.title), ['Check  logs', 'Check [redacted]']);
  for (const a of pending) {
    const approve = (project, email = ME, body = { hash: a.hash }) =>
      get('/api/actions/' + a.id + '/approve?project=' + project, { body, email });
    const before = writes.length;
    assert.equal((await approve(ALPHA, reader)).status, 403);
    assert.equal((await approve(ALPHA, ME, { hash: a.hash, title: 'Override' })).status, 400);
    assert.equal(writes.length, before);
    member = false;
    assert.deepEqual(actions.list(false, ME).pending, []);
    assert.equal((await approve(BETA)).status, 409);
    assert.equal((await approve(ALPHA)).status, 409);
    member = true;
    assert.equal((await approve(ALPHA)).status, 200);
  }
  assert.deepEqual(writes.map(args => args.title), ['Check  logs', 'Check [redacted]']);
  const journal = fs.readdirSync(dir).map(file => fs.readFileSync(path.join(dir, file), 'utf8')).join('');
  assert.ok(journal.includes('Check [redacted]'));
  assert.ok(!JSON.stringify([pending, journal, writes]).includes(marker));
  assert.equal(models, 0);
  assert.equal(await download(), bytes);
  assert.equal((await stage()).status, 409);
});

test('generation checked replay refuses same-project replacement', async t => {
  const a = await projectApp(t);
  await a.begin();
  const status = () => a.reply('/api/call/status?project=' + ALPHA).then(r => r[1]);
  const first = await status();
  await a.stop();
  await a.begin();
  const second = await status();
  assert.ok(second.generation > first.generation);
  a.w.children.at(-1).stdout.emit('data', JSON.stringify({ type: 'state', state: 'lobby' }) + '\n');
  const open = generation => a.get('/api/call/events?project=' + ALPHA + '&generation=' + generation);
  const old = (await open(first.generation)).text();
  const live = (await open(second.generation)).text();
  await a.stop();
  const frames = text => text.split('\n').filter(l => l.startsWith('data: ')).map(l => JSON.parse(l.slice(6)));
  assert.deepEqual(frames(await old), [{ type: 'stale-generation' }]);
  const replay = frames(await live);
  const boundary = replay.findIndex(e => e.type === 'replay-complete');
  assert.ok(boundary > 0 && replay.slice(0, boundary).some(e => e.state === 'lobby'));
  assert.deepEqual(replay.slice(boundary), [
    { type: 'replay-complete' }, { type: 'log', message: 'stopping: requested' }, { type: 'state', state: 'stopped' }, { type: 'ended' },
  ]);
});

test('project status and streams validate exact scope and reservation before binding', async t => {
  const a = await projectApp(t);
  const scoped = '?project=' + ALPHA;
  const status = '/api/call/status';
  const events = '/api/call/events';
  for (const route of [status, events]) for (const query of ['?project=', '?project=alpha', scoped + '&project=' + ALPHA]) {
    assert.deepEqual(await a.reply(route + query), [403, { error: 'project-not-allowed' }]);
  }
  for (const query of ['?generation=1', ...['', '01', '0', '-1', '1.0', '9007199254740992', '1&generation=1'].map(g => scoped + '&generation=' + g)]) {
    assert.deepEqual(await a.reply(events + query), [400, { error: 'bad-request' }]);
  }
  for (const fail of [true, false]) {
    let release;
    a.w.calls.length = 0;
    a.w.gate = new Promise(r => { release = r; });
    const pending = a.begin();
    await until(() => a.w.calls.length);
    assert.deepEqual(await a.reply(status + scoped), [200, { running: false, starting: true, busy: false }]);
    const frame = await (await a.get(events + scoped + '&generation=1')).text();
    assert.deepEqual(frame.match(/^data: .*$/gm).map(l => JSON.parse(l.slice(6))), [{ type: 'starting' }]);
    a.w.fail = fail ? 'listProjects' : null;
    release();
    assert.equal((await pending)[0], fail ? 502 : 202);
    assert.deepEqual(await a.reply(status + scoped), [200, { running: !fail, starting: false, busy: false, ...(!fail && { generation: 1 }) }]);
    assert.deepEqual(await a.reply(status + '?project=' + BETA), [200, { running: false, starting: false, busy: !fail }]);
    if (!fail) await a.stop();
  }
});

test('local Git listener binds the operator clone and redacts responses and both log streams', async t => {
  const cp = require('node:child_process');
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'web-local-git-')));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = path.join(dir, 'repo');
  const other = path.join(dir, 'other');
  const secret = 'glpat-' + 'a'.repeat(24);
  const env = { PATH: process.env.PATH, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
  const git = (cwd, ...args) => cp.execFileSync('git', args, { cwd, env, stdio: 'pipe' });
  for (const cwd of [repo, other]) {
    fs.mkdirSync(cwd);
    git(cwd, 'init', '-q', '-b', 'main');
    git(cwd, '-c', 'user.name=fixture', '-c', 'user.email=f@example.test', 'commit', '--allow-empty', '-qm', 'subject-' + secret + ' in ' + cwd);
    git(cwd, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    git(cwd, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
    git(cwd, 'branch', cwd === repo ? 'branch-' + secret + cwd : 'wrong-repository');
  }
  const scope = { name: 'local', source: { kind: 'local-git', repo_path: repo }, writes_enabled: false,
    brain: { destination: 'rfactory-host' } };
  const scopeFile = path.join(dir, 'scope.json');
  fs.writeFileSync(scopeFile, JSON.stringify(scope));
  const probe = http.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = cp.spawn(process.execPath, ['-e', `require(process.argv[1]).main().then(s => {
    const ready = () => process.send(s.address().address);
    if (s.listening) ready(); else s.once('listening', ready);
  }).catch(e => { console.error(e.message); process.exitCode = 1; })`, require.resolve('../server.js')], {
    cwd: dir, stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    env: { ...env, RFACTORY_SCOPE_FILE: scopeFile, RFACTORY_ALLOWED_EMAILS: ME, PORT: String(port) },
  });
  const logs = { stdout: '', stderr: '' };
  for (const stream of Object.keys(logs)) child[stream].on('data', data => { logs[stream] += data; });
  const closed = once(child, 'close');
  t.after(async () => { child.kill(); await closed; });
  const address = await Promise.race([once(child, 'message').then(([addr]) => addr), closed.then(() => logs.stderr.trim())]);
  assert.equal(address, '127.0.0.1');
  const base = 'http://' + address + ':' + port;
  const headers = { 'X-Forwarded-Email': ME };
  assert.deepEqual(await (await fetch(base + '/api/config', { headers })).json(), { source: 'local-git', projects: false, commit: '' });
  const read = () => fetch(base + '/api/standup?repo_path=' + encodeURIComponent(other), {
    method: 'POST', headers, body: JSON.stringify({ repo_path: other }),
  });
  const response = await read();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.items.length, 1);
  const [item] = body.items;
  for (const value of [item.title, item.id, item.evidence.join(' ')]) assert.match(value, /\[redacted\]/);
  assert.equal(body.counts.done, 1);
  assert.match(body.summary, /No tracker data\. Branch activity is inferred\./);
  fs.appendFileSync(repo + '/.git/config', '[unterminated');
  const diagnostic = 'fatal: bad config line';
  assert.throws(() => git(repo, 'config', '--list'), error => error.stderr.includes(diagnostic));
  const failed = await read();
  assert.equal(failed.status, 502);
  assert.deepEqual(await failed.json(), { error: 'source-error' });
  child.kill();
  await closed;
  for (const text of [JSON.stringify(body), ...Object.values(logs)]) {
    for (const privateText of [repo, secret, diagnostic, 'wrong-repository']) assert.ok(!text.includes(privateText));
  }
});

test('local Git composition passes only scope and refuses Factory switches', async () => {
  const { composeStandalone } = require('../server.js');
  const scope = { source: { kind: 'local-git', repo_path: '/example' }, writes_enabled: false };
  const options = { scope, env: {}, createSource(args) { assert.deepEqual(args, { scope }); return 'local'; } };
  assert.equal(await composeStandalone(options), 'local');
  for (const field of ['writes_enabled', 'lookups_enabled', 'shares_enabled', 'investigations_enabled', 'notes_enabled',
    'elevated_builds_enabled', 'test_watch_enabled', 'projects', 'agents', 'meeting_workspaces']) {
    await assert.rejects(composeStandalone({ ...options, scope: { ...scope, [field]: true } }), { message: 'unsupported-scope' });
  }
});

test('local Git standup reports empty and capped results and fixed deadline errors', async t => {
  let result = { items: [], truncated: false };
  const source = { kind: 'local-git', async snapshot() {
    if (result instanceof Error) throw result;
    return result;
  } };
  const get = await start(t, { source, redactor: makeRedactor([]) });
  const read = () => get('/api/standup', { method: 'POST' });
  assert.match((await (await read()).json()).summary, /Only the default branch/);
  result.truncated = true;
  assert.match((await (await read()).json()).summary, /More branches/);
  result = new Error('source-timeout');
  const response = await read();
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: 'source-timeout' });
});

function highlightFixture(kind = 'github') {
  const raw = { items: [{ id: 'A', state: 'in_progress' }], fetched_at: '2026-12-23T10:00:00Z',
    newest_update: '2026-12-23T09:00:00Z', truncated: false };
  return { scope: { source: { kind, project: 'demo', team_id: 'demo' }, brain: { kind: 'ollama', model: 'local', destination: 'rfactory-host' } },
    source: { kind, snapshot: async () => raw }, redactor: makeRedactor([]), roles: rolesFor(ME) };
}

const postStandup = (request) => request('/api/standup', { method: 'POST' });

test('highlights off: five sources unchanged, brain never called', async t => {
  const expected = {
    'github': '{"items":[{"id":"A","state":"in_progress"}],"counts":{"done":0,"in_progress":1,"blocked":0,"left":0,"unknown":0},"unknown":[],"fetched_at":"2026-12-23T10:00:00Z","newest_update":"2026-12-23T09:00:00Z","truncated":false,"summary":"Repository: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown.","summary_error":null,"destination":"the server"}',
    'gitlab': '{"items":[{"id":"A","state":"in_progress"}],"counts":{"done":0,"in_progress":1,"blocked":0,"left":0,"unknown":0},"unknown":[],"fetched_at":"2026-12-23T10:00:00Z","newest_update":"2026-12-23T09:00:00Z","truncated":false,"summary":"GitLab project demo: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown.","summary_error":null,"destination":"the server"}',
    'jira': '{"items":[{"id":"A","state":"in_progress"}],"counts":{"done":0,"in_progress":1,"blocked":0,"left":0,"unknown":0},"unknown":[],"fetched_at":"2026-12-23T10:00:00Z","newest_update":"2026-12-23T09:00:00Z","truncated":false,"summary":"Jira project demo: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown.","summary_error":null,"destination":"the server"}',
    'linear': '{"items":[{"id":"A","state":"in_progress"}],"counts":{"done":0,"in_progress":1,"blocked":0,"left":0,"unknown":0},"unknown":[],"fetched_at":"2026-12-23T10:00:00Z","newest_update":"2026-12-23T09:00:00Z","truncated":false,"summary":"Linear team demo: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown.","summary_error":null,"destination":"the server"}',
    'local-git': '{"items":[{"id":"A","state":"in_progress"}],"counts":{"done":0,"in_progress":1,"blocked":0,"left":0,"unknown":0},"unknown":[],"fetched_at":"2026-12-23T10:00:00Z","newest_update":"2026-12-23T09:00:00Z","truncated":false,"summary":"Branches: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown. No tracker data. Branch activity is inferred.","summary_error":null,"destination":"the server"}',
  };
  let calls = 0;
  for (const [kind, text] of Object.entries(expected)) {
    const request = await listen(t, await standaloneApp({ ...highlightFixture(kind), env: { RFACTORY_SUMMARY_BRAIN: 'off' },
      highlightSnapshot: () => { calls++; return ['A']; } }));
    assert.equal(await (await postStandup(request)).text(), text, kind);
  }
  assert.equal(calls, 0);
});

test('highlights on: tally, server-written states, destination label', async t => {
  const opts = highlightFixture();
  opts.scope.summary_brain_enabled = true;
  const env = { RFACTORY_SUMMARY_BRAIN: 'on' };
  const raw = await opts.source.snapshot();
  let calls = 0;
  const request = await listen(t, await standaloneApp({ ...opts, env, highlightSnapshot: (brain, snapshot, redactor, options) => {
    calls++;
    assert.equal(brain, opts.scope.brain);
    assert.equal(redactor, opts.redactor);
    assert.equal(snapshot, raw);
    assert.equal(options.env, env);
    return ['A'];
  } }));
  const body = await (await postStandup(request)).json();
  assert.equal(body.summary, 'Repository: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown. Highlights: A (in progress)');
  assert.equal(body.summary_error, null);
  assert.equal(body.destination, 'ollama local (rfactory-host)');

  raw.items = [];
  const empty = await (await postStandup(request)).json();
  assert.equal(empty.summary, 'Repository: 0 done, 0 in progress, 0 blocked, 0 left, 0 unknown.');
  assert.equal(empty.summary_error, null);
  assert.equal(empty.destination, 'the server');
  assert.equal(calls, 1);
});

test('highlights: a remote brain gets the key and is named', async t => {
  const opts = highlightFixture();
  Object.assign(opts.scope, { summary_brain_enabled: true, brain: { kind: 'openai-compat', model: 'hosted', destination: 'other-machine' } });
  let got;
  const request = await listen(t, await standaloneApp({ ...opts, env: {}, apiKey: 'remote-key-0123456789',
    highlightSnapshot: (brain, snapshot, redactor, options) => { got = options.apiKey; return ['A']; } }));
  const text = await (await postStandup(request)).text();
  assert.equal(got, 'remote-key-0123456789');
  assert.equal(JSON.parse(text).destination, 'openai-compat hosted (other-machine)');
  assert.doesNotMatch(text, /remote-key-0123456789/);
});

test('highlights: main() hands the key file of a remote brain to the page', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-remote-brain-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = path.join(dir, 'repo');
  const git = (...args) => assert.equal(spawnSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...args]).status, 0, args.join(' '));
  assert.equal(spawnSync('git', ['-c', 'init.defaultBranch=main', 'init', '-q', path.join(dir, 'origin')]).status, 0);
  assert.equal(spawnSync('git', ['-C', path.join(dir, 'origin'), '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--allow-empty', '-m', 'base']).status, 0);
  assert.equal(spawnSync('git', ['clone', '-q', path.join(dir, 'origin'), repo]).status, 0);
  git('push', '-q', 'origin', 'HEAD:refs/heads/topic');
  git('fetch', '-q');
  const key_file = path.join(dir, 'brain-key');
  fs.writeFileSync(key_file, 'remote-key-0123456789', { mode: 0o600 });
  const brain = { kind: 'openai-compat', base_url: 'https://llm.example/v1', model: 'hosted', destination: 'other-machine', key_file };
  brain.approved_hash = require('@rfactory/core/src/brains/destination.js').destinationHash(brain);
  const file = path.join(dir, 'scope.json');
  fs.writeFileSync(file, JSON.stringify({ name: 'remote', source: { kind: 'local-git', repo_path: repo }, writes_enabled: false, summary_brain_enabled: true, brain }));
  const free = http.createServer().listen(0, '127.0.0.1');
  await once(free, 'listening');
  const { port } = free.address();
  await new Promise((resolve) => free.close(resolve));
  const saved = { ...process.env }, realFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = realFetch; });
  for (const name of Object.keys(process.env)) if (/^(OPENAI_|(HTTPS?|ALL)_PROXY$|NODE_USE_ENV_PROXY$|NODE_TLS_)/i.test(name)) delete process.env[name];
  Object.assign(process.env, { RFACTORY_ALLOWED_EMAILS: ME, RFACTORY_SCOPE_FILE: file, RFACTORY_SUMMARY_BRAIN: 'on', PORT: String(port) });
  let authorization;
  globalThis.fetch = async (input, init) => {
    if (!String(input).startsWith(brain.base_url)) return realFetch(input, init);
    authorization = new Headers(init.headers).get('authorization');
    const sent = JSON.parse(JSON.parse(init.body).messages[1].content);
    return Response.json({ choices: [{ index: 0, message: { role: 'assistant', content: JSON.stringify([sent[0].id]) } }] });
  };
  try {
    const server = await require('../server.js').main();
    t.after(() => new Promise((resolve) => server.close(resolve)));
    if (!server.listening) await once(server, 'listening');
    const body = await (await realFetch(`http://127.0.0.1:${port}/api/standup`, { method: 'POST',
      headers: { 'X-Forwarded-Email': ME, Origin: `http://127.0.0.1:${port}` } })).json();
    assert.equal(authorization, 'Bearer remote-key-0123456789', JSON.stringify(body));
    assert.match(body.summary, / Highlights: /);
    assert.equal(body.destination, 'openai-compat hosted (other-machine)');
  } finally {
    for (const name of Object.keys(process.env)) if (!(name in saved)) delete process.env[name];
    Object.assign(process.env, saved);
  }
});

test('highlights failure: tally, code, the server, busy cleared, unknown error becomes summary-unavailable', async t => {
  for (const message of ['destination-changed', 'destination-override', 'destination-redirect',
    'summary-timeout', 'summary-invalid', 'summary-unavailable', 'private-marker']) {
    let calls = 0;
    const request = await start(t, { ...highlightFixture(), highlight: () => { calls++; throw new Error(message); } });
    for (let i = 0; i < 2; i++) {
      const response = await postStandup(request);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.summary, 'Repository: 0 done, 1 in progress, 0 blocked, 0 left, 0 unknown.');
      assert.equal(body.summary_error, message === 'private-marker' ? 'summary-unavailable' : message);
      assert.equal(body.destination, 'the server');
    }
    assert.equal(calls, 1);
  }
});

test('highlights are reused for 60 seconds', async t => {
  const opts = highlightFixture();
  const raw = await opts.source.snapshot();
  raw.items.push({ id: 'B', state: 'blocked' });
  let time = 0, calls = 0;
  const request = await start(t, { ...opts, now: () => time, highlight: () => ++calls === 1 ? ['B', 'A'] : ['A'] });
  const summary = async () => (await (await postStandup(request)).json()).summary;
  assert.match(await summary(), / Highlights: B \(blocked\), A \(in progress\)$/);
  raw.items.shift();
  raw.items[0].state = 'done';
  time = 59999;
  assert.match(await summary(), / Highlights: B \(done\)$/);
  assert.equal(calls, 1);
  raw.items.push({ id: 'A', state: 'unknown' });
  time = 60000;
  assert.match(await summary(), / Highlights: A \(unknown\)$/);
  assert.equal(calls, 2);
});

test('reused ids that left the snapshot give summary-invalid and the server destination', async t => {
  const opts = highlightFixture();
  const raw = await opts.source.snapshot();
  let calls = 0;
  const request = await start(t, { ...opts, now: () => 0, highlight: () => { calls++; return ['A']; } });
  assert.match((await (await postStandup(request)).json()).summary, / Highlights: A \(in progress\)$/);
  raw.items = [{ id: 'B', state: 'blocked' }];
  const body = await (await postStandup(request)).json();
  assert.equal(body.summary, 'Repository: 0 done, 0 in progress, 1 blocked, 0 left, 0 unknown.');
  assert.equal(body.summary_error, 'summary-invalid');
  assert.equal(body.destination, 'the server');
  assert.equal(calls, 1);
});


test('agreed card HTTP approval sends the listed description once and only retries a no-write refusal', async t => {
  const marker = 'synthetic-private-marker', redactor = makeRedactor([marker]);
  const scope = { ...scope52, agreed_items_enabled: true, agreed_card_details_enabled: true, writes_enabled: true, notes_enabled: true };
  const roles = rolesFor(ME, ME), repositories = [{ id: 2, path: 'owner/board' }];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agreed-description-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const journal = path.join(dir, 'journal');
  const record = require('../actions-record.js').createRecord({ dir: journal, redactor });
  const journalRows = () => fs.readdirSync(journal).flatMap(file =>
    fs.readFileSync(path.join(journal, file), 'utf8').trim().split('\n').map(line => JSON.parse(line)));
  const writeKeyFile = path.join(dir, 'key');
  fs.writeFileSync(writeKeyFile, 'cfk_abcdefghijklmnopqrstuvwx', { mode: 0o600 });
  let mode;
  const events = [], sends = [];
  const writer = require('@rfactory/core/src/sinks/cfactory-write.js').createCfactoryWriter({ writeKeyFile, redactor, client: {
    listTools() {
      events.push('listTools');
      return { tools: [{ name: 'cfactory_create_card', inputSchema: { properties: {
        description: { type: mode === 'unsupported' ? 'integer' : 'string' } } } }] };
    },
    callTool(request) {
      events.push('callTool');
      sends.push(request);
      const card = { card_key: 'FCT-7', issue_ref: null, description: request.arguments.description };
      return { content: [{ text: JSON.stringify(card) }] };
    },
  } });
  const actions = require('../actions.js').createActionManager({ enabled: true, scope, roles, record, redactor, writer,
    rebind: async projectId => { events.push('rebind'); return { projectId, writable: true, repositories }; } });
  await actions.recover();
  const notes = require('../notes.js').createNotesManager({ actions, roles, record, redactor });
  const get = await startActions(t, { scope, roles, source: projectWorld().source, actions, notes });
  const read = path => get(path + '?project=' + ALPHA, { method: 'GET' }).then(r => r.json());
  const post = (path, body) => get(path + '?project=' + ALPHA, { body });
  const stage = (id, note, extra) => post('/api/notes/' + id + '/' + note.id + '/propose', { what: 'agreed_card', ...extra });

  for (const [index, owner] of [marker, 'A'.repeat(40)].entries()) {
    const generation = index + 1;
    notes.startCall(generation, { project: { id: ALPHA, name: 'Alpha', repositories }, writable: true });
    notes.note({ kind: 'action', text: 'Refused owner', owner }, { generation });
    if (index) notes.note({ kind: 'action', text: 'Eligible', owner: 'Ada' }, { generation });
    const id = notes.list(ME, ALPHA).sets.find(s => s.running).id;
    notes.endCall();
    const listed = async () => (await read('/api/notes')).sets.find(set => set.id === id);
    const before = await listed();
    assert.equal((await post('/api/notes/' + id + '/approve', { hash: before.hash })).status, 200);
    const set = await listed(), [refused, eligible] = set.notes;
    assert.equal(refused.owner, index ? owner : '[redacted]');
    assert.ok(!Object.hasOwn(refused, 'can_propose_agreed_card'));
    assert.ok(!Object.hasOwn(refused, 'agreed_card_description'));
    const rows = journalRows();
    assert.equal(rows.at(-1).state, 'approved');
    assert.equal((await stage(id, refused)).status, 409);
    assert.deepEqual((await read('/api/actions')).pending, []);
    assert.deepEqual(journalRows(), rows);
    assert.deepEqual(events, []);
    if (!eligible) continue;
    const description = 'Owner: Ada\nFrom the standup notes of ' + set.started_at.slice(0, 10) + '.';
    assert.equal(eligible.can_propose_agreed_card, true);
    assert.equal(eligible.agreed_card_description, description);
    for (const extra of [{ description: 'Override' }, { date: '2000-01-01' }])
      assert.equal((await stage(id, eligible, extra)).status, 400);
    for (mode of ['unsupported', 'exact']) {
      assert.equal((await stage(id, eligible)).status, 202);
      const [action] = (await read('/api/actions')).pending;
      assert.equal(action.args.description, description);
      assert.deepEqual(sends, []);
      assert.deepEqual(events.splice(0), ['rebind']);
      const response = await post('/api/actions/' + action.id + '/approve', { hash: action.hash });
      const result = await response.json();
      if (mode === 'unsupported') {
        assert.equal(response.status, 409);
        assert.equal(result.text, 'The tool does not support card descriptions. Nothing was sent.');
        assert.equal(result.action.state, 'refused');
        assert.deepEqual(events.splice(0), ['listTools']);
      } else {
        assert.equal(result.action.state, 'done');
        assert.deepEqual(events, ['listTools', 'rebind', 'callTool']);
        assert.equal((await post('/api/actions/' + action.id + '/approve', { hash: action.hash })).status, 409);
        assert.deepEqual(sends, [{ name: 'cfactory_create_card', arguments: action.args }]);
        assert.equal((await stage(id, eligible)).status, 409);
      }
    }
    const history = (await read('/api/actions')).history;
    assert.ok(history.every(item => item.args.description === description));
    assert.ok(journalRows().filter(row => row.origin === 'approved_note').every(row => row.args.description === description));
    assert.ok(!JSON.stringify([history, journalRows(), sends]).includes(marker));
  }
});

test('card review attempts need the switch and ?attempts=1, and are redacted', async (t) => {
  const secret = 'synthetic-secret-value-0123456789';
  const reads = [];
  const attemptSource = { reviewData: async (key, opts) => {
    reads.push(opts);
    return { found: true, card: { card_key: key }, discussion: { available: false }, freshness: boardData.freshness,
      ...(opts?.attempts ? { work: { state: 'ok', attempts: { plan: [], code: [], test: [{ task_id: 't', failing_tests: [`${'x'.repeat(490)}${secret}`] }] } } } : {}) };
  } };
  const app = (enabled) => start(t, { source: attemptSource, brain: fakeBrain, redactor: makeRedactor([secret]), scope: { review_attempts_enabled: enabled } });
  const on = await app(true);
  const text = await (await on('/api/review/AF-1?attempts=1')).text();
  assert.equal(JSON.parse(text).attempts.test.length, 1);
  assert.ok(!text.includes(secret.slice(0, 8)));
  assert.equal((await on('/api/review/AF-1?attempts=1', {}, 'other@example.com')).status, 403);
  for (const url of ['/api/review/AF-1', '/api/review/AF-1?attempts=true']) assert.equal((await (await on(url)).json()).attempts, undefined);
  const off = await app(false);
  assert.equal((await (await off('/api/review/AF-1?attempts=1')).json()).attempts, undefined);
  assert.deepEqual(reads, [{ attempts: true }, undefined, undefined, undefined]);
});

const writeSecrets = { read: 'synthetic-source-read-token', write: 'synthetic-source-write-token' };
async function writeServer(t, kind, { writes = true } = {}) {
  const fs = require('node:fs');
  const path = require('node:path');
  const dir = path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'rfactory-source-writes-')), 'record');
  t.after(() => fs.rmSync(path.dirname(dir), { recursive: true, force: true }));
  const sent = [];
  const issue = { [kind === 'gitlab' ? 'iid' : 'number']: 5, title: 'Old', state: kind === 'gitlab' ? 'opened' : 'open', updated_at: 'T1' };
  const sourceFetch = async (url, options) => {
    sent.push({ url: String(url), ...options });
    const reply = (status, body) => new Response(JSON.stringify(body), { status });
    if (/\/(collaborators|members)\//.test(String(url))) return reply(200, { permission: 'admin', state: 'active', access_level: 40 });
    if (options.method === 'GET') return reply(200, issue);
    const chunks = [];
    for await (const c of options.body) chunks.push(c);
    return reply(201, { id: 9, ...JSON.parse(Buffer.concat(chunks)) });
  };
  const scope = { writes_enabled: writes, name: 'demo', brain: { kind: 'ollama', model: 'local', destination: 'rfactory-host' },
    source: { kind, owner: 'demo', repo: 'repo', project: 'group/repo', write_origin: 'https://standup.example',
      write_identities: { [ME]: kind === 'gitlab' ? 7 : 'octo' } } };
  const request = await listen(t, await standaloneApp({ scope, source: { kind, snapshot: async () => ({ items: [] }) },
    redactor: makeRedactor(Object.values(writeSecrets)), roles: rolesFor(ME + ',member@example.com', ME),
    env: { RFACTORY_ACTIONS_DIR: dir }, sourceFetch, ...(writes ? { sourceWriteToken: writeSecrets.write } : {}) }));
  return { request, sent, dir };
}
// http.request, because fetch does not let a test set Host (the rebinding case)
function rawPost(f, url, body, headers) {
  const all = { 'content-type': 'application/json', 'x-rfactory-action': '1', origin: 'https://standup.example',
    'x-forwarded-email': ME, ...headers };
  for (const key of Object.keys(all)) if (all[key] === undefined) delete all[key];
  return new Promise((resolve, reject) => {
    const req = http.request(f.request.base + url, { method: 'POST', headers: all }, (res) => {
      let text = '';
      res.on('data', (c) => { text += c; });
      res.on('end', () => resolve({ status: res.statusCode, text }));
    });
    req.on('error', reject);
    req.end(JSON.stringify(body));
  });
}

for (const kind of ['github', 'gitlab']) {
  test(kind + ' standalone writes: propose, list and approve send one write with the write token', async (t) => {
    const f = await writeServer(t, kind);
    assert.equal((await (await f.request('/api/config')).json()).writes, true);
    const local = { host: 'standup.example' };
    const proposed = await rawPost(f, '/api/actions', { action: 'issue_comment', args: { number: 5, body: 'hello' } }, local);
    assert.equal(proposed.status, 202, proposed.text);
    const listed = await (await f.request('/api/actions')).json();
    assert.equal(listed.can_approve, true);
    const [a] = listed.pending;
    assert.equal(a.args.body, 'hello');
    const approved = await rawPost(f, '/api/actions/' + a.id + '/approve', { hash: a.hash }, local);
    assert.equal(approved.status, 200, approved.text);
    const writes = f.sent.filter((c) => c.method !== 'GET');
    assert.equal(writes.length, 1);
    const sentToken = kind === 'github' ? writes[0].headers.Authorization : writes[0].headers['PRIVATE-TOKEN'];
    assert.equal(sentToken, kind === 'github' ? 'Bearer ' + writeSecrets.write : writeSecrets.write);
    const fs = require('node:fs');
    const recorded = fs.readdirSync(f.dir).map((name) => fs.readFileSync(require('node:path').join(f.dir, name), 'utf8')).join('');
    const replies = proposed.text + approved.text + await (await f.request('/api/actions')).text();
    assert.ok(recorded.includes('"done"'));
    assert.ok(!(recorded + replies).includes(writeSecrets.write));
  });

  test(kind + ' standalone writes refuse a foreign origin, rebinding, members and CLI-style requests', async (t) => {
    const f = await writeServer(t, kind);
    const body = { action: 'issue_close', args: { number: 5 } };
    const host = { host: 'standup.example' };
    for (const headers of [
      { ...host, origin: 'https://evil.example' },
      { ...host, origin: undefined },
      { host: 'evil.example', origin: 'https://evil.example' },
      { ...host, 'x-forwarded-email': 'member@example.com' },
      { ...host, 'x-rfactory-action': undefined },
      { ...host, authorization: 'Bearer x' },
    ]) {
      assert.equal((await rawPost(f, '/api/actions', body, headers)).status, 403, JSON.stringify(headers));
    }
    assert.equal(f.sent.length, 0);
    const proposed = await rawPost(f, '/api/actions', body, host);
    assert.equal(proposed.status, 202);
    const { action } = JSON.parse(proposed.text);
    for (const verb of ['approve', 'reject']) {
      const reply = await rawPost(f, '/api/actions/' + (action?.id ?? 'x') + '/' + verb, { hash: action?.hash ?? 'x' },
        { host: 'evil.example', origin: 'https://evil.example' });
      assert.equal(reply.status, 403, verb);
    }
    assert.equal(f.sent.filter((c) => c.method !== 'GET').length, 0);
  });

  test(kind + ' standalone writes off has no action route and no record', async (t) => {
    const f = await writeServer(t, kind, { writes: false });
    assert.equal((await rawPost(f, '/api/actions', { action: 'issue_close', args: { number: 5 } }, { host: 'standup.example' })).status, 404);
    assert.equal((await f.request('/api/actions')).status, 404);
    assert.equal((await (await f.request('/api/config')).json()).writes, undefined);
    assert.ok(!require('node:fs').existsSync(f.dir));
  });
}
