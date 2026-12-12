'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createJiraWriter } = require('../src/sinks/jira-write.js');

const binding = { cloud_id: '11111111-2222-3333-4444-555555555555', project: 'RFT',
  issue_type_id: '10', transition_id: '31', destination_status_id: '50' };
const credentials = { email: 'writer@example.test', token: 'synthetic-write-token' };
const context = { displayName: 'Jane Smith', isLive: () => true };
const create = { cloud_id: binding.cloud_id, project: 'RFT', issue_type_id: '10', summary: 'Review the fixtures' };
const transition = { cloud_id: binding.cloud_id, project: 'RFT', issue_id: '123', key: 'RFT-1', status_id: '20',
  updated: '2026-12-12T00:00:00.000Z', transition_id: '31', destination_status_id: '50' };
const permissions = { permissions: { BROWSE_PROJECTS: { havePermission: true }, CREATE_ISSUES: { havePermission: true } } };
const issue = { id: '123', key: 'RFT-1', fields: { project: { key: 'RFT' }, status: { id: '20' }, updated: transition.updated } };
const transitions = { transitions: [{ id: '31', to: { id: '50' } }] };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status });
const adf = { version: 1, type: 'doc', content: [{ type: 'paragraph', content: [
  { type: 'text', text: 'Approved in RFactory by Jane Smith' }] }] };
function fixture(replies, timeoutMs = 1000) {
  const calls = [];
  const writer = createJiraWriter({ binding, credentials, timeoutMs, fetch(url, options) {
    calls.push({ url, ...options });
    const reply = replies.shift();
    if (typeof reply === 'function') return reply();
    assert.ok(reply, 'unexpected request');
    return reply;
  } });
  return { calls, writer };
}

test('authorised create and transition send exactly their reviewed mutations', async () => {
  const { writer, calls } = fixture([json(permissions), json({ key: 'RFT-1', id: '123' }, 201),
    json(issue), json(transitions), new Response(null, { status: 204 })]);
  for (const [op, proposal] of [['create', create], ['transition', transition]]) {
    const result = await writer.apply(op, proposal, context);
    assert.deepEqual(result, { outcome: 'done', key: 'RFT-1', id: '123' });
  }
  const base = 'https://api.atlassian.com/ex/jira/' + binding.cloud_id + '/rest/api/3/';
  assert.deepEqual(calls.map(c => [c.method, c.url.origin + c.url.pathname]), [
    ['GET', base + 'mypermissions'], ['POST', base + 'issue'], ['GET', base + 'issue/123'],
    ['GET', base + 'issue/123/transitions'], ['POST', base + 'issue/123/transitions'],
  ]);
  assert.deepEqual(Object.fromEntries(calls[0].url.searchParams),
    { projectKey: 'RFT', permissions: 'BROWSE_PROJECTS,CREATE_ISSUES' });
  assert.deepEqual(JSON.parse(calls[1].body), { fields: { project: { key: 'RFT' }, issuetype: { id: '10' },
    summary: create.summary, description: adf } });
  assert.deepEqual(JSON.parse(calls[4].body), { transition: { id: '31' }, update: { comment: [{ add: { body: adf } }] } });
  for (const c of calls) {
    assert.equal(c.redirect, 'error');
    assert.equal(c.headers.Authorization, 'Basic ' + Buffer.from(credentials.email + ':' + credentials.token).toString('base64'));
    assert.doesNotMatch(c.body ?? '', /@/);
  }
});

test('revoked rights, malformed replies, denied or redirected preflight never dispatch', async () => {
  for (const reply of [
    json({}), json({ permissions: { CREATE_ISSUES: { havePermission: true } } }),
    json({ permissions: { ...permissions.permissions, CREATE_ISSUES: { havePermission: false } } }),
    json(credentials, 401), json(credentials, 403),
    Response.redirect('https://example.test/'), new Response('{'), new Response('x'.repeat(2100000)),
    () => { throw new Error(credentials.token); },
  ]) {
    const { writer, calls } = fixture([reply]);
    assert.deepEqual(await writer.apply('create', create, context), { outcome: 'failed' });
    assert.deepEqual(calls.map(c => c.method), ['GET']);
  }
});

test('moved or stale issues and unavailable or changed transitions refuse before dispatch', async () => {
  for (const replies of [
    [json({ ...issue, key: 'RFT-2' })], [json({ ...issue, id: '124' })],
    ...[{ project: { key: 'RFX' } }, { updated: '2026-12-11' }, { status: { id: '99' } }].map(change =>
      [json({ ...issue, fields: { ...issue.fields, ...change } })]),
    ...[[], [{ id: '32', to: { id: '50' } }], [{ id: '31', to: { id: '44' } }],
      [{ ...transitions.transitions[0], isAvailable: false }]].map(list => [json(issue), json({ transitions: list })]),
  ]) {
    const { writer, calls } = fixture(replies);
    assert.deepEqual(await writer.apply('transition', transition, context), { outcome: 'failed' });
    assert.ok(calls.every(c => c.method === 'GET'));
  }
});

test('rejects invalid or mismatched proposal fields and missing authority', async () => {
  for (const [op, proposal, ctx] of [
    ['create', { ...create, project: 'RFX' }, context], ['create', { ...create, cloud_id: 'other' }, context],
    ['create', { ...create, issue_type_id: '11' }, context], ['transition', { ...transition, key: 'RFX-1' }, context],
    ['transition', { ...transition, issue_id: '../123' }, context],
    ['transition', { ...transition, destination_status_id: undefined }, context],
    ...['', '  ', 'x'.repeat(201), 'Contact reader@example.test'].map(summary => ['create', { ...create, summary }, context]),
    ...['', 'line\nbreak', 'A <name@example.test>'].map(displayName => ['create', create, { ...context, displayName }]),
    ['create', create, { displayName: 'Jane' }],
  ]) {
    const { writer, calls } = fixture([]);
    assert.deepEqual(await writer.apply(op, proposal, ctx), { outcome: 'failed' });
    assert.equal(calls.length, 0);
  }
});

test('checks live authorisation immediately after preflight for each operation', async () => {
  for (const [op, proposal, replies] of [
    ['create', create, [json(permissions)]], ['transition', transition, [json(issue), json(transitions)]],
  ]) {
    const count = replies.length;
    const { writer, calls } = fixture(replies);
    let requestsAtCheck;
    assert.deepEqual(await writer.apply(op, proposal, { ...context, isLive() {
      requestsAtCheck = calls.length;
      return false;
    } }), { outcome: 'failed' });
    assert.equal(requestsAtCheck, count);
    assert.equal(calls.length, count);
  }
});

test('unconfirmed mutations never retry or return upstream details', async () => {
  for (const reply of [json(credentials, 500), new Response('{', { status: 201 }),
    json({ key: 'RFX-1', id: '123' }, 201), json({ key: 'RFT-1' }, 201), json(credentials, 200),
    Response.redirect('https://example.test/'), () => { throw new Error(credentials.token); }, () => new Promise(() => {})]) {
    const { writer, calls } = fixture([json(permissions), reply], 50);
    assert.deepEqual(await writer.apply('create', create, context), { outcome: 'uncertain' });
    assert.deepEqual(calls.map(c => c.method), ['GET', 'POST']);
  }
});

test('expired preflight cannot resume and dispatch after its timeout', async () => {
  let finish;
  const { writer, calls } = fixture([() => new Promise(resolve => { finish = resolve; })], 20);
  assert.deepEqual(await writer.apply('create', create, context), { outcome: 'failed' });
  finish(json(permissions));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls.map(c => c.method), ['GET']);
});
