'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');
const { createLocalGitSource } = require('../src/sources/local-git.js');

function fixture(t, repoPath) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'local-git-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const repo = repoPath ?? path.join(root, 'clone');
  if (!repoPath) fs.mkdirSync(repo);
  const env = { PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_COMMITTER_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.test',
    GIT_COMMITTER_EMAIL: 'fixture@example.test' };
  const git = (...args) => cp.execFileSync('git', args, { cwd: repo, env, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'main');
  function commit(subject, days = 0) {
    const date = new Date(Date.UTC(2026, 0, 10 - days)).toISOString();
    env.GIT_AUTHOR_DATE = env.GIT_COMMITTER_DATE = date;
    git('commit', '-q', '--allow-empty', '-m', subject);
    return git('rev-parse', 'HEAD');
  }
  const base = commit('base', 30);
  git('update-ref', 'refs/remotes/origin/main', base);
  git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
  const scope = { source: { kind: 'local-git', repo_path: repo }, writes_enabled: false };
  const source = createLocalGitSource({ scope, now: () => new Date('2026-01-10T00:00:00Z') });
  return { root, repo, git, commit, base, scope, source };
}

test('merged, recent and stale branches use ancestry then recency', async t => {
  const { git, commit, source } = fixture(t);
  assert.deepEqual((await source.snapshot()).items, []);
  const merged = commit('recently merged', 1);
  git('update-ref', 'refs/remotes/origin/main', merged);
  git('branch', 'merged');
  for (const [name, days] of [['recent', 1], ['stale', 8], ['cutoff', 7], ['future', -1]]) {
    git('checkout', '-qb', name, 'main');
    commit(name, days);
  }
  const { items, truncated, newest_update } = await source.snapshot();
  assert.deepEqual(items.map(i => [i.title, i.state]), [
    ['merged', 'done'], ['recent', 'in_progress'], ['cutoff', 'in_progress'], ['stale', 'left'], ['future', 'unknown'],
  ]);
  assert.equal(truncated, false);
  assert.equal(newest_update, '2026-01-09T00:00:00.000Z');
  assert.equal(items.at(-1).updated_at, null);
});

function observe(t, replace) {
  const original = cp.spawn;
  const calls = [];
  t.mock.method(cp, 'spawn', (exe, args, options) => {
    assert.equal(exe, '/bin/sh');
    assert.deepEqual(args.slice(0, 3), ['-c', 'ulimit -v 131072 || exit 125; exec git "$@"', 'local-git']);
    const gitArgs = args.slice(3);
    const entry = { args: gitArgs, options, stdout: [] };
    calls.push(entry);
    const child = replace?.(gitArgs, options) ?? original(exe, args, options);
    child.stdout.on('data', chunk => entry.stdout.push(chunk));
    child.once('close', code => { entry.code = code; });
    return child;
  });
  return calls;
}

for (const conditional of [false, true]) test('refuses config includes before discovery, conditional=' + conditional, async t => {
  const { repo, root, source, git } = fixture(t);
  const file = path.join(root, 'invalid-config');
  fs.writeFileSync(file, '[unterminated');
  git('config', conditional ? 'includeIf.gitdir:' + repo + '/.git.path' : 'include.path', file);
  assert.throws(() => git('config', '--includes', '--list'), error => error.stderr.includes(file));
  const calls = observe(t);
  await assert.rejects(source.snapshot(), { message: 'source-error' });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1].args, ['--no-pager', 'config', '--file', repo + '/.git/config', '--no-includes', '--null', '--name-only', '--list']);
  assert.equal(calls[1].code, 0);
  assert.match(Buffer.concat(calls[1].stdout).toString(), /include(if)?\./i);
  for (const call of calls) {
    assert.equal(call.options.cwd, '/');
    assert.equal(call.options.env.GIT_DIR, '/dev/null');
  }
});

test('forbidden config keys are refused independently regardless of value', async t => {
  const { git, source } = fixture(t);
  for (const key of ['Core.fsMonitor', 'core.hooksPath', 'core.sshCommand', 'Filter.Foo.clean',
    'diff.Foo.textconv', 'alias.check', 'Remote.Other.promisor', 'extensions.partialClone', 'extensions.worktreeConfig']) {
    git('config', key, key.includes('core') ? '' : 'false');
    await assert.rejects(source.snapshot(), { message: 'source-error' });
    git('config', '--unset', key);
  }
});

test('refuses redirected layouts, alternate stores and incomplete metadata before spawning', async t => {
  const { repo, root, scope, source } = fixture(t);
  const calls = observe(t);
  fs.symlinkSync(repo, path.join(root, 'alias'));
  const indirect = createLocalGitSource({ scope: { ...scope, source: { ...scope.source, repo_path: path.join(root, 'alias') } } });
  await assert.rejects(indirect.snapshot(), { message: 'source-error' });
  const dir = path.join(repo, '.git');
  for (const file of ['commondir', 'shallow', 'info/grafts', 'objects/info/alternates', 'objects/info/http-alternates', 'objects/pack/file.promisor']) {
    const entry = path.join(dir, file);
    fs.symlinkSync(path.join(root, 'absent'), entry);
    await assert.rejects(source.snapshot(), { message: 'source-error' });
    fs.unlinkSync(entry);
  }
  for (const file of ['info', 'objects/info', 'objects/pack', 'objects', 'config', '.']) {
    const entry = path.join(dir, file);
    fs.renameSync(entry, entry + '-old');
    fs.symlinkSync(entry + '-old', entry);
    await assert.rejects(source.snapshot(), { message: 'source-error' });
    fs.unlinkSync(entry);
    fs.renameSync(entry + '-old', entry);
  }
  assert.equal(calls.length, 0);
});

test('real filtered clone refuses missing blobs without fetch or helper processes', async t => {
  const { git, repo, root, scope } = fixture(t);
  fs.writeFileSync(path.join(repo, 'blob'), 'omitted blob');
  git('add', 'blob');
  git('commit', '-qm', 'blob');
  const blob = git('rev-parse', 'HEAD:blob');
  git('config', 'uploadpack.allowFilter', 'true');
  const partial = path.join(root, 'partial');
  git('clone', '-q', '--filter=blob:none', '--no-checkout', 'file://' + repo, partial);
  assert.equal(git('-C', partial, 'config', 'remote.origin.promisor'), 'true');
  assert.ok(fs.readdirSync(partial + '/.git/objects/pack').some(n => n.endsWith('.promisor')));
  assert.ok(git('-C', partial, '--no-lazy-fetch', 'rev-list', '--objects', '--all', '--missing=print').includes('?' + blob));
  const trace = path.join(root, 'trace.json');
  fs.writeFileSync(trace, '');
  const original = cp.spawn;
  const calls = observe(t, (args, opts) => original('git', args, { ...opts, env: { ...opts.env, GIT_TRACE2_EVENT: trace } }));
  const reader = createLocalGitSource({ scope: { ...scope, source: { ...scope.source, repo_path: partial } } });
  await assert.rejects(reader.snapshot(), { message: 'source-error' });
  assert.deepEqual(calls, []);
  assert.equal(fs.readFileSync(trace, 'utf8'), '');
});

test('checks uncompressed tip size before subject extraction', async t => {
  const { repo, git, source } = fixture(t);
  const message = path.join(repo, 'message');
  fs.writeFileSync(message, 'short subject\n\n' + 'body'.repeat(65536));
  git('checkout', '-qb', 'large');
  git('commit', '--allow-empty', '-qF', message);
  const calls = observe(t);
  await assert.rejects(source.snapshot(), { message: 'source-error' });
  assert.ok(calls.some(c => c.args.includes('--batch-check')));
  assert.ok(!calls.some(c => c.args.some(a => a.includes('%(subject)'))));
});

function fake(options, script, ...args) {
  return realSpawn(process.execPath, ['-e', script, ...args], options);
}
const realSpawn = cp.spawn;
for (const order of [[128, 129], [129, 128]]) test('invalid UTF-8 refs fail before size check ' + order, async t => {
  const { source, base } = fixture(t);
  const direct = Buffer.from('refs/remotes/origin/main\0\0' + base + '\0\n' +
    'refs/remotes/origin/HEAD\0refs/remotes/origin/main\0' + base + '\0\n');
  const bytes = Buffer.concat([direct, ...order.map(byte => Buffer.concat([Buffer.from('refs/heads/'), Buffer.from([byte]),
    Buffer.from('\0\0' + base + '\0\n')]))]);
  const calls = observe(t, (args, options) => {
    if (args.includes('for-each-ref')) return fake(options, "process.stdout.write(Buffer.from(process.argv[1], 'hex'))", bytes.toString('hex'));
  });
  await assert.rejects(source.snapshot(), { message: 'source-error' });
  assert.ok(calls.at(-1).args.includes('for-each-ref'));
});

test('rejects unsupported version, kills and reaps slow or noisy preflight', async t => {
  const { scope } = fixture(t);
  let script;
  const calls = observe(t, (args, options) => fake(options, script));
  for (const [program, timeoutMs, message] of [
    ["console.log('git version 2.44.9')", 10000, 'source-error'],
    ["process.stderr.write(Buffer.alloc(2100000)); setInterval(()=>{}, 500)", 10000, 'source-error'],
    ['setInterval(()=>{}, 500)', 100, 'source-timeout'],
  ]) {
    script = program;
    await assert.rejects(createLocalGitSource({ scope, timeoutMs }).snapshot(), { message });
    assert.equal(calls.at(-1).code, program.startsWith('console') ? 0 : null);
  }
});

test('clean environment and fixed settings preserve the clone and prefer local branches', async t => {
  const { repo, git, source, base, commit } = fixture(t);
  git('checkout', '-qb', 'duplicate');
  commit('<b>tip</b>');
  git('update-ref', 'refs/remotes/origin/duplicate', base);
  git('symbolic-ref', 'refs/heads/alias', 'refs/heads/duplicate');
  const contents = () => fs.readdirSync(repo, { recursive: true }).filter(f => fs.statSync(path.join(repo, f)).isFile())
    .sort().map(f => [f, fs.readFileSync(path.join(repo, f))]);
  const before = contents();
  const calls = observe(t);
  const saved = process.env.GIT_DIR;
  process.env.GIT_DIR = '/nonexistent';
  try {
    const { items } = await source.snapshot();
    assert.equal(items.length, 1);
    assert.equal(items[0].state, 'in_progress');
    assert.ok(items[0].evidence.includes('<b>tip</b>'));
  } finally { if (saved === undefined) delete process.env.GIT_DIR; else process.env.GIT_DIR = saved; }
  assert.deepEqual(contents(), before);
  for (const { args, options } of calls.slice(2)) {
    assert.equal(options.cwd, repo);
    assert.deepEqual(options.env, { PATH: process.env.PATH, LC_ALL: 'C', GIT_CONFIG_NOSYSTEM: '1',
      GIT_CONFIG_GLOBAL: '/dev/null', GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0',
      GIT_CEILING_DIRECTORIES: path.dirname(repo) });
    assert.equal(options.stdio[0], args.includes('cat-file') ? 'pipe' : 'ignore');
    for (const flag of ['safe.directory=', 'core.hooksPath=/dev/null', 'core.fsmonitor=false', 'credential.helper=',
      'core.packedGitWindowSize=8m', 'core.packedGitLimit=32m', 'core.deltaBaseCacheLimit=8m', 'core.bigFileThreshold=8m']) assert.ok(args.includes(flag));
  }
});

test('refuses missing, detached, indirect and out-of-namespace default', async t => {
  const { git, source, base } = fixture(t);
  const head = 'refs/remotes/origin/HEAD';
  git('symbolic-ref', '--delete', head);
  await assert.rejects(source.snapshot(), { message: 'source-error' });
  git('update-ref', head, base);
  await assert.rejects(source.snapshot(), { message: 'source-error' });
  git('symbolic-ref', 'refs/remotes/origin/alias', 'refs/remotes/origin/main');
  for (const target of ['refs/remotes/origin/alias', 'refs/heads/main', 'refs/remotes/origin/missing']) {
    git('symbolic-ref', head, target);
    await assert.rejects(source.snapshot(), { message: 'source-error' });
  }
});

test('caps distinct branches and refuses missing tip objects on the next snapshot', async t => {
  const { repo, source, base } = fixture(t);
  for (let i = 0; i <= 100; i++) fs.writeFileSync(repo + '/.git/refs/heads/b' + i, base + '\n');
  const snapshot = await source.snapshot();
  assert.equal(snapshot.items.length, 100);
  assert.equal(snapshot.truncated, true);
  fs.writeFileSync(repo + '/.git/refs/heads/missing', 'a'.repeat(40) + '\n');
  await assert.rejects(source.snapshot(), { message: 'source-error' });
});

test('a squash merge without ancestry still uses the activity window', async t => {
  const { git, repo, source, commit } = fixture(t);
  git('checkout', '-qb', 'feature');
  fs.writeFileSync(repo + '/feature', 'content');
  git('add', 'feature');
  commit('feature subject', 1);
  git('checkout', '-q', 'main');
  git('merge', '--squash', 'feature');
  const tip = commit('squashed');
  git('update-ref', 'refs/remotes/origin/main', tip);
  assert.equal((await source.snapshot()).items[0].state, 'in_progress');
});

test('ancestry through a large non-tip commit inherits a bounded address space', async t => {
  const { root, git, source, commit } = fixture(t);
  git('branch', 'previous');
  const file = path.join(root, 'message');
  fs.writeFileSync(file, 'ancestor\n\n' + 'x'.repeat(2 * 1024 * 1024));
  git('commit', '--allow-empty', '-qF', file);
  assert.ok(Number(git('cat-file', '-s', 'HEAD')) > 2 * 1024 * 1024);
  git('update-ref', 'refs/remotes/origin/main', commit('small tip'));
  const wrapper = path.join(root, 'git');
  fs.writeFileSync(wrapper, `#!/bin/sh
for arg do
  if [ "$arg" = merge-base ]; then ulimit -v > "$(dirname "$0")/limit"; fi
done
PATH=\${PATH#*:} exec git "$@"
`, { mode: 0o700 });
  const saved = process.env.PATH;
  process.env.PATH = root + ':' + saved;
  try {
    assert.equal((await source.snapshot()).items[0].state, 'done');
    assert.equal(fs.readFileSync(path.join(root, 'limit'), 'utf8').trim(), '131072');
  } finally { process.env.PATH = saved; }
});

test('refuses core.worktree in isolated config even with core.bare=false', async t => {
  const { git, repo, root, source } = fixture(t);
  const calls = observe(t);
  git('config', 'core.bare', 'false');
  for (const worktree of [repo, root]) {
    git('config', 'core.worktree', worktree);
    calls.length = 0;
    await assert.rejects(source.snapshot(), { message: 'source-error' });
    assert.deepEqual(calls.map(c => c.options.env.GIT_DIR), ['/dev/null', '/dev/null']);
  }
});

for (const expired of [false, true]) test('pack scan stops at ' + (expired ? 'deadline' : 'entry cap'), async t => {
  const { scope } = fixture(t);
  let visited = 0;
  const calls = observe(t);
  let clock = 0;
  t.mock.method(performance, 'now', () => clock);
  t.mock.method(require('node:fs/promises'), 'opendir', async () => ({
    async *[Symbol.asyncIterator]() {
      while (visited < 4100) {
        visited++;
        if (expired && visited === 2) clock = 11000;
        yield { name: 'pack-' + visited };
      }
    },
  }));
  await assert.rejects(createLocalGitSource({ scope }).snapshot(), { message: expired ? 'source-timeout' : 'source-error' });
  assert.equal(visited, expired ? 2 : 4097);
  assert.equal(calls.length, 0);
});

test('vendor Git version accepts a complete numeric token', async t => {
  const { source } = fixture(t);
  let version = '2.46.0 (Apple Git-154)';
  observe(t, (args, options) => {
    if (args.includes('--version')) return fake(options, 'console.log(process.argv[1])', 'git version ' + version);
  });
  assert.deepEqual((await source.snapshot()).items, []);
  for (version of ['2.44.9 (vendor)', '2.46.0junk']) await assert.rejects(source.snapshot(), { message: 'source-error' });
});

test('short canonical clone paths are scrubbed from branch IDs, titles and subjects', async t => {
  // Reserve an exclusive two-character temp name so the entire path is under eight characters.
  let repo;
  const start = require('node:crypto').randomInt(36 ** 2);
  for (let i = 0; i < 36 ** 2; i++) {
    const candidate = '/tmp/' + ((start + i) % (36 ** 2)).toString(36).padStart(2, '0');
    try { fs.mkdirSync(candidate, { mode: 0o700 }); repo = candidate; break; }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
  }
  assert.ok(repo, 'could not reserve a short temporary path');
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  const { git, commit, source } = fixture(t, repo);
  git('checkout', '-qb', 'work' + repo);
  commit('at ' + repo + ', again ' + repo);
  const { items: [item] } = await source.snapshot();
  assert.equal(item.title, 'work[redacted]');
  assert.equal(item.id, 'branch:work[redacted]');
  assert.ok(item.evidence.includes('at [redacted], again [redacted]'));
});

test('reads a clone with one pack larger than the Git address-space limit', async t => {
  const { root, repo, git, commit, scope } = fixture(t);
  const mib = 1024 * 1024;
  const { bavail, bsize } = fs.statfsSync(root);
  if (bavail * bsize < 512 * mib) return t.skip('large-pack fixture needs 512 MiB free on the temporary filesystem');

  git('checkout', '-qb', 'feature');
  const block = Buffer.alloc(8 * mib);
  for (let i = 0; i < 17; i++) {
    require('node:crypto').randomFillSync(block);
    fs.writeFileSync(path.join(repo, 'blob-' + i), block);
  }
  git('-c', 'core.compression=0', 'add', '.');
  commit('packed feature', 1);
  git('checkout', '-q', 'main');
  git('-c', 'pack.compression=0', 'repack', '-ad', '--window=0', '--threads=1');
  const clone = path.join(root, 'packed-clone');
  git('clone', '-q', '--local', '--no-checkout', repo, clone);
  const dir = path.join(clone, '.git/objects/pack');
  const packs = fs.readdirSync(dir).filter(name => name.endsWith('.pack'));
  assert.equal(packs.length, 1);
  assert.ok(fs.statSync(path.join(dir, packs[0])).size > 128 * mib);
  const source = createLocalGitSource({ scope: { ...scope, source: { ...scope.source, repo_path: clone } },
    now: () => new Date('2026-01-10T00:00:00Z') });
  const { items } = await source.snapshot();
  assert.deepEqual(items.map(item => [item.title, item.state]), [['feature', 'in_progress']]);
  assert.ok(items[0].evidence.includes('packed feature'));
});
