'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const KEEP_MS = 30 * 86400000;
const CALL_MS = 3600000;
const MAX_BYTES = 256 * 1024;
const MAX_RECORDS = 4096;
const MAX_OUTCOMES = 100;

function createMeetings({ dir, now = Date.now }) {
  const file = (id) => path.join(dir, id + '.json');
  const expired = (record) => now() >= (record.endedAt ?? record.startedAt + CALL_MS) + KEEP_MS;
  const locks = new Map();
  let catalog;
  const summary = ({ id, projectId, startedAt, endedAt, state }) => ({ id, projectId, startedAt, endedAt, state });

  function ids() {
    try { return fs.readdirSync(dir).filter((name) => name.endsWith('.json') && UUID.test(name.slice(0, -5))).map((name) => name.slice(0, -5)); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  }

  function read(id) {
    if (typeof id !== 'string' || !UUID.test(id)) return undefined;
    try {
      if (fs.statSync(file(id)).size > MAX_BYTES) return undefined;
      const value = JSON.parse(fs.readFileSync(file(id), 'utf8'));
      if (value?.id !== id || typeof value.projectId !== 'string' || !Number.isFinite(value.startedAt) ||
          !['active', 'ended', 'interrupted'].includes(value.state) ||
          (value.state !== 'active' && !Number.isFinite(value.endedAt))) return undefined;
      return value;
    } catch (error) {
      if (error instanceof SyntaxError || error.code === 'ENOENT') return undefined;
      throw error;
    }
  }

  function stored(id) {
    const record = read(id);
    return record && !expired(record) ? record : undefined;
  }

  function safe(record) {
    if (!record) return undefined;
    const { pending, ...publicRecord } = record;
    return publicRecord;
  }

  function syncDir() {
    const fd = fs.openSync(dir, 'r');
    try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  }

  function write(record) {
    const json = JSON.stringify(record);
    if (Buffer.byteLength(json) > MAX_BYTES) throw new Error('meeting-record-too-large');
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const scratch = path.join(dir, record.id + '.' + randomUUID() + '.tmp');
    try {
      const fd = fs.openSync(scratch, 'wx', 0o600);
      try { fs.writeFileSync(fd, json); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      fs.renameSync(scratch, file(record.id));
      syncDir();
      catalog?.set(record.id, summary(record));
    } finally {
      fs.rmSync(scratch, { force: true });
    }
  }

  function prune() {
    let changed = false;
    for (const id of ids()) {
      if (locks.has(id)) continue;
      const record = read(id);
      if (record && !expired(record)) continue;
      fs.rmSync(file(id), { force: true });
      catalog?.delete(id);
      changed = true;
    }
    if (changed) syncDir();
  }

  function start(id, projectId) {
    if (typeof id !== 'string' || !UUID.test(id) || typeof projectId !== 'string' || !projectId || stored(id)) {
      throw new Error('invalid-meeting');
    }
    if (ids().length >= MAX_RECORDS) {
      prune();
      if (ids().length >= MAX_RECORDS) throw new Error('meeting-store-full');
    }
    write({ id, projectId, state: 'active', startedAt: now(), endedAt: null });
  }

  function finish(id, outcomes = []) {
    const record = stored(id);
    if (record?.state === 'active') {
      write({ ...record, state: 'ended', endedAt: now(), outcomes: copyOutcomes(outcomes) });
    }
  }

  function recent(projectId) {
    catalog ??= new Map(ids().map(stored).filter(Boolean).map((record) => [record.id, summary(record)]));
    return [...catalog.values()].filter((record) => record.projectId === projectId && !expired(record))
      .sort((a, b) => b.startedAt - a.startedAt || a.id.localeCompare(b.id)).slice(0, 20);
  }

  function locked(id, fn) {
    const result = Promise.resolve(locks.get(id)).catch(() => {}).then(fn);
    locks.set(id, result);
    return result.finally(() => { if (locks.get(id) === result) locks.delete(id); });
  }

  const matches = (a, b) => a.setId === b.setId && a.hash === b.hash;
  function approve(id, snapshot, audit) {
    return locked(id, async () => {
      const record = stored(id);
      if (!record || record.state === 'active') return false;
      if (record.recap) return matches(record.recap, snapshot);
      if (record.pending && !matches(record.pending, snapshot)) return false;
      if (!record.pending) {
        const { setId, hash, markdown, approver } = snapshot;
        if (!UUID.test(setId) || !/^[a-f0-9]{64}$/.test(hash) || typeof markdown !== 'string') return false;
        record.pending = { setId, hash, markdown, approver, outcomes: copyOutcomes(record.outcomes ?? snapshot.outcomes) };
        write(record);
      }
      if (!await audit.has(record, record.pending)) await audit.append(record, record.pending);
      const { pending, ...ended } = record;
      write({ ...ended, recap: pending });
      return true;
    });
  }

  async function recover(hasApproval) {
    if (fs.existsSync(dir)) {
      const scratchName = /^[0-9a-f-]{36}\.[0-9a-f-]{36}\.tmp$/;
      const scratch = fs.readdirSync(dir).filter((name) => scratchName.test(name));
      for (const name of scratch) fs.rmSync(path.join(dir, name), { force: true });
      if (scratch.length) syncDir();
    }
    for (const id of ids()) {
      const record = stored(id);
      if (!record) continue;
      if (record.state === 'active') {
        write({ ...record, state: 'interrupted', endedAt: Math.min(now(), record.startedAt + CALL_MS) });
      } else if (record.pending) {
        const { pending, ...ended } = record;
        let has;
        try { has = await hasApproval(record, pending); } catch { continue; }
        write(has ? { ...ended, recap: pending } : ended);
      }
    }
    prune();
  }

  function remove(id) {
    return locked(id, () => {
      const record = stored(id);
      if (!record || record.state === 'active') return false;
      fs.unlinkSync(file(id));
      catalog?.delete(id);
      syncDir();
      return true;
    });
  }

  return { start, finish, get: (id) => safe(stored(id)), recent, approve, recover, remove, prune };
}

function copyOutcomes(outcomes = []) {
  return outcomes.slice(0, MAX_OUTCOMES).filter(({ kind, id, state }) =>
    ['action', 'share', 'investigation'].includes(kind) && typeof id === 'string' && /^[\w-]{1,64}$/.test(id) &&
    typeof state === 'string' && /^[a-z-]{1,24}$/.test(state)).map(({ kind, id, state }) => ({ kind, id, state }));
}

function meetingMember(scope, id, email) {
  const members = scope?.meeting_workspaces?.members;
  return typeof email === 'string' && !!members && Object.hasOwn(members, id) && members[id].includes(email.toLowerCase());
}

// the one list the page and the agents' tool share: at most 20, an active record only while its call is live
function listMeetings(meetings, projectId, liveState) {
  const list = meetings.recent(projectId).filter((record) => record.state !== 'active' || liveState(record.id));
  return {
    meetings: list.map((record) => ({ id: record.id,
      state: record.state === 'active' ? liveState(record.id)?.state ?? 'joining' : record.state,
      started_at: new Date(record.startedAt).toISOString(), ended_at: record.endedAt === null ? null : new Date(record.endedAt).toISOString(),
    })),
    activeId: list.find((record) => record.state === 'active')?.id ?? null,
  };
}

module.exports = { createMeetings, meetingMember, listMeetings, UUID, KEEP_MS };
