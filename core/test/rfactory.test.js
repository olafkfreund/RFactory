'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { execFile, spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { createRequire } = require('node:module');
const { setTimeout: delay } = require('node:timers/promises');
const { promisify } = require('node:util');
const { createApp } = require('../../web/server.js');
const { createActionManager } = require('../../web/actions.js');
const { createShareManager } = require('../../web/shares.js');
const { createInvestigationManager } = require('../../web/investigations.js');
const { loadRoles } = require('../src/roles.js');
const { makeRedactor } = require('../src/redact.js');
const { sanitize, targetUrl } = require('../src/rfactory-client.js');
const { generateKeyPair, SignJWT } = createRequire(require.resolve('../../web/package.json'))('jose');

const BIN = join(__dirname, '../bin/rfactory.js');
const TOKEN = 'test-access-token-do-not-print';
const EMAIL = 'cli-member@example.org';
const LINK = 'https://meet.google.com/abc-defg-hij';
const PROJECT = 'alpha-id';
const OTHER = 'beta-id';
const SCOPED = [
  ['standup'], ['review'], ['actions'], ['shares'], ['investigations'],
  ['join', LINK], ['leave'], ['heard'], ['investigate', 'why'],
];
const REMOTE = [['status'], ['projects'], ...SCOPED];

async function listen(t, server) {
  const sockets = new Set();
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.once('close', () => sockets.delete(socket));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    for (const socket of sockets) socket.destroy();
  }));
  return 'http://127.0.0.1:' + server.address().port;
}

async function cli(t, url) {
  const dir = await fs.mkdtemp(join(tmpdir(), 'rfactory-cli-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const config = join(dir, 'rfactory');
  const session = join(config, 'session.json');
  const env = { PATH: process.env.PATH, XDG_CONFIG_HOME: dir, RFACTORY_URL: url };
  function start(args, extraEnv = {}, nodeArgs = [], cwd = dir) {
    return spawn(process.execPath, [...nodeArgs, BIN, ...args],
      { cwd, env: { ...env, ...extraEnv }, signal: AbortSignal.timeout(12000) });
  }
  async function run(args, code = 0, extraEnv = {}, nodeArgs = [], cwd = dir) {
    const child = start(args, extraEnv, nodeArgs, cwd);
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });
    const [actual, signal] = await once(child, 'close');
    assert.equal(stdout.includes(TOKEN) || stderr.includes(TOKEN), false, 'access token leaked to output');
    assert.equal(signal, null);
    assert.equal(actual, code, args.join(' ') + '\n' + stderr);
    if (code !== 0 && !args.includes('heard')) assert.equal(stdout, '');
    return { stdout, stderr };
  }
  async function signedIn(expires_at = Date.now() + 120000) {
    await fs.mkdir(config, { mode: 0o700, recursive: true });
    await fs.writeFile(session, JSON.stringify({ url, expires_at, access_token: TOKEN }), { mode: 0o600 });
  }
  return { start, run, signedIn, dir, config, session };
}

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

test('decision commands submit the reviewed target once', async (t) => {
  const posts = [];
  const hash = 'ab'.repeat(32);
  const id = 'Review_1-a';
  const url = await listen(t, http.createServer(async (req, res) => {
    const marker = req.headers['x-rfactory-action'];
    assert.equal(req.headers.authorization === 'Bearer ' + TOKEN, true);
    if (req.method === 'GET') {
      assert.equal(marker, undefined);
      if (req.url === '/api/config') return json(res, 200, { projects: true });
      if (req.url === '/api/projects') return json(res, 200, []);
      if (req.url === '/api/projects/resolve?slug=alpha') return json(res, 200, { id: PROJECT });
      return json(res, 404, {});
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    posts.push({ method: req.method, url: req.url, marker, type: req.headers['content-type'],
      origin: req.headers.origin, cookie: req.headers.cookie, body: JSON.parse(Buffer.concat(chunks)) });
    const text = req.url.startsWith('/api/investigations/stop?') ? 'Stop not confirmed yet.' : 'Decision recorded.';
    json(res, 200, { text, detail: TOKEN });
  }));
  const { run, signedIn } = await cli(t, url);
  await signedIn();
  for (const verb of ['approve', 'reject', 'stop']) {
    for (const kind of verb === 'stop' ? ['share', 'investigation'] : ['action', 'share', 'investigation']) {
      const stop = verb === 'stop';
      const args = [verb, kind, id, ...(stop ? [] : ['--hash', hash]), '--json'];
      const { stdout } = await run(args, 0, { RFACTORY_PROJECT: 'alpha' });
      const text = stop && kind === 'investigation' ? 'Stop not confirmed yet.' : 'Decision recorded.';
      assert.deepEqual(JSON.parse(stdout), { text, detail: '[redacted]' });
      assert.deepEqual(posts.splice(0), [{ method: 'POST',
        url: '/api/' + kind + 's/' + (stop ? 'stop' : id + '/' + verb) + '?project=' + PROJECT,
        marker: 'cli', type: 'application/json', origin: undefined, cookie: undefined,
        body: stop ? { id } : { hash } }]);
    }
  }
});

test('malformed decisions fail locally before sign-in', async (t) => {
  const { run } = await cli(t, 'http://127.0.0.1:1');
  const hash = 'ab'.repeat(32);
  for (const args of [
    ['stop', 'action', 'id'], ['stop', 'shares', 'id'], ['stop', 'share'],
    ['stop', 'share', ''], ['stop', 'share', '../id'], ['stop', 'share', 'x'.repeat(65)],
    ['stop', 'investigation', 'id', 'other'], ['stop', 'share', 'id', '--hash', hash],
    ['approve', 'action', 'id'], ['approve', 'action', '--hash', hash],
    ['reject', 'project', 'id', '--hash', hash], ['reject', 'action', 'id', '--hash', hash.toUpperCase()],
    ['approve', 'action', 'id', '--hash', hash.slice(1)], ['approve', 'action', 'id', '--hash', hash + '0'],
    ['approve', 'action', 'id', '--hash', hash, '--hash', hash], ['actions', '--hash', hash],
  ]) await run(args, 2, { RFACTORY_PROJECT: PROJECT });
  await run(['stop', 'share', 'id'], 2);
});

test('decision failures preserve auth and refusal exits without retrying or following redirects', async (t) => {
  const hash = 'ab'.repeat(32);
  const approve = ['approve', 'action', 'one', '--hash', hash, '--project', PROJECT];
  const stop = ['stop', 'investigation', 'one', '--project', PROJECT];
  let redirected = 0;
  const other = await listen(t, http.createServer((req, res) => { redirected++; json(res, 200, {}); }));
  let status = 200;
  let attempts = 0;
  const url = await listen(t, http.createServer((req, res) => {
    if (req.url === '/api/config') return json(res, 200, { projects: true });
    if (req.url === '/api/projects') return json(res, 200, [{ id: PROJECT }, { id: OTHER }]);
    attempts++;
    if (status === 302 || status === 307) res.setHeader('Location', other);
    if (req.url.endsWith('?project=' + OTHER)) return json(res, 409, { error: 'not-this-project' });
    if (status === 202) return json(res, status, {});
    json(res, status, { text: 'Stop not confirmed yet.\x1b[31m ' + TOKEN });
  }));
  const { run, signedIn } = await cli(t, url);
  await run(approve, 3);
  await signedIn(Date.now() - 1);
  assert.match((await run(stop, 3)).stderr, /rfactory login/);
  await signedIn();
  await run([...approve, '--url', other], 3);
  assert.equal(attempts, 0);
  const wrongProject = ['stop', 'share', 'one', '--project', OTHER];
  await run(wrongProject, 4);
  let expectedAttempts = 1;
  for (const [httpStatus, code] of [[409, 4], [404, 4], [403, 3], [401, 3], [302, 3], [307, 1], [500, 1], [202, 1], [200, 0]]) {
    status = httpStatus;
    const { stdout, stderr } = await run(status === 409 ? approve : stop, code);
    if ([200, 500].includes(status)) {
      assert.match(stdout + stderr, /Stop not confirmed yet\. \[redacted\]/);
      assert.doesNotMatch(stdout + stderr, /\x1b/);
    }
    assert.equal(attempts, ++expectedAttempts);
  }
  assert.equal(redirected, 0);
});

async function app(t, { scoped = true, calls = true } = {}) {
  const alpha = { id: PROJECT, name: 'Alpha', slug: 'alpha', repository_ids: [1] };
  const beta = { id: OTHER, name: 'Beta', slug: 'beta', repository_ids: [2] };
  const card = { card_key: 'RF-26', title: 'Release\x1b]0;hidden title\x07 notes', status: 'done', stage_runs: { code: { status: 'failed' } } };
  const freshness = { state: 'current', last_polled_at: '2026-11-26T09:00:00Z' };
  const world = { requests: [], events: [], starts: [], stops: [], generation: 10, project: null, subscribers: new Set() };
  const source = {
    listProjects: async () => {
      if (world.catalogDown) throw new Error('catalog unavailable');
      return [alpha, beta];
    },
    listRepositories: async () => [{ id: 1, project: 'owner/alpha' }, { id: 2, project: 'owner/beta' }],
    resolveProject: async (slug) => ({ project: [alpha, beta].find((entry) => entry.slug === slug) }),
    forRepositories: () => ({
      standupData: async () => ({ cards: [card], conflicting: 0, freshness }),
      reviewData: async (key) => ({ found: key === card.card_key, card, freshness, discussion: { available: false } }),
    }),
  };
  const call = {
    config: { listen: 'auto', sttConfigured: true },
    get running() { return !!world.project; },
    get generation() { return world.generation; },
    get project() { return world.project; },
    async start(link, { listen, binding }) {
      world.starts.push({ link, listen, id: binding.projectId });
      world.project = { id: binding.projectId, name: binding.name };
      world.generation++;
    },
    async stop(reason) {
      world.stops.push(reason);
      world.project = null;
    },
    current: () => world.events,
    subscribe(fn) { world.subscribers.add(fn); return () => world.subscribers.delete(fn); },
  };
  const pending = [{ id: 'own', project_id: PROJECT, plan: { description: 'Card text\n\nRequested plan change: add a step' } }, { id: 'other', project_id: OTHER }];
  const actions = { list: () => ({ pending, history: [] }) };
  const shares = { list: () => ({ pending, running: null, history: [] }) };
  const investigations = { list: () => ({ pending, running: null, active: [], history: [] }) };
  const scope = scoped ? { projects: { allow: [alpha, beta] }, source: { repository_id: 1 } } : null;
  const backend = await listen(t, createApp({
    source, roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: EMAIL }), redactor: makeRedactor([]),
    call: calls ? call : null, actions, shares, investigations, scope, commit: 'abc123',
  }));
  const url = await listen(t, http.createServer((req, res) => {
    const authorized = req.headers.authorization === 'Bearer ' + TOKEN;
    world.requests.push({ method: req.method, path: req.url, authorized, accept: req.headers.accept });
    if (!authorized) return json(res, 401, {});
    if (req.url === '/api/config' && world.configStatus) {
      if (world.configStatus === 302) {
        res.writeHead(302, { Location: world.redirect });
        return res.end();
      }
      return json(res, world.configStatus, { error: TOKEN });
    }
    if (req.url.startsWith('/api/call/status?') && world.statusReply) return json(res, ...world.statusReply);
    if (req.method === 'DELETE' && world.stale) world.generation++;
    const upstream = http.request(backend + req.url, {
      method: req.method,
      headers: {
        'X-Forwarded-Email': EMAIL,
        ...(req.headers['content-type'] && { 'Content-Type': req.headers['content-type'] }),
        ...(req.headers['content-length'] && { 'Content-Length': req.headers['content-length'] }),
      },
    }, (reply) => {
      res.writeHead(reply.statusCode, reply.headers);
      reply.pipe(res);
    });
    res.on('close', () => upstream.destroy());
    upstream.on('error', () => res.destroy());
    req.pipe(upstream);
  }));
  return { world, url, ...(await cli(t, url)) };
}

test('investigate sends the seen call generation as a CLI proposal, and nothing without a call', async (t) => {
  const usage = await cli(t, 'http://127.0.0.1:1');
  await usage.signedIn();
  await Promise.all([
    ['investigate', 'why'], ['investigate', '--project', PROJECT], ['investigate', '--project', PROJECT, ' '],
    ['investigate', '--project', PROJECT, 'why', 'again'], ['status', '--repo', 'r'],
  ].map((args) => usage.run(args, 2)));

  const seen = [];
  let running = true, refuse = false, stale = false;
  const url = await listen(t, http.createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const path = req.url.split('?')[0];
    if (path === '/api/config') return json(res, 200, { projects: true });
    if (path === '/api/projects') return json(res, 200, [{ id: PROJECT, name: 'Alpha', slug: 'alpha', repository_ids: [1] }]);
    if (path === '/api/call/status') return json(res, 200, running ? { running: true, generation: 7 } : { running: false });
    seen.push({ method: req.method, path: req.url, action: req.headers['x-rfactory-action'], body: JSON.parse(body) });
    if (stale) return json(res, 409, { error: 'stale-generation' });
    return refuse ? json(res, 403, { error: 'forbidden' })
      : json(res, 202, { investigation: { id: 'abc-1', state: 'pending' } });
  }));
  const { run, signedIn } = await cli(t, url);
  await signedIn();
  const args = ['investigate', '--project', PROJECT, '--repo', 'alpha', 'why does it fail', '--json'];
  assert.deepEqual(JSON.parse((await run(args)).stdout), { investigation: { id: 'abc-1', state: 'pending' } });
  assert.deepEqual(seen, [{ method: 'POST', path: '/api/investigations?project=' + PROJECT, action: 'cli',
    body: { generation: 7, request: 'why does it fail', repository: 'alpha' } }]);
  refuse = true;
  await run(['investigate', '--project', PROJECT, 'why'], 3);
  assert.deepEqual(seen.at(-1).body, { generation: 7, request: 'why' });
  refuse = false;
  stale = true;
  assert.match((await run(['investigate', '--project', PROJECT, 'why'], 4)).stderr, /Request failed \(HTTP 409\)\. \(stale-generation\)/);
  running = false;
  assert.match((await run(['investigate', '--project', PROJECT, 'why'], 4)).stderr, /no running call/);
  assert.equal(seen.length, 3);
});

test('every subcommand validates usage and remote commands require a session', async (t) => {
  const { run, session } = await cli(t, 'http://127.0.0.1:1');
  await Promise.all([
    run([], 2), run(['no-such-command'], 2), run(['status', '--token', TOKEN], 2),
    run(['login', '--url', 'http://example.org'], 2), run(['logout', 'extra'], 2),
    run(['login', '--url'], 2), run(['status', 'extra'], 2), run(['projects', 'extra'], 2),
    run(['join', '--project', PROJECT], 2),
    run(['join', '--project', PROJECT, '--listen', 'video', LINK], 2),
    ...SCOPED.map((command) => run(command, 2)),
    ...REMOTE.map((command) => run(command, 3, { RFACTORY_PROJECT: PROJECT })),
  ]);
  assert.match((await run(['--help'])).stdout, /^Usage: rfactory <command>/);
  assert.deepEqual(JSON.parse((await run(['logout', '--json'])).stdout), { ok: true });
  await fs.mkdir(session, { recursive: true });
  assert.match((await run(['logout'], 1)).stderr, /Could not remove the session file/);
});

test('session reads require a private regular file owned by the current UID', async (t) => {
  const { run, signedIn, world, dir, session } = await app(t);
  await signedIn();
  const otherUid = join(dir, 'other-uid.cjs');
  await fs.writeFile(otherUid, 'const uid = process.getuid(); process.getuid = () => uid + 1;');
  await run(['status'], 3, {}, ['--require', otherUid]);
  await fs.chmod(session, 0o644);
  await run(['status'], 3);
  await fs.chmod(session, 0o600);
  const realSession = session + '.real';
  await fs.rename(session, realSession);
  await fs.symlink(realSession, session);
  await run(['status'], 3);
  assert.deepEqual(world.requests, []);
});

test('HTTP status exits and target binding happen without redirects or token leaks', async (t) => {
  const { run, signedIn, world } = await app(t);
  const received = [];
  const other = await listen(t, http.createServer((req, res) => { received.push(req.headers); json(res, 200, {}); }));
  await signedIn();
  const mismatch = await run(['status', '--url', other], 3);
  assert.ok(mismatch.stderr.includes('rfactory login --url ' + other));
  await run(['status', '--url', other.replace('127.0.0.1', '127.0.0.2')], 2);
  assert.deepEqual(world.requests, []);
  assert.deepEqual(received, []);
  assert.equal(targetUrl('http://localhost:4180').hostname, 'localhost');
  assert.equal(targetUrl('http://[::1]:4180').hostname, '[::1]');
  assert.throws(() => targetUrl('http://127.1'), { exitCode: 2 });
  world.redirect = other;
  for (const status of [302, 401, 403, 502]) {
    world.configStatus = status;
    await run(['status'], status === 502 ? 1 : 3);
  }
  assert.deepEqual(received, []);
  assert.ok(world.requests.every((entry) => entry.authorized && entry.accept === 'application/json'));
  world.configStatus = 502;
  await Promise.all(REMOTE.map((command) => run(command, 1, { RFACTORY_PROJECT: PROJECT })));
  await signedIn(Date.now() - 500);
  const before = world.requests.length;
  assert.match((await run(['status'], 3)).stderr, /rfactory login/);
  assert.equal(world.requests.length, before);
});

test('status and projects require a project-scoped deployment, and calls may be disabled', async (t) => {
  const isolated = await app(t, { scoped: false, calls: false });
  await isolated.signedIn();
  await Promise.all(REMOTE.map((command) => isolated.run(command, 4, { RFACTORY_PROJECT: PROJECT })));
  assert.ok(isolated.world.requests.every((entry) => entry.path === '/api/config'));

  const disabled = await app(t, { calls: false });
  await disabled.signedIn();
  assert.match((await disabled.run(['status'])).stdout, /Calls disabled/);
  assert.deepEqual(JSON.parse((await disabled.run(['status', '--json'])).stdout),
    { commit: 'abc123', projects: true, call: null });
});

test('project reads use id first, then the canonical slug and the requested project', async (t) => {
  const { run, signedIn, world } = await app(t);
  await signedIn();
  const get = async (args, env) => JSON.parse((await run([...args, '--json'], 0, env)).stdout);
  assert.deepEqual(await get(['status']), {
    commit: 'abc123', projects: true, listen: 'auto', sttConfigured: true,
    call: { running: false, starting: false },
  });
  assert.deepEqual((await get(['projects'])).projects[0], {
    id: PROJECT, slug: 'alpha', name: 'Alpha', repositories: [{ id: 1, path: 'owner/alpha' }],
  });
  const standup = await get(['standup', '--project', PROJECT], { RFACTORY_PROJECT: 'unused' });
  assert.equal(standup.counts.done, 1);
  assert.deepEqual(standup.unknown, []);
  assert.equal(standup.freshness.state, 'current');
  assert.match(standup.headline, /1 done/);
  const humanStandup = (await run(['standup', '--project', PROJECT])).stdout;
  assert.match(humanStandup, /headline: .*1 done/);
  assert.match(humanStandup, /newest_update: none/);
  assert.doesNotMatch(humanStandup, /fetched_at|undefined/);
  assert.ok(!world.requests.some((entry) => entry.path.includes('/resolve')));
  assert.equal((await get(['review'], { RFACTORY_PROJECT: 'alpha' })).failed[0].card_key, 'RF-26');
  assert.ok(world.requests.some((entry) => entry.path === '/api/projects/resolve?slug=alpha'));
  const detail = await run(['review', '--project', PROJECT, 'RF-26']);
  assert.match(detail.stdout, /Release notes/);
  assert.doesNotMatch(detail.stdout, /\x1b|hidden title/);
  await run(['review', '--project', PROJECT, 'MISSING'], 4);
  await run(['review', '--project', 'missing'], 4);
  const before = world.requests.length;
  for (const key of ['.', '..']) {
    assert.match((await run(['review', '--project', PROJECT, key], 4)).stderr, /Invalid review card key/);
  }
  assert.ok(world.requests.slice(before).every(({ path }) => ['/api/config', '/api/projects'].includes(path)));
  for (const cmd of ['actions', 'shares', 'investigations']) {
    const data = await get([cmd, '--project', PROJECT]);
    assert.deepEqual(data.pending, [{ id: 'own', project_id: PROJECT, plan: { description: 'Card text\n\nRequested plan change: add a step' } }]);
    assert.equal(data.can_approve, false);
    assert.deepEqual(data.history, []);
    assert.deepEqual((await get([cmd, '--project', OTHER])).pending, [{ id: 'other', project_id: OTHER }]);
  }
});

test('join returns on 202, and leave sends the fetched generation only for its project', async (t) => {
  const { run, signedIn, world } = await app(t);
  await signedIn();
  assert.match((await run(['join', '--project', PROJECT, 'bad-link'], 4)).stderr, /bad-link/);
  const before = world.requests.length;
  assert.deepEqual(JSON.parse((await run(['join', LINK, '--listen', 'audio', '--project', PROJECT, '--json'])).stdout), { ok: true });
  assert.deepEqual(world.starts, [{ link: LINK, listen: 'audio', id: PROJECT }]);
  assert.deepEqual(world.requests.slice(before).map(({ method, path }) => [method, path]),
    [['GET', '/api/config'], ['GET', '/api/projects'], ['POST', '/api/call']]);
  assert.match((await run(['join', '--project', PROJECT, LINK], 4)).stderr, /busy/);
  assert.match((await run(['leave', '--project', OTHER], 4)).stderr, /no running call for this project/);
  assert.ok(!world.requests.some((entry) => entry.method === 'DELETE'));
  world.stale = true;
  assert.match((await run(['leave', '--project', PROJECT], 4)).stderr, /stale-generation/);
  assert.deepEqual(world.stops, []);
  world.stale = false;
  assert.deepEqual(JSON.parse((await run(['leave', '--project', 'alpha', '--json'])).stdout), { ok: true });
  assert.deepEqual(world.stops, ['requested']);
  const deletes = () => world.requests.filter((entry) => entry.method === 'DELETE').length;
  const count = deletes();
  await run(['leave', '--project', PROJECT], 4);
  assert.equal(deletes(), count);
});

test('leave with the running project ID works during a catalog outage', async (t) => {
  const { run, signedIn, world } = await app(t);
  await signedIn();
  world.project = { id: PROJECT, name: 'Alpha' };
  world.catalogDown = true;
  await run(['projects'], 1);
  const before = world.requests.length;
  await run(['leave', '--project', PROJECT]);
  assert.deepEqual(world.requests.slice(before).map(({ method, path }) => [method, path]),
    [['GET', '/api/config'], ['GET', '/api/call/status?project=' + PROJECT], ['DELETE', '/api/call']]);
  assert.deepEqual(world.stops, ['requested']);
});

test('heard projects allowlisted event fields in both outputs, including nested values', async (t) => {
  const { run, signedIn, world } = await app(t);
  await signedIn();
  const heard = ['heard', '--project', PROJECT];
  assert.equal(JSON.parse((await run([...heard, '--json'])).stdout).type, 'idle');
  world.project = { id: OTHER, name: 'Beta', internal: 'private-marker' };
  assert.deepEqual(JSON.parse((await run([...heard, '--json'])).stdout), { type: 'busy' });
  world.project = { id: PROJECT, name: 'Alpha' };
  for (const type of ['starting', 'busy']) {
    world.events = [{ type, project: { id: OTHER }, generation: 99 }];
    assert.deepEqual(JSON.parse((await run([...heard, '--json'])).stdout), { type });
  }
  const clip = { secret: 'private-marker' };
  const rawText = 'A\x00\x1b[31mB\x1b[0m\nC\tD\x9d0;hide-osc\x9c\x1b]8;;hide-link\x1b\\E';
  world.events = [
    { type: 'roster', people: ['private-marker'] }, { type: 'unknown', ...clip },
    { type: 'share-future', share: { reason: 'private-marker' } },
    { type: 'question', speaker: 'A\nlice', kind: 'summary', text: rawText, ...clip },
    { type: 'answer', text: 'Answer ' + TOKEN, sources: [{ kind: 'file', ref: 'src/a', title: 'A', ...clip }],
      snapshot: { items: [{ id: '1', title: 'One', evidence: ['checked', clip], ...clip }],
        unknown: [{ id: '2', ...clip }], fetched_at: 'now', ...clip } },
    { type: 'action-pending', action: { id: 'a', args: { title: 'Fix it', acceptance_criteria: ['a test', clip], ...clip },
      effects: { text: 'public effects', ...clip }, ...clip } },
    { type: 'action-pending', action: { id: 'c', args: { card_key: 'FCT-9', body: 'The build is red.\nPlease look.', ...clip } } },
    { type: 'action-pending', action: { id: 'p', args: { card_key: 'FCT-9', change: 'add a step', ...clip },
      plan: { description: 'Card text\n\nRequested plan change: add a step', ...clip } } },
    { type: 'share-unavailable', share: { reason: 'offline', ...clip } },
    { type: 'investigation-updated', investigation: { id: 'i', limits: { minutes: 2, ...clip },
      test_sentences: ['passed', clip], report: { findings: 'public finding', refs: [{ file: 'a', line: 7, ...clip }], ...clip }, ...clip } },
    { type: 'ended', ...clip }, { type: 'log', message: 'after-ended' },
  ];
  const machine = (await run([...heard, '--json'])).stdout;
  const human = (await run(heard)).stdout;
  for (const output of [machine, human]) assert.doesNotMatch(output, /private-marker|after-ended|share-future|roster/);
  const events = machine.trim().split('\n').map(JSON.parse);
  assert.deepEqual(events, [
    { type: 'question', speaker: 'A\nlice', kind: 'summary', text: rawText },
    { type: 'answer', text: 'Answer [redacted]', sources: [{ kind: 'file', ref: 'src/a', title: 'A' }],
      snapshot: { fetched_at: 'now', items: [{ id: '1', title: 'One', evidence: ['checked'] }], unknown: [{ id: '2' }] } },
    { type: 'action-pending', action: { id: 'a', args: { title: 'Fix it', acceptance_criteria: ['a test'] }, effects: { text: 'public effects' } } },
    { type: 'action-pending', action: { id: 'c', args: { card_key: 'FCT-9', body: 'The build is red.\nPlease look.' } } },
    { type: 'action-pending', action: { id: 'p', args: { card_key: 'FCT-9', change: 'add a step' },
      plan: { description: 'Card text\n\nRequested plan change: add a step' } } },
    { type: 'share-unavailable', share: { reason: 'offline' } },
    { type: 'investigation-updated', investigation: { id: 'i', limits: { minutes: 2 },
      test_sentences: ['passed'], report: { findings: 'public finding', refs: [{ file: 'a', line: 7 }] } } },
    { type: 'ended' },
  ]);
  assert.match(human, /speaker: Alice/);
  assert.match(human, /text: AB\nC\tDE/);
  assert.doesNotMatch(human, /[\x00-\x08\x0b-\x1f\x7f-\x9f]|hide-osc|hide-link/);
  assert.equal(sanitize('\x9b31mA\x1b(B\u0085B\x1bPcontrol payload\x1b\\C'), 'ABC');

  world.events = [{ type: 'log', message: 'before-expiry' }];
  await signedIn(Date.now() + 1600);
  const expired = await run([...heard, '--json'], 3);
  assert.match(expired.stdout, /before-expiry/);
  assert.match(expired.stderr, /rfactory login/);
  for (let attempts = 0; world.subscribers.size && attempts < 20; attempts++) await delay(10);
  assert.equal(world.subscribers.size, 0);
});

test('heard parses split CRLF, multiline data, and CR-only boundaries', async (t) => {
  const url = await listen(t, http.createServer(async (req, res) => {
    if (req.url === '/api/config') return json(res, 200, { projects: true });
    if (req.url === '/api/projects') return json(res, 200, [{ id: PROJECT }]);
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
    for (const part of [': keepalive\r', '\ndata: {"type":"log",\r', '\ndata: "message":"hé"}\r', '\n\r', '\n', 'data: {"type":"ended"}\r\r']) {
      res.write(part);
      await delay(5);
    }
    res.end();
  }));
  const { run, signedIn } = await cli(t, url);
  await signedIn();
  const { stdout } = await run(['heard', '--project', PROJECT, '--json']);
  assert.deepEqual(stdout.trim().split('\n').map(JSON.parse), [{ type: 'log', message: 'hé' }, { type: 'ended' }]);
});

test('heard exits successfully and unsubscribes when stdout closes', async (t) => {
  const { start, signedIn, world } = await app(t);
  await signedIn();
  world.project = { id: PROJECT, name: 'Alpha' };
  world.events = [{ type: 'log', message: 'first' }];
  const child = start(['heard', '--project', PROJECT, '--json']);
  t.after(() => child.kill());
  const exited = once(child, 'close');
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });
  const [first] = await once(child.stdout, 'data');
  assert.deepEqual(JSON.parse(first.toString()), world.events[0]);
  assert.equal(world.subscribers.size, 1);
  const stdoutClosed = once(child.stdout, 'close');
  child.stdout.destroy();
  await stdoutClosed;
  for (const emit of world.subscribers) emit({ type: 'log', message: 'after stdout closes' });
  assert.deepEqual(await exited, [0, null]);
  assert.equal(stderr, '');
  for (let attempts = 0; world.subscribers.size && attempts < 20; attempts++) await delay(10);
  assert.equal(world.subscribers.size, 0);
});

test('OIDC device login handles pending, slow down, success, expiry and logout', { timeout: 12000 }, async (t) => {
  const issuer = 'https://keycloak.freundcloud.org.uk/realms/factory';
  let discoveryStatus = 200;
  let deviceEndpoint = 'https://keycloak.freundcloud.org.uk/device';
  let tokenEndpoint = 'https://keycloak.freundcloud.org.uk/token';
  let verificationUri = 'https://keycloak.freundcloud.org.uk/verify';
  let deviceRequests = 0;
  let expire = false;
  let polls = [];
  const deviceCode = 'mock-device-code';
  const mock = await listen(t, http.createServer(async (req, res) => {
    const path = req.url;
    if (path === '/realms/factory/.well-known/openid-configuration') {
      return json(res, discoveryStatus, { issuer, device_authorization_endpoint: deviceEndpoint, token_endpoint: tokenEndpoint });
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const form = Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString()));
    if (path === '/device') {
      deviceRequests++;
      assert.equal(req.method, 'POST');
      assert.deepEqual(form, { client_id: 'rfactory-cli', scope: 'openid email' });
      return json(res, 200, { device_code: deviceCode, user_code: 'TEST-0123',
        verification_uri: verificationUri, expires_in: expire ? 0.3 : 10, interval: 0.05 });
    }
    assert.equal(path, '/token');
    assert.deepEqual(form, { client_id: 'rfactory-cli', device_code: deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' });
    polls.push(Date.now());
    if (expire) return;
    if (polls.length < 3) return json(res, 400, { error: polls.length === 1 ? 'authorization_pending' : 'slow_down' });
    json(res, 200, { access_token: TOKEN, expires_in: 60, refresh_token: 'unused-refresh-token' });
  }));
  const { run, dir, config: absoluteConfig } = await cli(t, mock);
  const home = join(dir, 'home');
  const config = join(home, '.config', 'rfactory');
  const session = join(config, 'session.json');
  const relativeEnv = { HOME: home, XDG_CONFIG_HOME: 'relative-config' };
  const preload = join(dir, 'mock-keycloak.cjs');
  await fs.writeFile(preload, [
    'const original = globalThis.fetch;',
    'globalThis.fetch = (input, init) => {',
    '  const url = new URL(input);',
    '  if (url.origin !== ' + JSON.stringify(new URL(issuer).origin) + ') throw new Error("unexpected origin");',
    '  return original(new URL(url.pathname, ' + JSON.stringify(mock) + '), init);',
    '};',
  ].join('\n'));
  const options = ['--require', preload];
  const signedIn = await run(['login', '--json'], 0, relativeEnv, options);
  assert.equal(polls.length, 3);
  assert.ok(polls[1] - polls[0] >= 40);
  assert.ok(polls[2] - polls[1] >= 5000);
  assert.match(signedIn.stderr, /https:\/\/keycloak\.freundcloud\.org\.uk\/verify.*TEST-0123/);
  assert.doesNotMatch(signedIn.stderr + signedIn.stdout, /mock-device-code|unused-refresh-token/);
  assert.equal((await fs.stat(config)).mode & 0o777, 0o700);
  assert.equal((await fs.stat(session)).mode & 0o777, 0o600);
  const saved = JSON.parse(await fs.readFile(session, 'utf8'));
  assert.equal(saved.access_token === TOKEN, true);
  assert.deepEqual(Object.keys(saved).sort(), ['access_token', 'client_id', 'expires_at', 'issuer', 'url']);
  assert.equal(saved.issuer, issuer);
  assert.equal(saved.url, mock + '/');
  assert.equal(saved.client_id, 'rfactory-cli');
  assert.ok(saved.expires_at > Date.now());
  assert.deepEqual(JSON.parse(signedIn.stdout), { ok: true });
  await assert.rejects(fs.stat(join(dir, relativeEnv.XDG_CONFIG_HOME)), { code: 'ENOENT' });
  const wrongTarget = await run(['status', '--url', 'http://127.0.0.1:1'], 3, relativeEnv, [], home);
  assert.match(wrongTarget.stderr, /Session belongs to a different server/);
  await run(['logout'], 0, relativeEnv, [], home);
  await assert.rejects(fs.stat(session), { code: 'ENOENT' });
  await run(['status'], 3);
  discoveryStatus = 502;
  await run(['login'], 1, {}, options);
  discoveryStatus = 200;
  const foreign = 'https://example.org/device';
  const validDevice = deviceEndpoint;
  const validToken = tokenEndpoint;
  deviceEndpoint = foreign;
  assert.match((await run(['login'], 1, {}, options)).stderr, /Invalid identity provider discovery response/);
  deviceEndpoint = validDevice;
  tokenEndpoint = foreign;
  assert.match((await run(['login'], 1, {}, options)).stderr, /Invalid identity provider discovery response/);
  tokenEndpoint = validToken;
  assert.equal(deviceRequests, 1);
  const validVerification = verificationUri;
  for (const url of [foreign, validVerification.replace('https:', 'http:')]) {
    verificationUri = url;
    const invalid = await run(['login'], 1, {}, options);
    assert.match(invalid.stderr, /Invalid device verification URL/);
    assert.doesNotMatch(invalid.stderr, /TEST-0123/);
  }
  assert.equal(polls.length, 3);
  verificationUri = validVerification;
  expire = true;
  polls = [];
  const timed = await run(['login'], 3, {}, options);
  assert.equal(polls.length, 1);
  assert.match(timed.stderr, /timed out.*rfactory login/);
  await assert.rejects(fs.stat(join(absoluteConfig, 'session.json')), { code: 'ENOENT' });
});

test('clean web consumer install links the rfactory executable', async (t) => {
  const root = join(__dirname, '../..');
  const fixture = await fs.mkdtemp(join(tmpdir(), 'rfactory-install-'));
  t.after(() => fs.rm(fixture, { recursive: true, force: true }));
  const files = ['core/package.json', 'core/bin/rfactory.js', 'core/src/rfactory-auth.js', 'core/src/rfactory-client.js',
    'web/package.json', 'web/package-lock.json'];
  for (const file of files) {
    const dest = join(fixture, file);
    await fs.mkdir(join(dest, '..'), { recursive: true });
    await fs.copyFile(join(root, file), dest);
  }
  const exec = promisify(execFile);
  const cwd = join(fixture, 'web');
  await exec('npm', ['ci', '--omit=dev', '--offline', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd });
  const { stdout } = await exec(join(cwd, 'node_modules/.bin/rfactory'), ['--help']);
  assert.match(stdout, /^Usage: rfactory <command>/);
});

test('integration: CLI and page decisions through mock proxy and real managers', async (t) => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const memberEmail = 'member-only@example.org';
  const sign = (email) => new SignJWT({
    iss: 'https://keycloak.freundcloud.org.uk/realms/factory', aud: 'rfactory', typ: 'Bearer',
    azp: 'rfactory-cli', exp: Math.floor(Date.now() / 1000) + 300, email,
  }).setProtectedHeader({ alg: 'RS256' }).sign(privateKey);
  const approverToken = await sign(EMAIL);
  const memberToken = await sign(memberEmail);

  async function setupStack({ cliApprovals } = {}) {
    const alpha = { id: PROJECT, name: 'Alpha', slug: 'alpha', repository_ids: [1] };
    const beta = { id: OTHER, name: 'Beta', slug: 'beta', repository_ids: [2] };
    const binding = { projectId: PROJECT, name: 'Alpha', repositories: [{ id: 1, path: 'owner/alpha' }] };
    const card = { card_key: 'RF-26', title: 'Fix login', tier: 'low', status: 'backlog',
      updated_at: '2026-12-12T00:00:00Z', repository_id: 1, stage_runs: {} };
    const redactor = makeRedactor([]);
    const roles = loadRoles({ RFACTORY_ALLOWED_EMAILS: `${EMAIL},${memberEmail}`, RFACTORY_APPROVERS: EMAIL });
    const scope = { writes_enabled: true, shares_enabled: true, investigations_enabled: true,
      projects: { allow: [alpha, beta] }, source: { kind: 'cfactory', repository_id: 1 } };
    const entries = [];
    const effects = [];
    const record = {
      append: async (item) => { entries.push(structuredClone(item)); },
      unfinished: () => [],
      unfinishedShares: () => [],
      unfinishedInvestigations: () => [],
    };
    const readSource = {
      listProjects: async () => [alpha, beta],
      listRepositories: async () => [{ id: 1, project: 'owner/alpha' }, { id: 2, project: 'owner/beta' }],
      resolveProject: async (slug) => ({ project: [alpha, beta].find((p) => p.slug === slug) }),
      forRepositories: () => readSource,
      standupData: async () => ({ cards: [card], conflicting: 0, freshness: { state: 'current' } }),
      reviewData: async () => ({ found: true, card, freshness: { state: 'current' }, discussion: { available: false } }),
      snapshot: async () => ({ items: [{ id: 'RF-26' }] }),
      getCard: async () => ({ card, repositoryId: 1, inRepository: true }),
      investigateAvailable: async () => true,
      investigationContext: async () => ({ repository_id: 1, repo: 'owner/alpha', default_branch: 'main', sha: 'a'.repeat(40), test_command: 'npm test' }),
      investigationState: async () => ({ state: 'running', pods_gone: false, tests: [] }),
      investigationLogs: async () => ({ entries: [], cursor: 0 }),
      investigationRecord: async () => ({}),
    };
    const writer = {
      apply: async (...args) => { effects.push(['action-apply', ...args]); return { outcome: 'done (started)', detail: 'Applied.', card }; },
      createInvestigationCard: async (...args) => { if (args[2] && args[2]() !== true) return { error: 'not-sent' }; effects.push(['inv-card', ...args]); return { card_key: 'RF-27' }; },
      investigate: async (...args) => { if (args[2] && args[2]() !== true) return { error: 'not-sent' }; effects.push(['inv-start', ...args]); return { run_id: 'run-1' }; },
      renewLease: async () => ({}),
      stopInvestigation: async (...args) => { effects.push(['inv-stop', ...args]); return { confirmed: true }; },
    };
    const brain = {
      propose: async () => ({ action: 'move_card', args: { card_key: 'RF-26', status: 'ready' } }),
      summarize: async () => ({ text: 'Summary.' }),
    };
    const desktop = {
      onEvent: () => () => {},
      openView: async (...args) => { effects.push(['share-open', ...args]); },
      startShare: async (...args) => { effects.push(['share-start', ...args]); },
      updateView: async () => {},
      stopShare: async (...args) => { effects.push(['share-stop', ...args]); },
      closeView: async (...args) => { effects.push(['share-close', ...args]); return 'closed'; },
      destroy: async () => {},
    };
    const rebind = async () => binding;
    const shares = createShareManager({ board: async () => ({ project: 'Alpha', at: new Date().toISOString(), cards: [] }),
      record, redactor, scope, approvers: roles, enabled: true });
    const actions = createActionManager({ readSource, writer, brain, record, redactor, scope, roles, enabled: true, rebind });
    const investigations = createInvestigationManager({ readSource, writer, brain, shares, record, redactor, scope, roles, enabled: true, rebind });
    await Promise.all([shares.recover(), actions.recover(), investigations.recover()]);
    await shares.startCall(1, { projectId: PROJECT, desktop });
    await actions.startCall(1, { projectId: PROJECT, binding });
    await investigations.startCall(1, { projectId: PROJECT, binding });

    const backend = await listen(t, createApp({
      source: readSource, roles, redactor, actions, shares, investigations, scope, commit: 'abc123',
      cliApprovals, cliDecisionKey: publicKey,
    }));
    const url = await listen(t, http.createServer((req, res) => {
      const auth = req.headers.authorization;
      let email;
      if (auth === 'Bearer ' + approverToken) email = EMAIL;
      else if (auth === 'Bearer ' + memberToken) email = memberEmail;
      else if (req.headers['x-test-page-user']) email = req.headers['x-test-page-user'];
      else return json(res, 401, {});
      const headers = { ...req.headers, 'x-forwarded-email': email };
      delete headers['x-test-page-user'];
      const upstream = http.request(backend + req.url, { method: req.method, headers }, (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
      });
      res.on('close', () => upstream.destroy());
      upstream.on('error', () => res.destroy());
      req.pipe(upstream);
    }));
    const client = await cli(t, url);
    const useToken = async (token) => {
      await fs.mkdir(client.config, { mode: 0o700, recursive: true });
      await fs.writeFile(client.session, JSON.stringify({ url, expires_at: Date.now() + 120000, access_token: token }), { mode: 0o600 });
    };
    return { ...client, url, useToken, actions, shares, investigations, entries, effects };
  }

  const until = async (fn) => {
    for (let i = 0; i < 40 && !fn(); i++) await delay(10);
    assert.ok(fn(), 'condition was not reached');
  };

  // Enabled stack: exercise all 8 CLI decisions, stale hash, cross-project, member/approver, and page parity
  const s = await setupStack({ cliApprovals: '1' });
  await s.useToken(approverToken);
  const proposeAction = async () => {
    const r = await s.actions.request('move RF-26 to ready', 'Caller');
    assert.equal(r.status, 202, r.text);
    return r.action;
  };
  const proposeShare = async () => {
    const r = await s.shares.request('show board', 'Caller');
    assert.equal(r.status, 202, r.text);
    return r.share;
  };
  const proposeInv = async () => {
    const r = await s.investigations.request('why tests fail', 'Caller');
    assert.equal(r.status, 202, r.text);
    return r.investigation;
  };

  const a1 = await proposeAction();
  const listActions = JSON.parse((await s.run(['actions', '--project', 'alpha', '--json'])).stdout);
  assert.equal(listActions.pending[0].id, a1.id);
  assert.equal(listActions.pending[0].hash, a1.hash);

  // Stale hash and cross-project refusal before any dispatch
  const effectCount = s.effects.length;
  await s.run(['approve', 'action', a1.id, '--hash', '0'.repeat(64), '--project', 'alpha'], 4);
  await s.run(['approve', 'action', a1.id, '--hash', a1.hash, '--project', OTHER], 4);
  assert.equal(s.effects.length, effectCount);

  // Member cannot approve or reject
  await s.useToken(memberToken);
  await s.run(['approve', 'action', a1.id, '--hash', a1.hash, '--project', 'alpha'], 3);
  await s.run(['reject', 'action', a1.id, '--hash', a1.hash, '--project', 'alpha'], 3);
  assert.equal(s.effects.length, effectCount);

  // Approver approves action 1, rejects action 2
  await s.useToken(approverToken);
  await s.run(['approve', 'action', a1.id, '--hash', a1.hash, '--project', 'alpha'], 0);
  assert.ok(s.effects.some(([kind]) => kind === 'action-apply'));
  assert.ok(s.entries.some((e) => e.id === a1.id && e.decision === 'approve' && e.source === 'cli' && e.approved_by === EMAIL && e.project_id === PROJECT));

  const a2 = await proposeAction();
  await s.run(['reject', 'action', a2.id, '--hash', a2.hash, '--project', 'alpha'], 0);
  assert.ok(s.entries.some((e) => e.id === a2.id && e.decision === 'reject' && e.source === 'cli' && e.rejected_by === EMAIL && e.project_id === PROJECT));

  // Share: approve, stop (by member), reject, cross-project stop refusal
  const sh1 = await proposeShare();
  const listShares = JSON.parse((await s.run(['shares', '--project', 'alpha', '--json'])).stdout);
  assert.equal(listShares.pending[0].id, sh1.id);
  await s.run(['approve', 'share', sh1.id, '--hash', sh1.hash, '--project', 'alpha'], 0);
  await until(() => s.shares.list().running?.id === sh1.id);
  assert.ok(s.entries.some((e) => e.id === sh1.id && e.decision === 'approve' && e.source === 'cli' && e.approved_by === EMAIL));
  await s.run(['stop', 'share', sh1.id, '--project', OTHER], 4);
  await s.useToken(memberToken);
  await s.run(['stop', 'share', sh1.id, '--project', 'alpha'], 0);
  assert.ok(s.effects.some(([kind]) => kind === 'share-stop'));
  assert.ok(s.entries.some((e) => e.id === sh1.id && e.decision === 'stop' && e.source === 'cli' && e.stopped_by === memberEmail && e.project_id === PROJECT));

  const sh2 = await proposeShare();
  await s.run(['reject', 'share', sh2.id, '--hash', sh2.hash, '--project', 'alpha'], 3);
  await s.useToken(approverToken);
  await s.run(['reject', 'share', sh2.id, '--hash', sh2.hash, '--project', 'alpha'], 0);
  assert.ok(s.entries.some((e) => e.id === sh2.id && e.decision === 'reject' && e.source === 'cli' && e.rejected_by === EMAIL));

  // Investigation: reject, approve, stop (by member)
  const inv2 = await proposeInv();
  await s.useToken(memberToken);
  await s.run(['reject', 'investigation', inv2.id, '--hash', inv2.hash, '--project', 'alpha'], 3);
  await s.useToken(approverToken);
  await s.run(['reject', 'investigation', inv2.id, '--hash', inv2.hash, '--project', 'alpha'], 0);
  assert.ok(s.entries.some((e) => e.id === inv2.id && e.decision === 'reject' && e.source === 'cli' && e.rejected_by === EMAIL));

  const inv1 = await proposeInv();
  const listInvs = JSON.parse((await s.run(['investigations', '--project', 'alpha', '--json'])).stdout);
  assert.equal(listInvs.pending[0].id, inv1.id);
  await s.run(['approve', 'investigation', inv1.id, '--hash', inv1.hash, '--project', 'alpha'], 0);
  await until(() => s.investigations.list().running?.id === inv1.id);
  assert.ok(s.entries.some((e) => e.id === inv1.id && e.decision === 'approve' && e.source === 'cli' && e.approved_by === EMAIL));
  await s.useToken(memberToken);
  await s.run(['stop', 'investigation', inv1.id, '--project', 'alpha'], 0);
  assert.ok(s.effects.some(([kind]) => kind === 'inv-stop'));
  assert.ok(s.entries.some((e) => e.id === inv1.id && e.decision === 'stop' && e.source === 'cli' && e.stopped_by === memberEmail && e.project_id === PROJECT));

  // Authenticated page parity on the same stack
  const a3 = await proposeAction();
  const pageRes = await fetch(`${s.url}/api/actions/${a3.id}/approve?project=${PROJECT}`, {
    method: 'POST',
    headers: { Origin: s.url, 'X-RFactory-Action': '1', 'Content-Type': 'application/json', 'x-test-page-user': EMAIL },
    body: JSON.stringify({ hash: a3.hash }),
  });
  assert.equal(pageRes.status, 200);
  assert.ok(s.entries.some((e) => e.id === a3.id && e.decision === 'approve' && e.source === 'page' && e.approved_by === EMAIL));

  // Disabled CLI switch: CLI decisions are refused while page decisions still work
  const off = await setupStack({ cliApprovals: undefined });
  await off.useToken(approverToken);
  const aOff = await (await off.actions.request('move RF-26 to ready', 'Caller')).action;
  const shOff = await (await off.shares.request('show board', 'Caller')).share;
  const offEffects = off.effects.length;
  await off.run(['approve', 'action', aOff.id, '--hash', aOff.hash, '--project', 'alpha'], 3);
  await off.run(['stop', 'share', shOff.id, '--project', 'alpha'], 3);
  assert.equal(off.effects.length, offEffects);
  const offPageRes = await fetch(`${off.url}/api/actions/${aOff.id}/approve?project=${PROJECT}`, {
    method: 'POST',
    headers: { Origin: off.url, 'X-RFactory-Action': '1', 'Content-Type': 'application/json', 'x-test-page-user': EMAIL },
    body: JSON.stringify({ hash: aOff.hash }),
  });
  assert.equal(offPageRes.status, 200);
  assert.ok(off.entries.some((e) => e.id === aOff.id && e.decision === 'approve' && e.source === 'page'));
});

test('leave refuses a foreign legacy generation and preserves authentication failures', async t => {
  const { run, signedIn, world } = await app(t);
  await signedIn();
  for (const [reply, exit] of [
    [[200, { running: true, generation: 7, project: { id: OTHER } }], 4],
    [[200, { running: true, starting: false, busy: false, generation: 0 }], 1],
    [[403, { error: 'forbidden' }], 3],
    [[401, {}], 3],
  ]) {
    const before = world.requests.length;
    world.statusReply = reply;
    await run(['leave', '--project', PROJECT], exit);
    assert.deepEqual(world.requests.slice(before).map(r => r.path), ['/api/config', '/api/call/status?project=' + PROJECT]);
  }
});

test('leave requires scoped slot flags or an explicitly matching legacy identity', async t => {
  const { run, signedIn, world } = await app(t);
  await signedIn();
  world.project = { id: PROJECT, name: 'Alpha' };
  const generation = world.generation;
  const base = { running: true, starting: false, generation };
  for (const status of [base, { running: true, busy: false, generation }, { ...base, busy: true },
    { ...base, starting: true, busy: false }, { ...base, busy: false, project: { id: OTHER } }]) {
    world.statusReply = [200, status];
    await run(['leave', '--project', PROJECT], 4);
    assert.equal(world.requests.some(r => r.method === 'DELETE'), false);
  }
  world.statusReply = [200, { ...base, project: { id: PROJECT } }];
  await run(['leave', '--project', PROJECT]);
  assert.deepEqual(world.stops, ['requested']);
});
