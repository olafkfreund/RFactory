'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const net = require('node:net');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { MAX, encode, createDecoder, tag } = require('./protocol');
const board = () => ({ project: 'factory', at: '2026-11-19T00:00:00.000Z',
  columns: Object.fromEntries(['backlog', 'ready', 'in_progress', 'blocked', 'done'].map((key) => [key, { total: 0, shown: 0, omitted: 0 }])), cards: [] });
const log = (over = {}) => ({ repo: 'notes-api', sha: 'a'.repeat(40), at: '2026-11-19T00:00:00.000Z', lines: ['test passed'], ...over });
const card = (over = {}, cardOver = {}) => ({
  project: 'factory', repository_id: 2, at: '2026-11-19T00:00:00.000Z',
  card: { key: 'FCT-12', title: 'Fix build', column: 'in_progress', priority: 2, tier: 'hard',
    stages: { plan: 'done', code: 'running', test: 'none' }, ...cardOver },
  ...over,
});

test('view schemas accept their exact fields and refuse malformed board data', () => {
  for (const message of [
    { type: 'view-open', share_id: 's', nonce: 'n', view: 'board', data: board() },
    { type: 'view-data', share_id: 's', data: board() },
    { type: 'view-data', share_id: 's', data: board(), stale: true },
    { type: 'view-close', share_id: 's' }, { type: 'view-closed', share_id: 's' },
  ]) assert.doesNotThrow(() => encode(message));
  assert.throws(() => encode({ type: 'view-open', share_id: 's', nonce: 'n', view: 'other', data: board() }), /invalid protocol/);
  assert.throws(() => encode({ type: 'view-data', share_id: 's', data: { ...board(), cards: [{ title: 'bad' }] } }), /invalid protocol/);
  assert.throws(() => encode({ type: 'view-data', share_id: 's', data: { ...board(), stale: true } }), /invalid protocol/); // stale is the message's flag, never in data
  assert.throws(() => encode({ type: 'view-data', share_id: 's', data: board(), stale: 'yes' }), /invalid protocol/);
  assert.throws(() => encode({ type: 'view-close' }), /invalid protocol/);
  assert.throws(() => encode({ type: 'view-closed', share_id: 's', extra: true }), /invalid protocol/);
  const oversize = Buffer.alloc(4); oversize.writeUInt32BE(MAX + 1);
  const drops = []; createDecoder(() => assert.fail('oversize accepted'), (reason) => drops.push(reason)).write(oversize);
  assert.deepEqual(drops, ['oversize']);
});

test('log view enforces the line, count, shape and byte limits', () => {
  const open = (data, view = 'log') => encode({ type: 'view-open', share_id: 's', nonce: 'n', view, data });
  assert.doesNotThrow(() => open(log()));
  assert.doesNotThrow(() => encode({ type: 'view-data', share_id: 's', data: log(), stale: true }));
  assert.doesNotThrow(() => encode({ type: 'view-data', share_id: 's', view: 'log', data: log() }));
  for (const data of [log({ lines: ['x'.repeat(401)] }), log({ lines: Array(201).fill('x') }),
    log({ lines: Array(200).fill('x'.repeat(300)) }), log({ sha: 'bad' }), log({ extra: true }), log({ lines: [4] })]) {
    assert.throws(() => open(data), /invalid protocol/);
  }
  assert.throws(() => open(log(), 'board'), /invalid protocol/);
  assert.throws(() => open(board(), 'log'), /invalid protocol/);
  assert.throws(() => encode({ type: 'view-data', share_id: 's', view: 'log', data: board() }), /invalid protocol/);
});

function raw(body) {
  const bytes = Buffer.from(body);
  const frame = Buffer.alloc(4 + bytes.length);
  frame.writeUInt32BE(bytes.length);
  bytes.copy(frame, 4);
  return frame;
}

test('split and combined frames, malformed, unknown and wrong-schema messages', () => {
  const messages = [], drops = [];
  const decoder = createDecoder((m) => messages.push(m), (r) => drops.push(r));
  const first = encode({ type: 'heartbeat' });
  decoder.write(first.subarray(0, 2));
  decoder.write(Buffer.concat([first.subarray(2), encode({ type: 'call-end' })]));
  decoder.write(raw('{'));
  decoder.write(raw('{"type":"bogus"}'));
  decoder.write(raw('{"type":"action-result","ok":true}'));
  decoder.write(raw('{"type":"heartbeat","__proto__":{"polluted":true}}'));
  assert.deepEqual(messages, [{ type: 'heartbeat' }, { type: 'call-end' }]);
  assert.deepEqual(drops, ['malformed', 'wrong-schema-or-unknown-type', 'wrong-schema-or-unknown-type', 'wrong-schema-or-unknown-type']);
  assert.equal({}.polluted, undefined);
});

test('oversize header is dropped before body buffering, and incomplete frames are logged', () => {
  const messages = [], drops = [];
  const decoder = createDecoder((m) => messages.push(m), (r) => drops.push(r));
  const header = Buffer.alloc(4);
  header.writeUInt32BE(MAX + 1);
  decoder.write(header);
  decoder.write(encode({ type: 'heartbeat' }));
  assert.deepEqual(messages, []);
  assert.deepEqual(drops, ['oversize']);
  const truncated = createDecoder(() => assert.fail('unexpected message'), (r) => drops.push(r));
  truncated.write(encode({ type: 'heartbeat' }).subarray(0, 6));
  truncated.end();
  assert.deepEqual(drops, ['oversize', 'truncated']);
  assert.throws(() => encode({ type: 'desktop_type', target: 'x', text: 'a'.repeat(MAX) }), /too large/);
});

test('tag replaces guest identity from the socket map', () => {
  const map = new Map([['pod-one', { call_id: 'real', scope: 'scope', desktop_id: 'one' }]]);
  assert.deepEqual(tag({ type: 'heartbeat', call_id: 'other', scope: 'other', desktop_id: 'other' }, 'pod-one', map),
    { type: 'heartbeat', call_id: 'real', scope: 'scope', desktop_id: 'one' });
  assert.throws(() => tag({ type: 'heartbeat' }, 'pod-two', map), /unknown desktop socket/);
});

test('desktop messages carry action ids, host grants and untrusted result bytes', () => {
  const sent = [];
  const decoder = createDecoder((m) => sent.push(m));
  decoder.write(encode({ type: 'desktop_open', action_id: 'a1', url: 'https://example.test/x', hosts: ['https://example.test'] }));
  decoder.write(encode({ type: 'action-result', action_id: 'a1', ok: true, content: 'page text' }));
  assert.equal(sent[0].action_id, 'a1');
  assert.deepEqual(sent[0].hosts, ['https://example.test']);
  assert.equal(sent[1].content, 'page text');
  decoder.write(encode({ type: 'action-content', action_id: 'a2', index: 0, chunk: 'aGVsbG8=' }));
  assert.equal(sent[2].chunk, 'aGVsbG8=');
  assert.throws(() => encode({ type: 'desktop_open', url: 'https://example.test', hosts: ['file:///tmp/x'] }), /invalid protocol/);
});

test('every desktop_* action accepts hosts (and refuses a bad origin)', () => {
  const h = ['https://example.test'];
  const all = [{ type: 'desktop_click', target: 'a' }, { type: 'desktop_type', target: 'a', text: 'b' }, { type: 'desktop_scroll', dy: 3 },
    { type: 'desktop_screenshot' }, { type: 'desktop_login', profile: 'p' }];
  for (const m of all) {
    const out = [];
    createDecoder((x) => out.push(x)).write(encode({ ...m, hosts: h }));
    assert.deepEqual(out[0].hosts, h, m.type);
    assert.throws(() => encode({ ...m, hosts: ['file:///x'] }), /invalid protocol/, m.type);
    encode(m); // hosts stay optional here; the guest fails closed without them
  }
});

test('profile-attach carries an action_id like every message the runner sends', () => {
  assert.doesNotThrow(() => encode({ type: 'profile-attach', key: 'a2V5', action_id: 'x1' }));
});

test('desktop_login carries an action_id and an optional preview login: one origin, 1 to 8 fields, nothing else', () => {
  const login = { origin: 'https://a.test', fields: [{ target: '#u', value: 'v' }], submit: '#go' };
  const out = [];
  createDecoder((x) => out.push(x)).write(encode({ type: 'desktop_login', profile: 'p', action_id: 'a1', hosts: ['https://a.test'], login }));
  assert.deepEqual(out[0].login, login);
  for (const bad of [{ ...login, origin: 'https://a.test/x' }, { ...login, fields: [] }, { ...login, fields: Array(9).fill({ target: 't', value: 'v' }) },
    { ...login, fields: [{ target: 't', value: 'v', extra: 1 }] }, { ...login, fields: [{ target: 't', value: 5 }] }, { ...login, submit: 5 }, { ...login, extra: 1 }, [], 'x']) {
    assert.throws(() => encode({ type: 'desktop_login', profile: 'p', login: bad }), /invalid protocol/);
  }
});

test('call-config avatar: a short lowercase id is accepted, anything else is dropped', () => {
  const messages = [], drops = [];
  const decoder = createDecoder((m) => messages.push(m), (r) => drops.push(r));
  decoder.write(encode({ type: 'call-config', nonce: 'n', avatar: 'ada1' }));
  decoder.write(raw('{"type":"call-config","nonce":"n","avatar":"Ada"}'));
  decoder.write(raw('{"type":"call-config","nonce":"n","avatar":5}'));
  assert.deepEqual(messages.map((m) => m.avatar), ['ada1']);
  assert.equal(drops.length, 2);
});

test('call-config listen and language: valid values pass, anything else is dropped', () => {
  const messages = [], drops = [];
  const decoder = createDecoder((m) => messages.push(m), (r) => drops.push(r));
  decoder.write(encode({ type: 'call-config', nonce: 'n', listen: 'audio', language: 'en-GB' }));
  for (const extra of ['"listen":"both"', '"listen":5', '"language":"EN"', '"language":"e"', '"language":"en_GB"', `"language":"${'a'.repeat(36)}"`]) {
    decoder.write(raw(`{"type":"call-config","nonce":"n",${extra}}`));
  }
  assert.deepEqual(messages.map((m) => [m.listen, m.language]), [['audio', 'en-GB']]);
  assert.equal(drops.length, 6);
});

test('card view round-trips tagged open/update and refuses missing tags, bad fields, extra fields and oversize', () => {
  const seen = [], drops = [];
  const decoder = createDecoder((m) => seen.push(m), (r) => drops.push(r));
  const openMsg = { type: 'view-open', share_id: 's1', nonce: 'n1', view: 'card', data: card() };
  const updateMsg = { type: 'view-data', share_id: 's1', view: 'card', data: card(
    { project: '😀'.repeat(80), at: '2026-11-19T10:00:00+02:00' },
    { key: 'ABCDEF123456-789', title: '😀'.repeat(120), priority: null, tier: null, stages: { plan: 'queued', code: 'failed', test: 'unknown' } },
  ) };
  decoder.write(encode(openMsg));
  decoder.write(encode(updateMsg));
  assert.deepEqual(seen, [openMsg, updateMsg]);
  assert.deepEqual(drops, []);

  // Legacy untagged board/log updates remain valid; untagged card updates are refused.
  assert.doesNotThrow(() => encode({ type: 'view-data', share_id: 'b', data: board() }));
  assert.doesNotThrow(() => encode({ type: 'view-data', share_id: 'l', data: log() }));
  assert.throws(() => encode({ type: 'view-data', share_id: 's1', data: card() }), /invalid protocol/);

  // Mismatched or bad view tags.
  for (const msg of [
    { type: 'view-open', share_id: 's1', nonce: 'n1', view: 'board', data: card() },
    { type: 'view-open', share_id: 's1', nonce: 'n1', view: 'log', data: card() },
    { type: 'view-open', share_id: 's1', nonce: 'n1', view: 'card', data: board() },
    { type: 'view-open', share_id: 's1', nonce: 'n1', view: 'card', data: log() },
    { type: 'view-data', share_id: 's1', view: 'board', data: card() },
    { type: 'view-data', share_id: 's1', view: 'log', data: card() },
    { type: 'view-data', share_id: 's1', view: 'card', data: board() },
    { type: 'view-data', share_id: 's1', view: 'card', data: log() },
    { type: ['view-data'], share_id: 's1', data: card() },
    { type: 'view-data', share_id: 's1', view: ['card'], data: card() },
    { type: 'view-data', share_id: 's1', view: '', data: card() },
    { type: 'view-data', share_id: 's1', view: null, data: card() },
  ]) assert.throws(() => encode(msg), /invalid protocol/, JSON.stringify(msg.view));

  // Invalid card frame shapes, lengths, enums, timestamp, key and repository_id.
  const without = (obj, k) => { const copy = { ...obj }; delete copy[k]; return copy; };
  for (const bad of [
    card({ extra: 1 }), card({ stale: true }),
    without(card(), 'project'), without(card(), 'repository_id'), without(card(), 'at'), without(card(), 'card'),
    card({ project: 'a'.repeat(81) }), card({ project: 7 }),
    card({ repository_id: 0 }), card({ repository_id: -1 }), card({ repository_id: 1.5 }),
    card({ repository_id: '2' }), card({ repository_id: null }), card({ repository_id: Number.MAX_SAFE_INTEGER + 1 }),
    card({ at: '2026-11-19' }), card({ at: 'Tue, 19 Nov 2026 00:00:00 GMT' }),
    card({ at: 'not-a-date' }), card({ at: '2026-13-01T00:00:00Z' }), card({ at: '2026-02-30T00:00:00Z' }), card({ at: '' }), card({ at: 123 }),
    card({}, { description: 'MEMBER-ONLY' }),
    card({}, { key: 'fct-12' }), card({}, { key: 'FCT12' }), card({}, { key: 'A-1' }),
    card({}, { key: 'FCT-12 ' }), card({}, { key: 'ABCDEFGHIJKLM-123' }), card({}, { key: '' }),
    card({}, { title: 'a'.repeat(121) }), card({}, { title: 42 }),
    card({}, { column: 'archived' }), card({}, { priority: 1.5 }), card({}, { priority: '2' }),
    card({}, { tier: 'urgent' }),
    card({}, { stages: { plan: 'done', code: 'none' } }),
    card({}, { stages: { plan: 'done', code: 'none', test: 'none', deploy: 'done' } }),
    card({}, { stages: { plan: 'pending', code: 'none', test: 'none' } }),
  ]) {
    assert.throws(() => encode({ type: 'view-open', share_id: 's1', nonce: 'n1', view: 'card', data: bad }), /invalid protocol/);
    assert.throws(() => encode({ type: 'view-data', share_id: 's1', view: 'card', data: bad }), /invalid protocol/);
  }

  // Prototype pollution and 64 KiB wire limit.
  decoder.write(raw(JSON.stringify({ type: 'view-open', share_id: 's1', nonce: 'n1', view: 'card', data: card() }).replace('"project"', '"__proto__":{},"project"')));
  assert.deepEqual(drops, ['wrong-schema-or-unknown-type']);
  assert.throws(() => encode({ type: 'view-open', share_id: 's'.repeat(MAX), nonce: 'n1', view: 'card', data: card() }), /too large/);
});
