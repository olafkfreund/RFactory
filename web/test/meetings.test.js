'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createMeetings, KEEP_MS } = require('../meetings');

const epoch = 1700000000000;
const snapshot = { setId: randomUUID(), hash: 'a'.repeat(64), markdown: 'Approved decision', outcomes: [] };

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-meetings-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let now = epoch;
  const open = () => createMeetings({ dir, now: () => now });
  return { dir, open, time: (value) => { now = value; } };
}

test('restart marks a call interrupted and bounds expiry by the call limit', async (t) => {
  const f = fixture(t);
  const id = randomUUID();
  f.open().start(id, 'a');
  f.time(epoch + 7200000);
  const store = f.open();
  await store.recover(() => false);
  assert.equal(store.get(id).state, 'interrupted');
  assert.equal(store.get(id).endedAt, epoch + 3600000);
  f.time(epoch + 3600000 + KEEP_MS);
  assert.equal(store.get(id), undefined);
  store.prune();
  assert.deepEqual(fs.readdirSync(f.dir), []);
});

test('same approval recovers in process and saves once across concurrent retries', async (t) => {
  const f = fixture(t);
  const id = randomUUID();
  const store = f.open();
  store.start(id, 'a');
  store.finish(id);
  let entries = 0;
  const audit = { has: () => entries > 0, append: () => { entries++; throw Error('lost acknowledgement'); } };
  await assert.rejects(store.approve(id, snapshot, audit));
  assert.equal(store.get(id).recap, undefined);
  await Promise.all([store.approve(id, snapshot, audit), store.approve(id, snapshot, audit)]);
  assert.equal(entries, 1);
  assert.equal(f.open().get(id).recap.markdown, snapshot.markdown);
  assert.equal(fs.statSync(path.join(f.dir, id + '.json')).mode & 0o777, 0o600);
  assert.equal(await store.remove(id), true);
  assert.equal(await store.approve(id, snapshot, audit), false);
  assert.equal(f.open().get(id), undefined);
});

test('restart publishes only stages with verifiable audit evidence', async (t) => {
  const f = fixture(t);
  for (const found of [true, false]) {
    const id = randomUUID();
    const store = f.open();
    store.start(id, 'a');
    store.finish(id);
    await assert.rejects(store.approve(id, snapshot, { has: () => false, append: () => { throw Error('failed'); } }));
    const reopened = f.open();
    await reopened.recover((record, pending) => record.id === id && pending.hash === snapshot.hash && found);
    assert.equal(reopened.get(id).recap?.markdown, found ? snapshot.markdown : undefined);
    assert.equal(reopened.get(id).pending, undefined);
  }
});

test('invalid, corrupt and foreign records are excluded', (t) => {
  const f = fixture(t);
  const store = f.open();
  const id = randomUUID();
  store.start(id, 'a');
  const bad = randomUUID();
  fs.writeFileSync(path.join(f.dir, bad + '.json'), '{');
  assert.equal(store.get(bad), undefined);
  assert.equal(store.get('../bad'), undefined);
  assert.deepEqual(store.recent('b'), []);
  assert.deepEqual(store.recent('a').map((r) => r.id), [id]);
});
