'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { promisify } = require('node:util');
const { createApp } = require('../../web/server.js');
const { createMeetings } = require('../../web/meetings.js');
const { loadRoles } = require('../src/roles.js');
const { makeRedactor } = require('../src/redact.js');

const BIN = join(__dirname, '../bin/rfactory.js');
const TOKEN = 'test-meetings-access-token';
const EMAIL = 'cli-member@example.org';
const PROJECT = 'alpha-id';
const OTHER = 'beta-id';
const LOOKUP = ['/api/config', '/api/projects'];
const MEETINGS = '/api/meetings?project=';
const execute = promisify(execFile);

async function listen(t, server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  return 'http://127.0.0.1:' + server.address().port;
}

async function setup(t, { now, active, reply } = {}) {
  const dir = await fs.mkdtemp(join(tmpdir(), 'rfactory-meetings-cli-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const alpha = { id: PROJECT, name: 'Alpha', slug: 'alpha', repository_ids: [1] };
  const beta = { id: OTHER, name: 'Beta', slug: 'beta', repository_ids: [2] };
  const projects = [alpha, beta];
  const source = {
    listProjects: async () => projects,
    listRepositories: async () => [{ id: 1, project: 'owner/alpha' }, { id: 2, project: 'owner/beta' }],
    resolveProject: async (slug) => ({ project: projects.find((entry) => entry.slug === slug) }),
  };
  const scope = {
    projects: { allow: projects },
    source: { repository_id: 1 },
    meeting_workspaces: { members: { [PROJECT]: [EMAIL] } },
  };
  const meetings = createMeetings({ dir: join(dir, 'meetings'), now });
  const call = { meetingState: (id) => id === active ? { state: 'in-call' } : undefined };
  const backend = await listen(t, createApp({
    source, scope, meetings, call, roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: EMAIL }), redactor: makeRedactor([]),
  }));
  const requests = [];
  const url = await listen(t, http.createServer((req, res) => {
    const authorized = req.headers.authorization === 'Bearer ' + TOKEN;
    requests.push({ method: req.method, path: req.url, authorized });
    if (!authorized || (reply && req.url.startsWith(MEETINGS))) {
      const [status, body] = authorized ? reply : [401, {}];
      res.writeHead(status, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(body));
    }
    const upstream = http.request(backend + req.url, {
      method: req.method, headers: { 'X-Forwarded-Email': EMAIL },
    }, (response) => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });
    res.on('close', () => upstream.destroy());
    upstream.on('error', () => res.destroy());
    req.pipe(upstream);
  }));
  const config = join(dir, 'rfactory');
  await fs.mkdir(config, { mode: 0o700 });
  await fs.writeFile(join(config, 'session.json'),
    JSON.stringify({ url, expires_at: Date.now() + 120000, access_token: TOKEN }), { mode: 0o600 });
  const env = { PATH: process.env.PATH, XDG_CONFIG_HOME: dir, RFACTORY_URL: url };

  async function run(args, code = 0, paths = [...LOOKUP, MEETINGS + PROJECT]) {
    const result = await execute(process.execPath, [BIN, 'meetings', ...args], { cwd: dir, env, timeout: 12000 })
      .catch((error) => {
        if (typeof error.code !== 'number') throw error;
        return error;
      });
    assert.equal(result.stdout.includes(TOKEN) || result.stderr.includes(TOKEN), false, 'access token leaked to output');
    assert.equal(result.code ?? 0, code, result.stderr);
    if (code !== 0) assert.equal(result.stdout, '');
    assert.deepEqual(requests.splice(0), paths.map((path) => ({ method: 'GET', path, authorized: true })));
    return result;
  }

  return { meetings, run };
}

test('meetings rejects missing project, positional arguments and --listen before any request', async (t) => {
  const { run } = await setup(t);
  assert.match((await run([], 2, [])).stderr, /A project is required/);
  assert.match((await run(['--project', PROJECT, 'extra'], 2, [])).stderr, /meetings.*--project/);
  await run(['--project', PROJECT, '--listen', 'audio'], 2, []);
});

test('meetings sends one authenticated GET for either the project id or the resolved slug', async (t) => {
  const { run } = await setup(t);
  await run(['--project', PROJECT]);
  await run(['--project', 'alpha'], 0, [...LOOKUP, '/api/projects/resolve?slug=alpha', MEETINGS + PROJECT]);
});

test('meetings shows active and ended calls newest first and the server caps the list at 20', async (t) => {
  let time = Date.UTC(2026, 11, 23);
  const now = () => time;
  const timestamp = () => new Date(time).toISOString();
  const active = randomUUID();
  const { meetings, run } = await setup(t, { now, active });
  const ended = { id: randomUUID(), state: 'ended', started_at: timestamp() };
  meetings.start(ended.id, PROJECT);
  time += 1000;
  meetings.finish(ended.id);
  ended.ended_at = timestamp();
  time += 1000;
  meetings.start(active, PROJECT);
  const running = { id: active, state: 'in-call', started_at: timestamp(), ended_at: null };
  const args = ['--project', PROJECT];
  assert.deepEqual(JSON.parse((await run([...args, '--json'])).stdout), { meetings: [running, ended] });
  assert.equal((await run(args)).stdout, [
    'meetings:',
    '  -',
    '    id: ' + active,
    '    state: in-call',
    '    started_at: ' + running.started_at,
    '    ended_at: none',
    '  -',
    '    id: ' + ended.id,
    '    state: ended',
    '    started_at: ' + ended.started_at,
    '    ended_at: ' + ended.ended_at,
    '',
  ].join('\n'));

  const history = await setup(t, { now });
  const records = [];
  for (let i = 0; i < 21; i++) {
    time += 1000;
    const id = randomUUID();
    const started_at = timestamp();
    history.meetings.start(id, PROJECT);
    time += 1000;
    history.meetings.finish(id);
    records.unshift({ id, state: 'ended', started_at, ended_at: timestamp() });
  }
  assert.deepEqual(JSON.parse((await history.run([...args, '--json'])).stdout), { meetings: records.slice(0, 20) });
});

test('meetings returns an empty JSON list when there are no records', async (t) => {
  const { run } = await setup(t);
  assert.equal((await run(['--project', PROJECT, '--json'])).stdout, '{"meetings":[]}\n');
});

test('meetings rejects malformed or missing lists', async (t) => {
  for (const body of [{ meetings: 'x' }, {}]) {
    const { run } = await setup(t, { reply: [200, body] });
    const { stderr } = await run(['--project', PROJECT, '--json'], 1);
    assert.equal(stderr, 'Invalid server response.\n');
  }
});

test('meetings filters extra fields, redacts the token and safely prints control characters', async (t) => {
  const id = 'meeting\x1b]0;hidden title\x07-id';
  const { run } = await setup(t, { reply: [200, {
    active_href: '/meetings/extra',
    meetings: [{ id, href: '/meetings/extra', recap: { markdown: 'secret' },
      state: { label: 'nested' }, started_at: 'start ' + TOKEN, ended_at: null }],
  }] });
  const args = ['--project', PROJECT];
  const { stdout: human } = await run(args);
  const { stdout: json } = await run([...args, '--json']);
  for (const stdout of [human, json]) {
    assert.doesNotMatch(stdout, /href|recap|secret|nested/);
    assert.match(stdout, /\[redacted\]/);
  }
  assert.doesNotMatch(human, /[\x00-\x09\x0b-\x1f\x7f-\x9f]/);
  assert.doesNotMatch(json.slice(0, -1), /[\x00-\x1f\x7f-\x9f]/);
  assert.equal(human, 'meetings:\n  -\n    id: meeting-id\n    started_at: start [redacted]\n    ended_at: none\n');
  assert.deepEqual(JSON.parse(json), { meetings: [{ id, started_at: 'start [redacted]', ended_at: null }] });
});

test('meetings reports meeting-unavailable without retrying for a project with no workspace members', async (t) => {
  const { run } = await setup(t);
  const { stderr } = await run(['--project', OTHER, '--json'], 4, [...LOOKUP, MEETINGS + OTHER]);
  assert.match(stderr, /HTTP 404.*meeting-unavailable/);
});

test('meetings treats proxy HTTP 401 and 403 as sign-in or access failures', async (t) => {
  for (const [status, message] of [[401, /Sign-in required/], [403, /Access forbidden/]]) {
    const { run } = await setup(t, { reply: [status, {}] });
    const { stderr } = await run(['--project', PROJECT], 3);
    assert.match(stderr, message);
  }
});
