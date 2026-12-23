'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const BIN = join(__dirname, '../bin/rfactory.js');
const TOKEN = 'test-access-token-do-not-print';
const ID = 'inv-1';
const PROJECT = 'alpha-id';
const LOOKUP = ['GET /api/config', 'GET /api/projects', 'GET /api/projects/resolve?slug=alpha'];
const LIST = 'GET /api/investigations?project=' + PROJECT;
const FOLLOW = ['investigations', ID, '--follow', '--project', 'alpha'];

const entry = (state, extra) => ({ id: ID, state, request: 'why tests fail', ...extra });
const answer = ({ pending = [], active = [], history = [] }) =>
  ({ pending, running: active[0] || null, active, history });

// Each list GET takes the next scripted answer; a number is a status code. An unscripted GET is a 404 (exit 4).
async function setup(t, script = []) {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push(req.method + ' ' + req.url);
    let body = { 'GET /api/config': { projects: true }, 'GET /api/projects': [],
      'GET /api/projects/resolve?slug=alpha': { id: PROJECT } }[req.method + ' ' + req.url];
    if (req.method === 'GET' && req.url.startsWith('/api/investigations?')) body = script.shift();
    const status = typeof body === 'number' ? body : body === undefined ? 404 : 200;
    res.writeHead(status, { 'Content-Type': 'application/json', Connection: 'close' });
    res.end(JSON.stringify(status === 200 ? body : {}));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = 'http://127.0.0.1:' + server.address().port;
  const dir = await fs.mkdtemp(join(tmpdir(), 'rfactory-follow-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  await fs.mkdir(join(dir, 'rfactory'), { mode: 0o700 });
  await fs.writeFile(join(dir, 'rfactory', 'session.json'),
    JSON.stringify({ url, expires_at: Date.now() + 120000, access_token: TOKEN }), { mode: 0o600 });

  async function run(args, code = 0) {
    const child = spawn(process.execPath, [BIN, ...args], { cwd: dir,
      env: { PATH: process.env.PATH, XDG_CONFIG_HOME: dir, RFACTORY_URL: url }, signal: AbortSignal.timeout(60000) });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });
    const [actual] = await once(child, 'close');
    assert.equal(stdout.includes(TOKEN) || stderr.includes(TOKEN), false, 'access token leaked to output');
    assert.equal(actual, code, args.join(' ') + '\n' + stderr);
    return { stdout, stderr };
  }
  const events = async (code = 0) => (await run([...FOLLOW, '--json'], code)).stdout.split('\n')
    .filter(Boolean).map((line) => {
      const { type, investigation } = JSON.parse(line);
      assert.equal(type, 'investigation-updated');
      return investigation;
    });
  return { run, events, requests };
}

describe('rfactory investigations <id> --follow', { concurrency: true }, () => {
  it('prints each change until a final state, with one project lookup', async (t) => {
    const script = [
      answer({ pending: [entry('proposed')] }),
      answer({ active: [entry('running')] }),
      answer({ active: [entry('running')] }),
      answer({ active: [entry('running', { stale: true })] }),
      answer({ active: [entry('uncertain')] }),
      answer({ history: [entry('stopped')] }),
    ];
    const { events, requests } = await setup(t, script);
    assert.deepEqual(await events(), [entry('proposed'), entry('running'), entry('running', { stale: true }),
      entry('uncertain'), entry('stopped')]);
    assert.deepEqual(requests, [...LOOKUP, ...Array(6).fill(LIST)]);
  });

  it('prefers any active entry over a stale history row', async (t) => {
    const { events } = await setup(t, [
      answer({ active: [{ id: 'inv-2', state: 'running' }, entry('running')], history: [entry('approved')] }),
      answer({ history: [entry('completed')] }),
    ]);
    assert.deepEqual(await events(), [entry('running'), entry('completed')]);
  });

  it('ends on the first read of each final state', async (t) => {
    for (const state of ['completed', 'failed', 'stopped', 'expired', 'rejected']) {
      const { events, requests } = await setup(t, [answer({ history: [entry(state)] })]);
      assert.deepEqual(await events(), [entry(state)]);
      assert.deepEqual(requests, [...LOOKUP, LIST]);
    }
  });

  it('takes the last history row and prints only allowlisted, redacted fields', async (t) => {
    const report = { findings: 'found ' + TOKEN, refs: [{ file: 'a.js', line: 3, hidden: 'no' }] };
    const history = [entry('running'), entry('completed', { report, hash: 'hidden-hash' })];
    const json = await setup(t, [answer({ history })]);
    assert.deepEqual(await json.events(), [entry('completed',
      { report: { findings: 'found [redacted]', refs: [{ file: 'a.js', line: 3 }] } })]);
    assert.deepEqual(json.requests, [...LOOKUP, LIST]);
    const plain = await setup(t, [answer({ history })]);
    const { stdout } = await plain.run(FOLLOW);
    assert.match(stdout, /^investigation-updated\n/);
    assert.match(stdout, /findings: found \[redacted\]/);
    assert.doesNotMatch(stdout, /hidden/);
  });

  it('exits 4 for an unknown id and for one that vanishes', async (t) => {
    const missing = await setup(t, [answer({ history: [{ id: 'inv-2', state: 'completed' }] })]);
    assert.deepEqual(await missing.events(4), []);
    const vanishing = await setup(t, [answer({ active: [entry('running')] }), answer({})]);
    assert.deepEqual(await vanishing.events(4), [entry('running')]);
  });

  it('exits 1 for an unknown state or a malformed list', async (t) => {
    for (const body of [answer({ history: [entry('paused')] }), { pending: [], active: [] },
      { pending: [], active: {}, history: [] }]) {
      const { events } = await setup(t, [body]);
      assert.deepEqual(await events(1), []);
    }
  });

  it('exits 3 when the read is denied mid-follow, keeping what was printed', async (t) => {
    const { events } = await setup(t, [answer({ active: [entry('running')] }), 403]);
    assert.deepEqual(await events(3), [entry('running')]);
  });

  it('refuses bad usage before any request', async (t) => {
    const { run, requests } = await setup(t);
    for (const args of [['investigations', ID], ['investigations', '--follow'], ['investigations', 'bad id', '--follow'],
      ['investigations', 'x'.repeat(65), '--follow'], ['investigations', ID, 'extra', '--follow'],
      ['actions', '--follow'], ['stop', 'investigation', ID, '--follow']]) {
      const { stdout } = await run([...args, '--project', 'alpha'], 2);
      assert.equal(stdout, '');
    }
    assert.deepEqual(requests, []);
  });
});
