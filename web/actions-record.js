'use strict';
const fs = require('node:fs');
const path = require('node:path');

const FILE = /^(\d{4}-\d{2}-\d{2})\.jsonl$/;
const DAY = 86400000;
const RETAIN_DAYS = 90;

// Append-only daily JSONL of action state changes. Never rewrites or deletes inside a day's file.
function createRecord({ dir, clock = Date, redactor, io = fs.promises }) {
  const now = () => (typeof clock.now === 'function' ? clock.now() : Date.now());
  const today = () => new Date(now()).toISOString().slice(0, 10);
  let durableDailyFile;
  let queue = Promise.resolve(); // appends run in call order

  function append(entry, cardDisplay) {
    const row = redactor.logSafe({ ...entry, at: new Date(now()).toISOString() });
    // Only the share manager supplies these server-formatted fields, separately
    // from the record. Redacting a frozen, clipped label again changes consent.
    if (row.kind === 'share' && row.view === 'card' && cardDisplay) {
      row.project = cardDisplay.project;
      if (cardDisplay.approval_text) row.approval_text = cardDisplay.approval_text;
    }
    const line = `${JSON.stringify(row)}\n`;
    const file = path.join(dir, `${today()}.jsonl`);
    const run = async () => {
      await io.mkdir(dir, { recursive: true });
      const fh = await io.open(file, 'a+', 0o600);
      try {
        const { size } = await fh.stat();
        if (size) {
          const last = Buffer.alloc(1);
          await fh.read(last, 0, 1, size - 1);
          if (last[0] !== 10) await fh.appendFile('\n');
        } else durableDailyFile = undefined;
        await fh.appendFile(line);
        await fh.sync();
        if (durableDailyFile !== file) {
          const directory = await io.open(dir, 'r');
          try { await directory.sync(); } finally { await directory.close(); }
          durableDailyFile = file;
        }
      } finally { await fh.close(); }
    };
    const result = queue.then(run);
    queue = result.catch(() => {});
    return result;
  }

  function files(strict = false) {
    try { return fs.readdirSync(dir).filter((f) => FILE.test(f)).sort(); } catch (error) {
      if (strict && error.code !== 'ENOENT') throw error;
      return [];
    }
  }

  function prune() {
    const cutoff = Date.parse(today()) - RETAIN_DAYS * DAY;
    for (const f of files()) {
      if (Date.parse(f.slice(0, 10)) < cutoff) fs.rmSync(path.join(dir, f), { force: true });
    }
  }

  function lastEntries(kind) {
    const last = new Map();
    for (const f of files(kind !== undefined)) {
      for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
        if (!line) continue;
        let e;
        try { e = JSON.parse(line); } catch { continue; } // incomplete final line
        if (e && e.id !== undefined && (kind === undefined || e.kind === kind)) last.set(e.id, e);
      }
    }
    return [...last.values()];
  }

  // shortcut: reads the whole day file, stream it when a day passes a few MB
  async function readDay(day, after = 0) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('bad-day');
    let text;
    try { text = await fs.promises.readFile(path.join(dir, `${day}.jsonl`), 'utf8'); } catch (e) {
      if (e.code === 'ENOENT') return [];
      throw e;
    }
    const out = [];
    text.split('\n').forEach((raw, i) => {
      const line = i + 1;
      if (line <= after || !raw) return;
      try { out.push({ line, entry: JSON.parse(raw) }); } catch { /* incomplete last line */ }
    });
    return out;
  }

  function unfinished() { return lastEntries().filter((e) => !e.kind && e.state === 'executing'); }
  function unfinishedShares() { return lastEntries().filter((e) => e.kind === 'share' && ['starting', 'running'].includes(e.state)); }
  // 'investigate': rows written before the audit kind was put after the payload's own kind
  function unfinishedInvestigations() { return lastEntries().filter((e) => ['investigation', 'investigate'].includes(e.kind) &&
    ['starting', 'running', 'stopping', 'uncertain'].includes(e.state)); }

  return { append, prune, readDay, unfinished, unfinishedShares, unfinishedInvestigations,
    confluencePublications: () => lastEntries('confluence-publication'),
    notePublications: () => lastEntries('notes-publication'),
    // null: a retained notes row with no meeting; undefined: no notes row (unknown or pruned).
    meetingsForNotes: () => new Map(lastEntries('notes').map(entry => [entry.id, entry.meeting_id ?? null])),
    meetingForNote: (setId) => { const entry = lastEntries('notes').find((e) => e.id === setId); return entry && (entry.meeting_id ?? null); },
    meetingApproval: (meeting, pending) => lastEntries('notes').some((entry) => entry.state === 'approved' &&
      entry.meeting_id === meeting.id && entry.project_id === meeting.projectId &&
      entry.id === pending.setId && entry.hash === pending.hash) };
}

module.exports = { createRecord };
