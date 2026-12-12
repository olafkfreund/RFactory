'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const cp = require('node:child_process');
const { validateLocalGit } = require('../scope.js');

const LOCAL = 'refs/heads/';
const REMOTE = 'refs/remotes/origin/';
const DEFAULT = REMOTE + 'HEAD';
const ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const forbidden = /^(?:(?:include|includeif|filter|alias)\.|core\.(?:fsmonitor|hookspath|sshcommand|worktree)$|diff\.[\s\S]*\.textconv$|remote\.[\s\S]*\.promisor$|extensions\.(?:partialclone|worktreeconfig)$)/i;
const fixed = ['--no-pager', '--no-optional-locks', '--no-replace-objects', '-c', 'safe.directory=',
  '-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', '-c', 'credential.helper=',
  '-c', 'core.packedGitWindowSize=8m', '-c', 'core.packedGitLimit=32m',
  '-c', 'core.deltaBaseCacheLimit=8m', '-c', 'core.bigFileThreshold=8m'];
function check(value) { if (!value) throw new Error('source-error'); }

function timeLeft(deadline) {
  const ms = deadline - performance.now();
  if (ms <= 0) throw new Error('source-timeout');
  return ms;
}

async function layout(repo, deadline) {
  check(await fs.realpath(repo) === repo);
  const dir = path.join(repo, '.git');
  const stat = file => fs.lstat(path.join(dir, file)).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  check((await stat('.'))?.isDirectory() && (await stat('objects'))?.isDirectory() && (await stat('config'))?.isFile());
  for (const file of ['info', 'objects/info', 'objects/pack']) {
    const entry = await stat(file);
    check(!entry || entry.isDirectory());
    if (entry && file === 'objects/pack') {
      const entries = await fs.opendir(path.join(dir, file));
      let count = 0;
      for await (const child of entries) {
        timeLeft(deadline);
        check(++count <= 4096 && !child.name.endsWith('.promisor'));
      }
    }
  }
  for (const file of ['commondir', 'shallow', 'info/grafts', 'objects/info/alternates', 'objects/info/http-alternates']) {
    check(!await stat(file));
  }
}

function commands(repo, deadline) {
  let remaining = 2 * 1024 * 1024;
  return async function run(args, { isolated = false, input, ancestry = false } = {}) {
    const ms = timeLeft(deadline);
    const env = { PATH: process.env.PATH, LC_ALL: 'C', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0',
      ...(isolated ? { GIT_DIR: '/dev/null' } : { GIT_CEILING_DIRECTORIES: path.dirname(repo) }) };
    // Debian's /bin/sh sets RLIMIT_AS (KiB). Only positional parameters carry Git arguments.
    const gitArgs = isolated ? args : [...fixed, ...args];
    const child = cp.spawn('/bin/sh', ['-c', 'ulimit -v 131072 || exit 125; exec git "$@"', 'local-git', ...gitArgs], {
      cwd: isolated ? '/' : repo, env, stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    });
    return new Promise((resolve, reject) => {
      const chunks = [];
      let failure;
      function stop(message) {
        if (!failure) {
          failure = message;
          child.kill('SIGKILL');
        }
      }
      const timer = setTimeout(() => stop('source-timeout'), ms);
      for (const stream of [child.stdout, child.stderr]) stream.on('data', data => {
        remaining -= data.length;
        if (remaining < 0) stop('source-error');
        else if (!failure && stream === child.stdout) chunks.push(data);
      });
      child.on('error', () => stop('source-error'));
      child.on('close', code => {
        clearTimeout(timer);
        if (failure || (code !== 0 && !(ancestry && code === 1))) reject(new Error(failure || 'source-error'));
        else resolve(ancestry ? code === 0 : Buffer.concat(chunks));
      });
      if (input) {
        child.stdin.on('error', () => stop('source-error'));
        child.stdin.end(input);
      }
    });
  };
}

function line(bytes) {
  const text = utf8.decode(bytes);
  check(text.endsWith('\n') && !text.slice(0, -1).includes('\n'));
  return text.slice(0, -1);
}

function records(bytes, metadata) {
  const result = new Map();
  let offset = 0;
  while (offset < bytes.length) {
    const fields = [];
    for (let i = 0; i < (metadata ? 5 : 3); i++) {
      const end = bytes.indexOf(0, offset);
      check(end >= offset);
      const field = bytes.subarray(offset, end);
      fields.push(i === 4 ? field.toString('utf8') : utf8.decode(field));
      offset = end + 1;
    }
    check(bytes[offset++] === 10);
    const [ref, target, id, time, subject] = fields;
    const allowed = name => [LOCAL, REMOTE].some(prefix => name.startsWith(prefix) && name.length > prefix.length) &&
      !/[\x00-\x20\x7f]/.test(name);
    check(allowed(ref) && (!target || allowed(target)) && ID.test(id) && !result.has(ref));
    result.set(ref, { ref, target, id, time, subject });
  }
  return result;
}

async function collect(repo, days, now, deadline) {
  await layout(repo, deadline);
  const run = commands(repo, deadline);
  const version = /^git version (\d+)\.(\d+)\.(\d+)(?:\.[\w.-]+)?(?: [^\r\n]+)?$/.exec(line(await run(['--version'], { isolated: true })));
  check(version && (+version[1] > 2 || (+version[1] === 2 && +version[2] >= 45)));
  const config = await run(['--no-pager', 'config', '--file', path.join(repo, '.git/config'),
    '--no-includes', '--null', '--name-only', '--list'], { isolated: true });
  const keys = utf8.decode(config).split('\0');
  check(keys.pop() === '' && keys.every(key => /^[a-z][\w-]*\.[\s\S]+$/i.test(key) && !forbidden.test(key)));
  check(line(await run(['rev-parse', '--show-toplevel'])) === repo);
  const defaultRef = line(await run(['symbolic-ref', '--quiet', '--no-recurse', DEFAULT]));
  const defaultId = line(await run(['rev-parse', '--verify', '--end-of-options', DEFAULT]));
  const enumerate = async metadata => records(await run(['for-each-ref',
    '--format=%(refname)%00%(symref)%00%(objectname)%00' + (metadata ? '%(committerdate:unix)%00%(subject)%00' : ''),
    LOCAL, REMOTE]), metadata);
  const refs = await enumerate(false);
  const base = refs.get(defaultRef);
  check(defaultRef.startsWith(REMOTE) && defaultRef !== DEFAULT && base && !base.target && base.id === defaultId &&
    refs.get(DEFAULT)?.target === defaultRef && refs.get(DEFAULT).id === defaultId);
  const ids = [...new Set([...refs.values()].filter(r => !r.target).map(r => r.id))];
  const reports = utf8.decode(await run(['cat-file', '--batch-check'], { input: ids.join('\n') + '\n' })).split('\n');
  check(reports.pop() === '' && reports.length === ids.length);
  reports.forEach((report, i) => {
    const match = /^(\S+) commit (\d+)$/.exec(report);
    check(match && match[1] === ids[i] && Number(match[2]) <= 256 * 1024);
  });
  const metadata = await enumerate(true);
  check(metadata.size === refs.size);
  const branches = new Map();
  for (const row of metadata.values()) {
    const first = refs.get(row.ref);
    check(first && first.target === row.target && first.id === row.id);
    const local = row.ref.startsWith(LOCAL);
    const name = row.ref.slice(local ? LOCAL.length : REMOTE.length);
    if (row.target || name === defaultRef.slice(REMOTE.length) || (!local && branches.has(name))) continue;
    const ms = /^-?\d+$/.test(row.time) ? Number(row.time) * 1000 : NaN;
    branches.set(name, { ...row, name, ms: ms <= now && Number.isFinite(new Date(ms).getTime()) ? ms : null });
  }
  const sorted = [...branches.values()].sort((a, b) => (b.ms ?? -Infinity) - (a.ms ?? -Infinity) ||
    (a.name < b.name ? -1 : 1));
  const items = [];
  for (const { id, name, ms, subject } of sorted.slice(0, 100)) {
    const merged = await run(['merge-base', '--is-ancestor', id, defaultId], { ancestry: true });
    const [state, rule, reason] = merged ? ['done', 'ancestor', 'Tip is an ancestor of the default branch.']
      : ms === null ? ['unknown', 'unknown-time', 'Tip time is unavailable or in the future.']
      : ms >= (Math.floor(+now / 1000) - days * 86400) * 1000 ? ['in_progress', 'recent-tip', 'Unmerged tip within the activity window.']
      : ['left', 'old-tip', 'Unmerged tip predates the activity window.'];
    // layout() requires the configured path and real path to match.
    const title = name.replaceAll(repo, '[redacted]');
    items.push({ id: 'branch:' + title, title, kind: 'branch', url: '', assignees: [], state, rule,
      source_state: merged ? 'merged' : 'unmerged', basis: 'inferred', updated_at: ms === null ? null : new Date(ms).toISOString(),
      evidence: [reason, subject.replaceAll(repo, '[redacted]')] });
  }
  return { items, fetched_at: now.toISOString(), newest_update: items[0]?.updated_at ?? null, truncated: sorted.length > 100 };
}

function createLocalGitSource({ scope, now = () => new Date(), timeoutMs = 10000 }) {
  validateLocalGit(scope?.source, scope?.mapping);
  check(scope.writes_enabled === false);
  const { repo_path, active_days = 7 } = scope.source;
  return { kind: 'local-git', async snapshot() {
    try { return await collect(repo_path, active_days, now(), performance.now() + Math.min(10000, timeoutMs)); }
    catch (error) { throw new Error(error.message === 'source-timeout' ? 'source-timeout' : 'source-error'); }
  } };
}

module.exports = { createLocalGitSource };
