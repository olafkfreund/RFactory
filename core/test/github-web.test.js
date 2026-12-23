'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ChildProcess } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createGithubSource } = require('../src/sources/github-web.js');
const { connect } = require('../src/sources/github.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const recorded = require('./fixtures/github-tools-1.14.0.json');

const scope = { source: { owner: 'o', repo: 'r' }, mapping: { board: { 'In Progress': 'in_progress' } } };
const raw = { repo: 'o/r', issues: [
  { number: 1, title: 'done', state: 'closed', updated_at: '2026-01-01' },
  { number: 2, title: 'progress', state: 'open', updated_at: '2026-01-02' },
  { number: 3, title: 'blocked', state: 'open', labels: ['blocked'] },
  { number: 4, title: 'left', state: 'open' },
  { number: 5, title: 'unknown', state: 'open' },
], pulls: [], projectStatus: { 2: 'In Progress', 5: 'Missing' }, fetched_at: 'now', truncated: true };

test('start validates once and closes; connection failures propagate', async () => {
  let connects = 0, closes = 0;
  const source = createGithubSource({ scope, connect: async () => { connects++; return { close: async () => { closes++; } }; } });
  await source.start();
  assert.deepEqual([connects, closes], [1, 1]);
  const error = new Error('bad version');
  await assert.rejects(createGithubSource({ scope, connect: async () => { throw error; } }).start(), (e) => e === error);
});

test('snapshot maps states, preserves age and truncation, closes each read', async () => {
  let connects = 0, closes = 0, seenScope;
  const source = createGithubSource({ scope, connect: async () => {
    connects++;
    return { fetchScope: async (s) => { seenScope = s; return raw; }, close: async () => { closes++; } };
  } });
  const result = await source.snapshot();
  assert.equal(seenScope.mapping, scope.mapping);
  assert.deepEqual(result.items.map((i) => i.state), ['done', 'in_progress', 'blocked', 'left', 'unknown']);
  assert.deepEqual([result.fetched_at, result.newest_update, result.truncated], ['now', '2026-01-02', true]);
  await source.snapshot();
  assert.deepEqual([connects, closes], [2, 2]);
});

test('failed read and deadline close the connection', async () => {
  let closes = 0, signal;
  const broken = createGithubSource({ scope, connect: async () => ({ fetchScope: async () => { throw new Error('read failed'); }, close: async () => { closes++; } }) });
  await assert.rejects(broken.snapshot(), /read failed/);
  const hanging = createGithubSource({ scope, timeoutMs: 20, connect: async ({ signal: s }) => {
    signal = s;
    return { fetchScope: () => new Promise(() => {}), close: async () => { closes++; } };
  } });
  await assert.rejects(hanging.snapshot(), /source-timeout/);
  assert.equal(signal.aborted, true);
  assert.equal(closes, 2);
});

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'github-web-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
let next = 0;
function fakeBin(config) {
  const bin = path.join(dir, `fake-${next++}.js`);
  const ms = Number(process.env.RF_TEST_CHILD_DELAY_MS);
  const delay = Number.isFinite(ms) && ms > 0
    ? `Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ${ms});\n`
    : '';
  fs.writeFileSync(bin, `#!${process.execPath}\n${delay}require(${JSON.stringify(path.join(__dirname, 'fake-github-mcp.js'))}).run(${JSON.stringify({ tools: recorded, results: { list_issues: { issues: [] }, list_pull_requests: [] }, ...config })});\n`, { mode: 0o755 });
  return bin;
}
function trackChildren(t) {
  const children = [];
  const spawn = ChildProcess.prototype.spawn;
  t.mock.method(ChildProcess.prototype, 'spawn', function (...args) {
    const result = spawn.apply(this, args);
    const exited = new Promise((resolve) => {
      this.once('exit', resolve);
      this.once('error', resolve);
    });
    children.push({ args: this.spawnargs.slice(1), exited });
    return result;
  });
  return children;
}

async function within(ms, message, promise) {
  let timer;
  const guard = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  try {
    return await Promise.race([promise, guard]);
  } finally {
    clearTimeout(timer);
  }
}

function allExited(children) {
  return within(10000, 'child still running', Promise.all(children.map((c) => c.exited)));
}

for (const hang of ['handshake', 'listTools', 'list_issues']) {
  test(`${hang} timeout stops child; next snapshot succeeds`, async (t) => {
    const children = trackChildren(t);
    const hangFile = path.join(dir, `${hang}.hang`);
    const bad = createGithubSource({ scope, bin: fakeBin({ hang, hangFile }), token: 'dummy-token', timeoutMs: 400 });
    const timers = [];
    const setTimeoutMock = t.mock.method(globalThis, 'setTimeout', (callback, ms) => {
      timers.push({ callback, ms });
    });
    let outcome;
    try {
      outcome = bad.snapshot().then(() => 'resolved', (error) => error);
    } finally {
      setTimeoutMock.mock.restore();
    }
    const marker = Symbol(hang);
    let poll, error;
    try {
      assert.deepEqual(timers.map(({ ms }) => ms), [400], 'expected one snapshot deadline of 400 ms');
      const reachedHang = new Promise((resolve) => {
        poll = setInterval(() => {
          if (fs.existsSync(hangFile)) resolve(marker);
        }, 20);
      });
      const first = await within(20000, `fake did not reach ${hang}`, Promise.race([reachedHang, outcome]));
      assert.equal(first, marker, `snapshot settled before fake reached ${hang}`);
    } finally {
      clearInterval(poll);
      const deadline = timers.find(({ ms }) => ms === 400) ?? timers[0];
      deadline?.callback();
      error = await within(10000, 'snapshot did not settle after the deadline', outcome);
      await allExited(children);
    }
    assert.ok(error instanceof Error);
    assert.match(error.message, /source-timeout/);
    assert.deepEqual(children.map((c) => c.args[0]), ['--version', 'stdio']);
    const good = createGithubSource({ scope, bin: fakeBin({}), token: 'dummy-token' });
    assert.deepEqual((await good.snapshot()).items, []);
  });
}

test('already aborted signal starts no child', async (t) => {
  const children = trackChildren(t);
  const controller = new AbortController();
  controller.abort(new Error('already aborted'));
  await assert.rejects(connect({ bin: fakeBin({}), token: 'dummy-token', signal: controller.signal }), /already aborted/);
  assert.equal(children.length, 0);
});

test('abort swallows a rejecting transport close', async (t) => {
  const children = trackChildren(t);
  const controller = new AbortController();
  const gh = await connect({ bin: fakeBin({}), token: 'dummy-token', signal: controller.signal });
  const close = StdioClientTransport.prototype.close;
  const { promise: rejected, resolve: markRejected } = Promise.withResolvers();
  StdioClientTransport.prototype.close = async function () {
    await close.call(this);
    markRejected();
    throw new Error('close failed');
  };
  try {
    controller.abort();
    await allExited(children);
    await within(10000, 'transport close did not reject', rejected);
    assert.equal(children.length, 2);
  } finally {
    StdioClientTransport.prototype.close = close;
    await gh.close().catch(() => {});
  }
});

test('version probe timeout leaves no child; next snapshot succeeds', async (t) => {
  const children = trackChildren(t);
  const bin = fakeBin({ hang: 'version' });
  await assert.rejects(connect({ bin, token: 'dummy-token', probeMs: 200 }), (e) => e.killed && e.signal === 'SIGTERM');
  await allExited(children);
  assert.deepEqual(children.map((c) => c.args[0]), ['--version']);
  const good = createGithubSource({ scope, bin: fakeBin({}), token: 'dummy-token' });
  assert.deepEqual((await good.snapshot()).items, []);
});
