'use strict';

const crypto = require('node:crypto');
const { hashPayload } = require('@rfactory/core/src/actions/allowlist.js');

const PROPOSAL_MS = 10 * 60 * 1000;
const SHARE_MS = 30 * 60 * 1000;
const REFRESH_MS = 30 * 1000;
const LOG_REFRESH_MS = 5 * 1000;
const reply = (status, text, share) => ({ status, text, ...(share ? { share } : {}) });

function createShareManager({ board, source, rebind, record, redactor, clock = Date, scope, approvers, enabled }) {
  const now = () => clock.now();
  const setTimer = (fn, ms) => (clock.setTimeout || setTimeout).call(clock, fn, ms);
  const clearTimer = (timer) => { if (timer) (clock.clearTimeout || clearTimeout).call(clock, timer); };
  const safe = (value) => redactor.logSafe(value);
  const listeners = new Set();
  const closing = new Set();
  const history = [];
  let pending;
  let revision = 0;
  let successor;
  const lookups = new WeakMap();
  function setPending(entry) {
    pending = entry;
    revision++;
  }
  let active;
  let generation;
  let projectId;
  let desktop;
  let callTarget;
  let offEvent;
  let recovered = false;

  function metadata(row) {
    if (row.view !== 'card') return safe(row);
    // Project is already redacted and bounded. Redacting a clipped placeholder
    // again can expand it and change the approved identity.
    const { project, approval_text, ...rest } = row;
    return { ...safe(rest), project, ...(approval_text ? { approval_text: approvalText(row) } : {}) };
  }

  function emit(type, entry, extra = {}) {
    const share = metadata({ ...entry.payload, hash: entry.hash, state: entry.state,
      ...(entry.project_id ? { project_id: entry.project_id } : {}), ...extra });
    for (const fn of listeners) { try { fn({ type, share, generation: entry.generation }); } catch { /* A closed subscriber cannot interrupt sharing. */ } }
  }

  function appendMetadata(item) {
    if (item.view !== 'card') return record.append(item);
    const display = { project: item.project };
    if (item.approval_text) display.approval_text = item.approval_text;
    return record.append(item, display);
  }

  async function write(entry, state, extra = {}) {
    if (state !== 'proposed') entry.state = state;
    const item = metadata({ kind: 'share', ...entry.payload, hash: entry.hash, state,
      ...(entry.project_id ? { project_id: entry.project_id } : {}), ...extra });
    await appendMetadata(item);
    history.push(item);
    if (state === 'proposed' && pending === entry) entry.state = state;
    if (entry.state === state) emit('share-updated', entry, extra);
  }

  function valid(entry, token) {
    return entry.token === token && entry.generation === generation && active === entry && desktop === entry.desktop;
  }

  async function authorizeCard(target, repositoryId) {
    if (!Number.isSafeInteger(repositoryId) || repositoryId < 1) throw new Error('card unavailable');
    if (!target) {
      if (repositoryId !== scope.source?.repository_id) throw new Error('card unavailable');
      return;
    }
    if (!target.repositoryIds.includes(repositoryId)) throw new Error('card unavailable');
    const binding = await rebind(target.binding.projectId);
    if (binding?.projectId !== target.binding.projectId || !binding.repositories.some((r) => r.id === repositoryId)) throw new Error('card unavailable');
  }

  async function frameFor(entry, token) {
    if (entry.payload.view === 'card') {
      const { card_key, repository_id, project } = entry.payload;
      const frame = await entry.source.cardView(card_key, repository_id, project);
      if (!valid(entry, token)) return;
      await authorizeCard(entry.target, repository_id);
      if (frame?.card?.key !== card_key || frame.repository_id !== repository_id || frame.project !== project) throw new Error('card unavailable');
      return frame;
    }
    if (entry.payload.view !== 'log') return (entry.board || board)();
    const next = await entry.provider();
    if (next?.error) return next;
    if (!Array.isArray(next?.lines) || !next.lines.every((line) => typeof line === 'string')) throw new Error('invalid log lines');
    entry.rawLines.push(...next.lines);
    // A block or either delimiter can cross the eviction boundary.
    const dropped = entry.rawLines.slice(0, -400);
    if (dropped.length) {
      const spansOut = [];
      redactor.logSafeWindow(entry.rawLines, { pemOpen: entry.pemOpen, partialMarker: entry.partialMarker,
        pemExact: entry.pemExact, sticky: entry.sticky, spansOut });
      const state = redactor.pemSpans(dropped.join('\n'), entry.pemOpen, entry.partialMarker, true, entry.pemExact);
      entry.pemOpen = state.openLabel;
      entry.partialMarker = state.partialMarker;
      entry.pemExact = state.exact;
      entry.sticky = spansOut.slice(-400);
    }
    entry.rawLines = entry.rawLines.slice(-400);
    const options = { pemOpen: entry.pemOpen, partialMarker: entry.partialMarker, pemExact: entry.pemExact };
    if (entry.sticky) {
      options.sticky = entry.sticky;
      options.spansOut = [];
    }
    const masked = redactor.logSafeWindow(entry.rawLines, options);
    if (options.spansOut) entry.sticky = options.spansOut;
    let lines = masked.slice(-200).map((line) => Array.from(line).slice(0, 400).join(''));
    const data = { repo: next.repo, sha: next.sha, at: next.at, lines };
    while (lines.length && Buffer.byteLength(JSON.stringify(data)) > 48 * 1024) {
      lines = lines.slice(1);
      data.lines = lines;
    }
    return data;
  }

  async function expire(entry, decision) {
    if (!['pending', 'proposed'].includes(entry.state)) return;
    clearTimer(entry.proposalTimer);
    if (pending === entry) setPending(undefined);
    await write(entry, 'expired', decision);
  }

  async function cleanup(entry) {
    if (!entry.opened) return true; // nothing was sent to the desktop: nothing to stop or close (review P1)
    try { await entry.desktop.stopShare(entry.payload.id); } catch { /* Closing the viewer also ends capture. */ }
    let closed;
    try { closed = await entry.desktop.closeView(entry.payload.id); } catch { closed = 'timeout'; }
    if (closed !== 'closed') {
      try { closed = await entry.desktop.closeView(entry.payload.id); } catch { closed = 'timeout'; }
    }
    if (closed !== 'closed') {
      try { await entry.desktop.destroy('close-timeout'); } catch { /* The failed close is still recorded. */ }
      return false;
    }
    return true;
  }

  function stopEntry(entry, reason = 'stopped', failed = false, decision) {
    if (entry.stopPromise) return entry.stopPromise;
    entry.token++;
    clearTimer(entry.proposalTimer);
    clearTimer(entry.lifeTimer);
    clearTimer(entry.refreshTimer);
    entry.frame = undefined;
    entry.state = 'stopping';
    entry.stopPromise = Promise.resolve().then(async () => {
      try {
        const closed = await cleanup(entry);
        const recording = write(entry, closed && !failed ? 'stopped' : 'failed', { reason, ...(closed ? {} : { close: 'timeout' }), ...decision });
        if (decision) entry.stopRecorded = recording.then(() => true, () => false);
        else await recording;
        return closed;
      } finally {
        closing.delete(entry.stopPromise);
        if (active === entry) active = undefined;
        if (successor === entry) successor = undefined;
      }
    });
    closing.add(entry.stopPromise);
    emit('share-updated', entry);
    return entry.stopPromise;
  }

  function scheduleRefresh(entry, token) {
    entry.refreshTimer = setTimer(async () => {
      if (!valid(entry, token) || entry.state !== 'running') return;
      try {
        const data = await frameFor(entry, token);
        if (!valid(entry, token) || entry.state !== 'running') return;
        if (data?.error) throw new Error(data.error);
        await entry.desktop.updateView(entry.payload.id, data);
        if (!valid(entry, token) || entry.state !== 'running') return;
        entry.frame = data;
        emit('share-updated', entry);
      } catch {
        if (!valid(entry, token) || entry.state !== 'running') return;
        if (entry.payload.view === 'card') {
          await stopEntry(entry, 'card unavailable', true);
          emit('share-unavailable', entry, { reason: 'card unavailable' });
          return;
        }
        // the last frame as it was, stale as its own flag: the guest's exact board schema refuses any extra key in data
        try { await entry.desktop.updateView(entry.payload.id, entry.frame, { stale: true }); }
        catch { /* The last frame remains visible. */ }
        if (!valid(entry, token) || entry.state !== 'running') return;
        emit('share-updated', entry, { stale: true, as_of: entry.frame?.at });
      }
      if (valid(entry, token) && entry.state === 'running') scheduleRefresh(entry, token);
    }, entry.payload.view === 'log' ? LOG_REFRESH_MS : REFRESH_MS);
    entry.refreshTimer.unref?.();
  }

  async function start(entry) {
    const token = entry.token;
    try {
      await write(entry, 'starting', { approved_by: entry.approved_by });
      if (!valid(entry, token)) return;
      let data;
      try { data = await frameFor(entry, token); }
      catch (error) { if (!entry.initial) throw error; data = { error: 'unavailable' }; }
      // a log view opens even when its first read fails: an empty stale frame, retried by the refresh loop
      if (data?.error && entry.initial) data = { ...entry.initial, at: new Date(now()).toISOString(), lines: [], stale: true };
      if (!valid(entry, token)) return;
      if (data?.error) throw new Error(data.error === 'too-large' ? 'the board is too large' : data.error);
      entry.opened = true; // from here a stop must close the view (set before the send: a stop during it still closes)
      await entry.desktop.openView(entry.payload.id, entry.nonce, data, entry.payload.view);
      if (!valid(entry, token)) return; // stopEntry owns the cleanup: closing twice timed out on the real guest (review P1)
      await entry.desktop.startShare(entry.payload.id, entry.nonce);
      if (!valid(entry, token)) return;
      entry.frame = data;
      await write(entry, 'running', { approved_by: entry.approved_by });
      if (!valid(entry, token)) return;
      clearTimer(entry.proposalTimer);
      entry.lifeTimer = setTimer(() => { stopEntry(entry, 'lifetime').catch(() => {}); }, SHARE_MS);
      entry.lifeTimer.unref?.();
      scheduleRefresh(entry, token);
    } catch (error) {
      if (!valid(entry, token)) return; // a stop already cleaned up
      const reason = entry.payload.view === 'card' ? 'card unavailable' : safe(error?.message || 'unavailable');
      await stopEntry(entry, reason, true);
      emit('share-unavailable', entry, { reason });
    }
  }

  const describeCard = (p) => `CFactory card ${p.card_key} in ${p.project} (repository #${p.repository_id})`;
  function approvalText(p) {
    return p.view === 'card' ? `Share live ${describeCard(p)}, refreshed every 30 seconds.`
      : `Share the live CFactory board of ${p.project}, refreshed every 30 seconds.`;
  }

  function invalidateCard(slot) {
    lookups.delete(slot);
    if (pending?.slot === slot && pending?.payload.view === 'card') expire(pending).catch(() => {});
  }

  async function request(requested, speaker) {
    const card = requested?.view === 'card';
    if (card && scope.card_shares_enabled !== true) return reply(403, 'Card sharing is turned off here.');
    if (!enabled || !scope.shares_enabled) return reply(403, 'Sharing is turned off here.');
    const what = card ? 'a card' : 'the board';
    if (generation === undefined) return reply(409, `I can't share ${what} right now: no call right now.`);
    if (!desktop) return reply(409, `I can't share ${what} right now: no desktop for this call.`);
    if (active?.payload.view === 'log') return reply(409, 'Stop the log share first.');
    if (successor) return reply(409, 'A share approval is in progress.');
    const call = generation, device = desktop, target = callTarget;
    const superseded = () => ({ ...reply(409, 'The share request has changed.'), superseded: true });
    const slot = card && requested.slot;
    const read = {};
    if (slot) lookups.set(slot, read);
    const expired = pending && now() >= Date.parse(pending.payload.expires_at) ? expire(pending) : null;
    let observed = revision;
    const current = () => call === generation && device === desktop && observed === revision &&
      (!slot || lookups.get(slot) === read) && !successor && active?.payload.view !== 'log';
    const reader = target ? target.view : source;
    let identity;
    try {
      if (expired) {
        await expired;
        if (!current()) return superseded();
      }
      if (pending && !(card && pending.payload.view === 'card' && pending.payload.card_key !== requested.card_key)) {
        return reply(409, 'A share is already waiting for approval.');
      }
      if (card) {
        const key = requested.card_key;
        const candidate = await reader.resolveShareCard(key);
        if (!current()) return superseded();
        if (candidate?.card_key !== key) throw new Error('card unavailable');
        const id = candidate.repository_id;
        await authorizeCard(target, id);
        if (!current()) return superseded();
        identity = { repository_id: id, card_key: key };
        if (pending) {
          const replaced = expire(pending);
          observed = revision;
          await replaced;
          if (!current()) return superseded();
        }
      }
    } catch {
      return current() ? reply(409, `I can't share ${what} right now: unavailable.`) : superseded();
    } finally { if (slot && lookups.get(slot) === read) lookups.delete(slot); }
    const proposed_at = new Date(now()).toISOString();
    const name = safe(target ? target.binding.name : scope.project || scope.name);
    const project = card ? Array.from(name).slice(0, 80).join('') : name;
    const payload = Object.freeze({ id: crypto.randomUUID(), view: card ? 'card' : 'board', project, proposed_by: safe(String(speaker || 'Unknown')),
      ...(target ? { project_id: target.binding.projectId, ...(card ? {} : { repository_ids: target.repositoryIds }) }
        : card && projectId ? { project_id: projectId } : {}),
      ...identity, proposed_at, expires_at: new Date(now() + PROPOSAL_MS).toISOString() });
    const entry = { payload, hash: hashPayload(payload), generation, desktop, state: 'pending', token: 0,
      ...(!target && projectId ? { project_id: projectId } : {}), nonce: crypto.randomUUID(),
      ...(card ? { target, source: reader, slot: requested.slot } : target ? { board: () => target.view.boardView() } : {}) };
    setPending(entry);
    const approval_text = approvalText(payload);
    try { await write(entry, 'proposed', { approval_text }); }
    catch { if (pending === entry) setPending(undefined); return reply(500, 'The share could not be recorded.'); }
    if (pending !== entry || generation !== entry.generation) return superseded();
    if (!desktop || desktop !== entry.desktop || active?.payload.view === 'log') {
      await expire(entry);
      return reply(409, 'The share is unavailable.');
    }
    entry.proposalTimer = setTimer(() => {
      if (pending === entry) expire(entry).catch(() => {});
      else if (['approved', 'starting'].includes(entry.state)) stopEntry(entry, 'expired').catch(() => {});
    }, Math.max(0, Date.parse(payload.expires_at) - now()));
    entry.proposalTimer.unref?.();
    emit('share-pending', entry, { approval_text });
    return reply(202, `I'd like to share ${card ? describeCard(payload) : 'the CFactory board'}. Approve it on the RFactory page.`, metadata({ ...payload, hash: entry.hash }));
  }

  async function approve(id, email, hash, source = 'page') {
    if (!recovered) return reply(503, 'Shares are recovering.');
    if (!approvers.has(email, 'approver') || !['page', 'cli'].includes(source)) return reply(403, 'Forbidden.');
    const entry = pending;
    if (!entry || entry.payload.id !== id || entry.hash !== hash || entry.state !== 'proposed') return reply(409, 'This share is no longer pending.');
    if (active?.payload.view === 'log') return reply(409, 'Stop the log share first.');
    if (now() >= Date.parse(entry.payload.expires_at) || entry.generation !== generation || desktop !== entry.desktop) {
      await expire(entry); return reply(409, 'This share has expired.');
    }
    if (successor) return reply(409, 'A share approval is in progress.');
    // Claim synchronously so concurrent approvals cannot start twice.
    setPending(undefined);
    entry.state = 'starting';
    entry.approved_by = String(email).trim().toLowerCase();
    const old = active;
    successor = entry;
    const token = ++entry.token;
    try { await write(entry, 'approved', { approved_by: entry.approved_by, decision: 'approve', source }); }
    catch { await stopEntry(entry, 'record-failed'); return reply(500, 'The share could not be recorded.'); }
    const claimed = () => successor === entry && generation === entry.generation && entry.token === token && desktop === entry.desktop;
    if (!claimed()) return reply(409, 'The share was stopped.');
    const target = entry.payload.view === 'card' ? describeCard(entry.payload) : 'the board';
    if (old && !await stopEntry(old, 'replacement')) {
      await stopEntry(entry, 'close-timeout');
      return reply(409, `I can't share ${target} right now: the previous viewer did not close.`);
    }
    if (!claimed()) return reply(409, 'The call has ended.');
    successor = undefined;
    active = entry;
    void start(entry);
    return reply(200, `Approved the request to share ${target}.`);
  }

  async function reject(id, email, hash, source = 'page') {
    if (!recovered) return reply(503, 'Shares are recovering.');
    if (!approvers.has(email, 'approver') || !['page', 'cli'].includes(source)) return reply(403, 'Forbidden.');
    const entry = pending;
    if (!entry || entry.payload.id !== id || entry.hash !== hash || entry.state !== 'proposed') return reply(409, 'This share is no longer pending.');
    if (now() >= Date.parse(entry.payload.expires_at) || entry.generation !== generation) {
      await expire(entry);
      return reply(409, 'This share has expired.');
    }
    setPending(undefined);
    clearTimer(entry.proposalTimer);
    try { await write(entry, 'rejected', { rejected_by: String(email).trim().toLowerCase(), decision: 'reject', source }); }
    catch { return reply(500, 'The rejection could not be recorded.'); }
    return reply(200, 'Share rejected.');
  }

  async function openFor(owner, { view, provider, title, initial, generation: wanted, target, projectId }) {
    if (view !== 'log' || typeof provider !== 'function') return reply(400, 'Invalid log share.');
    if (!recovered || !desktop || generation === undefined) return reply(409, 'No desktop for this call.');
    if (wanted !== undefined && wanted !== generation) return reply(409, 'That call has ended.');
    if (!approvers.has(owner, 'approver')) return reply(403, 'Forbidden.');
    if (successor) return reply(409, 'A share approval is in progress.');
    if (active) return reply(409, `Stop the ${active.payload.view} share first.`);
    const entry = { payload: Object.freeze({ id: crypto.randomUUID(), view, title: safe(String(title || 'Investigation log')),
      proposed_by: safe(String(owner)),
      ...(target ? { project_id: target.project_id, repository_id: target.repository_id } : {}), proposed_at: new Date(now()).toISOString() }),
      hash: '', generation, ...(!target && projectId ? { project_id: projectId } : {}), desktop,
      state: 'starting', token: 1, nonce: crypto.randomUUID(), provider, initial, rawLines: [], pemOpen: null };
    active = entry; // claim the desktop before the first await
    entry.approved_by = String(owner).toLowerCase();
    try { await write(entry, 'approved', { approved_by: entry.approved_by }); }
    catch { await stopEntry(entry, 'record-failed'); return reply(500, 'The share could not be recorded.'); }
    if (!valid(entry, 1)) return reply(409, 'The share was stopped.');
    void start(entry);
    return reply(200, 'Sharing the investigation log.', { ...entry.payload });
  }

  // ends one share by its id; a pending proposal and any other share are left alone
  async function close(id) { if (active?.payload.id === id) await stopEntry(active, 'investigation-ended'); }

  // id (project deployments): Stop ends only the entry its page showed
  async function stop(email, id, source = 'page') {
    if (!approvers.has(email, 'member') || !['page', 'cli'].includes(source)) return reply(403, 'Forbidden.');
    const named = (entry) => entry && (id === undefined || entry.payload.id === id);
    if (id !== undefined && ![pending, active, successor].some(named)) return reply(409, 'This share is no longer active.');
    revision++;
    const targets = named(active) || named(successor) ? [successor, active].filter(Boolean) : [];
    const fresh = targets.filter((entry) => !entry.stopPromise); // a stop already under way keeps its own record
    if (targets.length && !fresh.length && !named(pending)) return reply(409, 'The share is already stopping.');
    const decision = { decision: 'stop', source, stopped_by: String(email).trim().toLowerCase() };
    const expiry = named(pending) ? expire(pending, decision).then(() => true, () => false) : true;
    // Cleanup starts now for every target; the record is checked afterwards and reported separately.
    const closed = !(await Promise.all(targets.map((entry) => stopEntry(entry, 'manual', false, decision)))).includes(false);
    const outcome = closed ? 'Stopped sharing.' : 'The share viewer did not close.';
    const recorded = [await expiry, ...await Promise.all(fresh.map((entry) => entry.stopRecorded))];
    if (recorded.includes(false)) return reply(500, outcome + ' The stop could not be recorded.');
    if (!closed) return reply(500, outcome);
    return reply(200, 'Stopped sharing.');
  }

  function list(includeExpired = false) {
    const displayed = active || successor;
    // the successor carries its project like pending and running do: the decision guard binds a Stop to it (#26)
    return { ...(includeExpired && successor ? { active: [{ ...successor.payload, ...(successor.project_id ? { project_id: successor.project_id } : {}) }] } : {}), pending: pending && (includeExpired || (pending.state === 'proposed' && now() < Date.parse(pending.payload.expires_at))) // includeExpired is the decision guard's lookup: it also sees a proposal still being recorded
      ? [metadata({ ...pending.payload, hash: pending.hash, state: pending.state,
        approval_text: approvalText(pending.payload),
        ...(pending.project_id ? { project_id: pending.project_id } : {}) })] : [],
    running: displayed ? metadata({ ...displayed.payload, state: displayed.state,
      ...(displayed.project_id ? { project_id: displayed.project_id } : {}) }) : null, history: history.map(metadata) };
  }

  async function endCall() {
    const oldPending = pending;
    setPending(undefined);
    generation = undefined;
    projectId = undefined;
    desktop = undefined;
    callTarget = undefined;
    offEvent?.(); offEvent = undefined;
    const expiry = oldPending && expire(oldPending);
    if (successor) stopEntry(successor, 'call-ended');
    if (active) stopEntry(active, 'call-ended');
    await Promise.all([expiry, ...closing]);
  }

  async function startCall(nextGeneration, options = {}) {
    const ending = endCall(); // its synchronous part clears the old call before the new one is set (review P3)
    generation = nextGeneration;
    projectId = options.projectId;
    desktop = options.desktop;
    callTarget = options.binding ? { binding: { ...options.binding }, repositoryIds: Object.freeze(options.binding.repositories.map((r) => r.id)), view: options.view } : undefined;
    if (desktop) offEvent = desktop.onEvent((event) => {
      if (event.type === 'desktop-gone') {
        desktop = undefined;
        if (pending) expire(pending).catch(() => {});
        if (successor) stopEntry(successor, event.type).catch(() => {});
      }
      if (active && (event.shareId === active.payload.id || event.type === 'desktop-gone')) {
        stopEntry(active, event.type).catch(() => {});
      }
    });
    await ending;
  }

  async function recover() {
    for (const item of record.unfinishedShares()) {
      const stopped = safe({ ...item, state: 'stopped', reason: 'restart' });
      if (stopped.view === 'card' && typeof stopped.project === 'string') {
        stopped.project = Array.from(stopped.project).slice(0, 80).join('');
        if (stopped.approval_text) stopped.approval_text = approvalText(stopped);
      }
      await appendMetadata(stopped);
      history.push(stopped);
    }
    recovered = true;
  }

  return { request, invalidateCard, approve, reject, openFor, close, stop, list, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    startCall, endCall, recover };
}

module.exports = { createShareManager };
