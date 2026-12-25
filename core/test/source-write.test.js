'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateSourceOp, createSourceWriter } = require('../src/sinks/source-write.js');
const { makeRedactor } = require('../src/redact.js');

const token = 'synthetic-write-token';
const redactor = makeRedactor([token]);
const T = '2026-01-01T00:00:00Z';
const kinds = {
  github: { binding: { owner: 'demo', repo: 'repo' }, identity: 'octo-cat', base: 'https://api.github.com/repos/demo/repo/' },
  gitlab: { binding: { project: 'group/repo' }, identity: 7, base: 'https://gitlab.com/api/v4/projects/group%2Frepo/' },
};
const ops = {
  issue_create: { title: 'New thing', body: 'Line one\nLine two' },
  issue_comment: { number: 5, body: 'A comment' },
  issue_close: { number: 5 },
  issue_reopen: { number: 5 },
};

const sent = async (body) => { const chunks = []; for await (const c of body) chunks.push(c); return JSON.parse(Buffer.concat(chunks)); };
const json = (status, body) => new Response(JSON.stringify(body), { status });

// A fake provider: answers the permission read, the issue read and one write.
function fake(kind, { state = 'open', permission = true, member = 'active', updated = T, write, issue = {} } = {}) {
  const calls = [];
  const writes = [];
  const fetch = async (url, options) => {
    url = String(url);
    calls.push({ url, ...options });
    assert.ok(url.startsWith(kinds[kind].base), url);
    assert.equal(options.redirect, 'error');
    assert.ok(options.signal);
    assert.equal(kind === 'github' ? options.headers.Authorization : options.headers['PRIVATE-TOKEN'],
      kind === 'github' ? 'Bearer ' + token : token);
    const wire = (s) => kind === 'gitlab' && s === 'open' ? 'opened' : s;
    const id = kind === 'gitlab' ? 'iid' : 'number';
    if (options.method === 'GET') {
      if (/\/(collaborators|members)\//.test(url)) {
        return kind === 'github' ? json(200, { permission: permission ? 'write' : 'read' })
          : json(200, { state: member, access_level: permission ? 20 : 15 });
      }
      return json(200, { [id]: 5, title: 'Old', state: wire(state), updated_at: updated, ...issue });
    }
    assert.equal(options.headers['Content-Type'], 'application/json');
    const body = await sent(options.body);
    writes.push({ url: url.slice(kinds[kind].base.length), method: options.method, body });
    if (write) return write(options);
    if (/(comments|notes)$/.test(url)) return json(201, { id: 9, body: body.body });
    if (url.endsWith('/issues')) return json(201, { [id]: 6, title: body.title });
    return json(200, { [id]: 5, state: wire(body.state_event ? (body.state_event === 'close' ? 'closed' : 'open') : body.state) });
  };
  return { fetch, calls, writes };
}

const writer = (kind, f, extra) => createSourceWriter({ kind, ...kinds[kind].binding, token, fetch: f.fetch, ...extra });
const run = (kind, f, action, { isLive = () => true, updated_at = T, extra } = {}) =>
  writer(kind, f, extra).apply(action, ops[action], { updated_at, identity: kinds[kind].identity }, isLive);

const expected = {
  github: { issue_create: ['POST', 'issues', ops.issue_create], issue_comment: ['POST', 'issues/5/comments', { body: 'A comment' }],
    issue_close: ['PATCH', 'issues/5', { state: 'closed' }], issue_reopen: ['PATCH', 'issues/5', { state: 'open' }] },
  gitlab: { issue_create: ['POST', 'issues', { title: 'New thing', description: 'Line one\nLine two' }],
    issue_comment: ['POST', 'issues/5/notes', { body: 'A comment' }],
    issue_close: ['PUT', 'issues/5', { state_event: 'close' }], issue_reopen: ['PUT', 'issues/5', { state_event: 'reopen' }] },
};

for (const kind of Object.keys(kinds)) {
  for (const action of Object.keys(ops)) {
    test(`${kind} ${action} sends exactly one write`, async () => {
      const f = fake(kind, { state: action === 'issue_reopen' ? 'closed' : 'open' });
      const result = await run(kind, f, action);
      assert.equal(result.outcome, 'done', result.detail);
      const [method, url, body] = expected[kind][action];
      assert.deepEqual(f.writes, [{ url, method, body }]);
    });
  }

  test(`${kind} sends nothing without permission, on a changed issue or a dead approval`, async () => {
    for (const [options, call, outcome] of [
      [{ permission: false }, {}, 'refused'],
      // a GitHub reply has no member state; only the GitLab case can be 'awaiting'
      ...(kind === 'gitlab' ? [[{ member: 'awaiting' }, {}, 'refused']] : []),
      [{ updated: '2026-02-02T00:00:00Z' }, {}, 'expired'],
      [{ state: 'closed' }, {}, 'expired'],
      [{}, { isLive: () => false }, 'expired'],
    ]) {
      const f = fake(kind, options);
      assert.equal((await run(kind, f, 'issue_close', call)).outcome, outcome);
      assert.deepEqual(f.writes, []);
    }
  });

  test(`${kind} reports a refused, unmatched or lost write without retrying`, async () => {
    for (const [write, outcome] of [
      [() => json(403, { message: token }), 'failed'],
      [() => json(429, {}), 'failed'],
      [() => json(500, {}), 'uncertain'],
      [() => json(200, {}), 'uncertain'],
      [() => json(201, {}), 'uncertain'],
      [() => { throw new Error(token); }, 'uncertain'],
      [(o) => new Promise((_, reject) => o.signal.addEventListener('abort', () => reject(o.signal.reason))), 'uncertain'],
    ]) {
      const f = fake(kind, { write });
      // the timeout signal does not hold the event loop open
      const hold = setTimeout(() => {}, 5000);
      const result = await run(kind, f, 'issue_comment', { extra: { timeoutMs: 50 } });
      clearTimeout(hold);
      assert.equal(result.outcome, outcome, result.detail);
      assert.equal(f.writes.length, 1);
      assert.ok(!JSON.stringify(result).includes(token));
    }
  });

  test(`${kind} calls a write done only on a matching reply`, async () => {
    const id = kind === 'gitlab' ? 'iid' : 'number';
    const open = kind === 'gitlab' ? 'opened' : 'open';
    for (const [action, status, reply] of [
      ['issue_create', 201, { [id]: 6, title: 'Another' }],
      ['issue_comment', 201, { id: 9, body: 'Another' }],
      ['issue_close', 200, { [id]: 5, state: open }],
      ['issue_close', 200, { [id]: 6, state: 'closed' }],
    ]) {
      const result = await run(kind, fake(kind, { write: () => json(status, reply) }), action);
      assert.equal(result.outcome, 'uncertain', JSON.stringify(reply));
    }
  });

  test(`${kind} returns only a provider URL`, async () => {
    const [field, good] = kind === 'gitlab' ? ['web_url', 'https://gitlab.com/group/repo/-/issues/5']
      : ['html_url', 'https://github.com/demo/repo/issues/5'];
    for (const [url, kept] of [[good, good], ['https://evil.example/x', undefined], ['javascript:alert(1)', undefined]]) {
      const f = fake(kind, { write: () => json(201, { id: 9, body: 'A comment', [field]: url }) });
      const result = await run(kind, f, 'issue_comment');
      assert.equal(result.outcome, 'done');
      assert.equal(result.url, kept);
    }
  });

  test(`${kind} read refuses bad numbers before any request and checks the reply`, async () => {
    for (const number of ['5', '../x', 0, -1, 1.5, 2 ** 53]) {
      const f = fake(kind);
      await assert.rejects(writer(kind, f).read(number));
      const result = await writer(kind, f).apply('issue_close', { number }, { updated_at: T, identity: kinds[kind].identity }, () => true);
      assert.equal(result.outcome, 'refused');
      assert.equal(f.calls.length, 0);
    }
    const other = fake(kind, { issue: kind === 'github' ? { number: 6 } : { iid: 6 } });
    await assert.rejects(writer(kind, other).read(5));
    assert.deepEqual(await writer(kind, fake(kind)).read(5), { number: 5, title: 'Old', state: 'open', updated_at: T });
  });
}

test('a pull request is not an issue', async () => {
  const f = fake('github', { issue: { pull_request: {} } });
  await assert.rejects(writer('github', f).read(5), { message: 'source-write-not-issue' });
  assert.equal((await run('github', f, 'issue_close')).outcome, 'expired');
  assert.deepEqual(f.writes, []);
});

test('validateSourceOp trims, freezes and refuses unsafe text', () => {
  const ok = validateSourceOp({ action: 'issue_create', args: { title: '  Title  ', body: '\n one\n\ttwo\n ' } }, redactor);
  assert.deepEqual(ok, { action: 'issue_create', args: { title: 'Title', body: 'one\n\ttwo' } });
  assert.ok(Object.isFrozen(ok) && Object.isFrozen(ok.args));
  assert.ok(validateSourceOp({ action: 'issue_create', args: { title: 't', body: '' } }, redactor));
  const bad = [
    null, {}, { action: 'issue_delete', args: { number: 1 } },
    { action: 'issue_close', args: { number: 1, label: 'x' } }, { action: 'issue_close', args: { number: '1' } },
    { action: 'issue_close', args: { number: 1 }, extra: 1 },
    { action: 'issue_comment', args: { number: 1, body: '   ' } },
    { action: 'issue_create', args: { title: '', body: '' } },
    { action: 'issue_create', args: { title: 'x'.repeat(201), body: '' } },
    { action: 'issue_create', args: { title: 'a\nb', body: '' } },
    { action: 'issue_create', args: { title: 't' } },
  ];
  for (const body of ['x'.repeat(4001), 'ok\n/close', '  /assign @x', 'see\n  /label ~x', token, `ghp_${'a1B2'.repeat(9)}`,
    'a\u200bb', 'a\u{e0041}b', 'a\u202eb', 'a\u2028b', 'a\rb', 'a\u0000b', 'a\u0085b',
    'LGTM\u{e0158}', 'LGTM\u3164', 'a\u034fb', 'a\ufe00b', 'a\u115fb']) {
    bad.push({ action: 'issue_comment', args: { number: 1, body } });
  }
  for (const input of bad) assert.equal(validateSourceOp(input, redactor), null, JSON.stringify(input));
  assert.ok(validateSourceOp({ action: 'issue_comment', args: { number: 1, body: 'ok \u2764\ufe0f' } }, redactor));
});
