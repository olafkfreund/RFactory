'use strict';

const { createHash, randomUUID } = require('node:crypto');

const { notesHash } = require('@rfactory/core/src/notes.js');

const KIND = 'notes-publication';
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const repoId = (id) => typeof id === 'string' && id.length ? id
  : Number.isSafeInteger(id) ? String(id) : null;
const error = (status, text) => ({ status, outcome: 'refused', text });
const FORBIDDEN = error(403, 'Publication is not permitted.');
const MISSING = error(404, 'Not found.');
const STALE = error(409, 'Review a fresh publication preview.');
const RECORD_ERROR = error(500, 'The publication approval could not be recorded.');
const BUSY = error(409, 'A previous publication still prevents a new write for this path.');

const outcomes = {
  succeeded: [200, 'Published.'],
  pending: [202, 'Publication is pending.'],
  conflict: [409, 'A publication conflicts with this path.'],
  refused: [403, 'Publication was refused.'],
  unconfirmed: [202, 'Publication could not be confirmed. Check its status.'],
  'no-write': [409, 'No write was made. Review a fresh publication preview to try again.'],
};

function result(state, link) {
  const outcome = state === 'approved' ? 'pending' : state;
  const [status, text] = outcomes[outcome];
  return { status, outcome, text, ...(link ? { pull_request_url: link } : {}) };
}

function repositoriesOf(project) {
  return (Array.isArray(project?.repositories) ? project.repositories : []).flatMap((repo) => {
    const id = repoId(repo?.id);
    return id !== null ? [{ id, name: repo.name ?? repo.path }] : [];
  });
}

function createPublications({ publication, record, find, isApprover }) {
  if (!['destination', 'publish', 'status'].every((key) => typeof publication?.[key] === 'function') ||
      typeof record?.notePublications !== 'function') return null;
  const previews = new WeakMap();
  const canPublish = publication.canPublish !== false;
  const active = new Set();
  const rows = () => record.notePublications();
  const pathKey = (repositoryId, path) => JSON.stringify([repositoryId, path]);
  const forPath = (repositoryId, path) => rows().filter((row) => row.repository_id === repositoryId && row.path === path);
  const unfinished = (row) => ['approved', 'pending', 'unconfirmed'].includes(row.state);
  const setFor = ({ setId, projectId, email }) => {
    if (!isApprover(email)) return FORBIDDEN;
    const set = projectId == null ? null : find(setId, projectId);
    if (!set) return MISSING;
    return set.state === 'approved' ? { set } : STALE;
  };

  async function current({ projectId, resolveProject }) {
    try { return repositoriesOf(await resolveProject(projectId)); } catch { return []; }
  }

  async function destination(request, repositoryId) {
    try {
      const repo = await publication.destination({ projectId: request.projectId, repositoryId });
      if (repoId(repo?.id) === repositoryId && typeof repo.name === 'string' &&
          typeof repo.url === 'string' && repo.url &&
          (repo.visibility === 'private' || (repo.visibility === 'public' && repo.publicAllowed === true))) return repo;
    } catch { /* Provider errors are not part of the public result. */ }
    return null;
  }

  async function list(request) {
    if (!canPublish) return MISSING;
    const checked = setFor(request);
    if (!checked.set) return checked;
    const allowed = await current(request);
    const candidates = allowed.filter(({ id }, index) =>
      allowed.findIndex((repo) => repo.id === id) === index && checked.set.repositories.some((repo) => repo.id === id));
    const repositories = (await Promise.all(candidates.map(async ({ id }) => {
      const repo = await destination(request, id);
      return repo && { id, name: repo.name };
    }))).filter(Boolean);
    const latest = await current(request);
    const rechecked = setFor(request);
    if (!rechecked.set) return rechecked;
    return { status: 200, repositories: repositories.filter(({ id }) => latest.some((repo) => repo.id === id)) };
  }

  async function eligible(request, set, repositoryId) {
    if (!set.repositories.some(({ id }) => id === repositoryId)) return null;
    const repo = await destination(request, repositoryId);
    if (!repo || !(await current(request)).some(({ id }) => id === repositoryId)) return null;
    return setFor(request).set === set ? repo : null;
  }

  async function preview(request) {
    if (!canPublish) return MISSING;
    const checked = setFor(request);
    if (!checked.set) return checked;
    const { set } = checked;
    const repositoryId = repoId(request.repositoryId);
    const repo = await eligible(request, set, repositoryId);
    if (!repo) return STALE;
    const path = `standups/${set.started_at.slice(0, 10)}.md`;
    let history;
    try { history = forPath(repositoryId, path); } catch { return RECORD_ERROR; }
    const existing = history.find((row) => row.state !== 'no-write');
    if (existing) return await blocked(request, existing);
    if (active.has(pathKey(repositoryId, path))) return BUSY;
    const entry = { kind: KIND, id: randomUUID(), set_id: set.id, project_id: String(set.project.id),
      by: String(request.email).toLowerCase(), repository_id: repositoryId, repository_url: repo.url,
      ...(repo.github_repository_id === undefined ? {} : { github_repository_id: repo.github_repository_id }),
      visibility: repo.visibility, path, content_sha256: sha256(set.frozen), previous: history.at(-1)?.id ?? null };
    entry.hash = sha256(JSON.stringify(entry));
    if (!previews.has(set)) previews.set(set, new Map());
    previews.get(set).set(JSON.stringify([entry.by, repositoryId]), entry);
    return { status: 200, operation_id: entry.id, repository_id: repositoryId, repository: repo.name,
      visibility: entry.visibility, path, markdown: set.frozen, hash: entry.hash };
  }

  async function recordResult(entry, getResult) {
    let remote;
    try { remote = await getResult(); } catch { /* A lost response leaves the write uncertain. */ }
    const link = ['succeeded', 'conflict'].includes(remote?.outcome) &&
      typeof remote.pull_request_url === 'string' && remote.pull_request_url;
    const state = Object.hasOwn(outcomes, remote?.outcome) && (remote.outcome !== 'succeeded' || link)
      ? remote.outcome : 'unconfirmed';
    if (entry.state !== state || entry.pull_request_url !== (link || undefined)) {
      try {
        await record.append({ ...entry, state, ...(link ? { pull_request_url: link } : {}) });
      } catch {
        return result('unconfirmed');
      }
    }
    return result(state, link);
  }

  const matching = (entry, repo) => repo && repo.visibility === entry.visibility && repo.url === entry.repository_url &&
    repo.github_repository_id === entry.github_repository_id;

  async function canRead(request, entry) {
    if (!isApprover(request.email)) return false;
    const repo = await destination(request, entry.repository_id);
    return repo?.url === entry.repository_url && repo.visibility === entry.visibility &&
      (entry.github_repository_id === undefined || repo.github_repository_id === entry.github_repository_id) &&
      (await current(request)).some(({ id }) => id === entry.repository_id) && isApprover(request.email);
  }

  async function blocked(request, entry) {
    if (entry.set_id !== request.setId || entry.project_id !== String(request.projectId) ||
        !(await canRead(request, entry))) return BUSY;
    return { ...result(entry.state, entry.pull_request_url), status: 409, operation_id: entry.id };
  }

  async function confirm(request) {
    if (!canPublish) return MISSING;
    const checked = setFor(request);
    if (!checked.set) return checked;
    const { set } = checked;
    const repositoryId = repoId(request.repositoryId);
    const key = JSON.stringify([String(request.email).toLowerCase(), repositoryId]);
    const slots = previews.get(set);
    const entry = slots?.get(key);
    if (!entry || request.hash !== entry.hash || request.operationId !== entry.id ||
        sha256(set.frozen) !== entry.content_sha256) return STALE;
    const claim = pathKey(repositoryId, entry.path);
    let history;
    try { history = forPath(repositoryId, entry.path); } catch { return RECORD_ERROR; }
    const existing = history.find((row) => row.state !== 'no-write');
    if (existing) return await blocked(request, existing);
    if (active.has(claim)) return BUSY;
    if (entry.previous !== (history.at(-1)?.id ?? null)) return STALE;
    slots.delete(key);
    active.add(claim);
    try {
      if (!matching(entry, await eligible(request, set, repositoryId))) return STALE;
      try { await record.append({ ...entry, state: 'approved' }); } catch { return RECORD_ERROR; }
      if (!matching(entry, await eligible(request, set, repositoryId))) {
        return await recordResult({ ...entry, state: 'approved' }, () => ({ outcome: 'no-write' }));
      }
      const { project_id, github_repository_id, repository_url, visibility } = entry;
      const response = await recordResult({ ...entry, state: 'approved' }, () => publication.publish({
        operation_id: entry.id, repository_id: repositoryId, path: entry.path,
        content: set.frozen, content_sha256: entry.content_sha256,
      }, { project_id, github_repository_id, repository_url, visibility }));
      return await canRead(request, entry) ? response : result('unconfirmed');
    } finally {
      active.delete(claim);
    }
  }

  async function reconcile(entry) {
    const claim = pathKey(entry.repository_id, entry.path);
    if (active.has(claim)) return result(entry.state);
    active.add(claim);
    try {
      const { id, repository_id, path, repository_url, github_repository_id, visibility, content_sha256 } = entry;
      return await recordResult(entry, () => publication.status({ operation_id: id },
        { repository_id, path, repository_url, visibility, content_sha256,
          ...(github_repository_id === undefined ? {} : { github_repository_id }) }));
    } finally {
      active.delete(claim);
    }
  }

  async function status(request) {
    if (!isApprover(request.email)) return FORBIDDEN;
    let entry;
    try { entry = rows().find(({ id }) => id === request.operationId); } catch { return RECORD_ERROR; }
    if (!entry || request.projectId == null || entry.project_id !== String(request.projectId) ||
        entry.set_id !== request.setId ||
        (request.repositoryId != null && repoId(request.repositoryId) !== entry.repository_id)) return MISSING;
    if (!(await canRead(request, entry))) return FORBIDDEN;
    // Authorization reads yield. Another caller may have already reconciled the same row.
    try { entry = rows().find(({ id }) => id === entry.id); } catch { return RECORD_ERROR; }
    if (!entry) return MISSING;
    if (!unfinished(entry)) return result(entry.state, entry.pull_request_url);
    const response = await reconcile(entry);
    return await canRead(request, entry) ? response : FORBIDDEN;
  }

  async function recover() {
    for (const entry of rows().filter(unfinished)) {
      // A user status request could have finished this entry while recovery was awaiting a different one.
      const latest = rows().find(({ id }) => id === entry.id);
      if (latest && unfinished(latest)) await reconcile(latest);
    }
  }

  return { canPublish, list, preview, confirm, status, recover };
}

const audience = 'Readers follow Confluence permissions. RFactory has not verified the audience.';
const confluenceFailure = (status, outcome = 'refused') => ({status,outcome,text:'Confluence publication could not be confirmed.'});

function storageValue(text, redactor) {
  if (typeof text !== 'string' || /[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(text) ||
      redactor.toModel(text) !== text) return null;
  return '<pre>' + text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\r','&#13;') + '</pre>';
}

function createConfluencePublications({confluenceFor, record, find, isApprover, redactor, visible = () => true}) {
  if (!confluenceFor) return null;
  const previews = new WeakMap(), claims = new Set();
  const rows = () => record.confluencePublications();
  const digest = binding => sha256(JSON.stringify(binding));
  function access(r, meetingIds) {
    const target = confluenceFor(r.projectId);
    return target && target.binding.approver_email === r.email?.toLowerCase() && isApprover(r.email) &&
      visible(r.setId,r.projectId,r.email,meetingIds) ? target : null;
  }
  async function current(r) {
    if (!access(r)) return false;
    try { return (await r.resolveProject(r.projectId))?.projectId === r.projectId && !!access(r); } catch { return false; }
  }
  function payload(r,set) {
    const target = access(r);
    if (!set || find(r.setId,r.projectId) !== set || set.state !== 'approved' || !target ||
        digest(set.confluence ?? null) !== digest(target.binding) ||
        notesHash({text:set.frozen,setId:r.setId,projectId:r.projectId}) !== set.hash) return null;
    return storageValue(set.frozen,redactor);
  }
  const claimOf = (binding,title) => sha256(JSON.stringify([binding.cloud_id,binding.space_id,title]));
  async function preview(r) {
    if (!await current(r)) return confluenceFailure(403);
    const set = find(r.setId,r.projectId), value = payload(r,set);
    if (!value) return confluenceFailure(409);
    const b = set.confluence, title = 'Standup ' + set.started_at.slice(0,10) + ' ' + set.id;
    const claim = claimOf(b,title);
    const existing = rows().find(row => row.claim === claim && row.state !== 'no-write');
    if (existing) {
      if (existing.binding_hash !== digest(b) || existing.project_id !== r.projectId || existing.by !== b.approver_email)
        return confluenceFailure(409);
      if (existing.state === 'succeeded') return {...success(b.site, existing.page_id), site:b.site};
      return {...confluenceFailure(409,'uncertain'), operation_id:existing.id, site:b.site};
    }
    const entry = {kind:'confluence-publication',id:randomUUID(),project_id:r.projectId,set_id:r.setId,by:b.approver_email,
      title, claim,binding_hash:digest(b),notes_hash:set.hash,content_sha256:sha256(value)};
    entry.hash = sha256(JSON.stringify([entry,audience]));
    previews.set(set,entry);
    return {status:200,operation_id:entry.id,hash:entry.hash,title,site:b.site,space_id:b.space_id,parent_page_id:b.parent_page_id,
      markdown:set.frozen,audience};
  }
  function success(site,id) {
    if (typeof id !== 'string' || !/^[1-9]\d{0,19}$/.test(id)) return confluenceFailure(409,'uncertain');
    return {status:200,outcome:'succeeded',page_id:id,link:site+'/wiki/pages/viewpage.action?pageId='+id};
  }
  async function save(row,state,page_id) {
    await record.append({...row,state,...(page_id ? {page_id} : {})});
  }
  async function recovery(r) {
    const target = confluenceFor(r.projectId);
    if (!target || !isApprover(r.email) || target.binding.approver_email !== r.email?.toLowerCase()) return [];
    const bindingHash = digest(target.binding);
    const candidates = rows().filter(row => row.project_id === r.projectId && row.by === target.binding.approver_email &&
      row.binding_hash === bindingHash && ['dispatch','uncertain','succeeded'].includes(row.state) && find(row.set_id,r.projectId)?.state !== 'approved');
    if (!candidates.length) return [];
    let meetingIds;
    try {
      if ((await r.resolveProject(r.projectId))?.projectId !== r.projectId) return [];
      meetingIds = record.meetingsForNotes();
    } catch { return []; }
    return candidates.flatMap(row => {
      const live = access({...r, setId:row.set_id}, meetingIds);
      if (!live || digest(live.binding) !== bindingHash) return [];
      const entry = {set_id:row.set_id, project_id:r.projectId, operation_id:row.id, title:row.title, site:live.binding.site};
      if (row.state === 'succeeded') {
        const verified = success(entry.site,row.page_id);
        if (verified.link) return [{...entry, page_id:verified.page_id, link:verified.link}];
      }
      return [entry];
    });
  }
  async function status(r) {
    if (!await current(r)) return confluenceFailure(403);
    const target = access(r);
    if (!target) return confluenceFailure(403);
    const row = rows().find(e => e.id === r.operationId && e.set_id === r.setId && e.project_id === r.projectId &&
      e.by === target.binding.approver_email && e.binding_hash === digest(target.binding));
    if (!row) return confluenceFailure(404);
    if (claims.has(row.claim)) return confluenceFailure(409,'uncertain');
    if (row.state === 'succeeded') return success(target.binding.site,row.page_id);
    claims.add(row.claim);
    try {
      if (row.state === 'approved') await save(row,'no-write');
      if (['approved','no-write'].includes(row.state)) return confluenceFailure(409,'no-write');
      if (!['dispatch','uncertain'].includes(row.state)) return confluenceFailure(409,'uncertain');
      const result = await target.writer.status(row.title,row.content_sha256);
      if (!await current(r) || digest(access(r).binding) !== row.binding_hash) return confluenceFailure(403);
      if (result.outcome === 'succeeded') {
        await save(row,'succeeded',result.page_id);
        return await current(r) && digest(access(r).binding) === row.binding_hash
          ? success(target.binding.site,result.page_id) : confluenceFailure(403);
      }
    } catch { /* Keep the durable marker for another read-only status check. */ }
    finally { claims.delete(row.claim); }
    return confluenceFailure(202,'uncertain');
  }
  async function confirm(r) {
    if (!access(r)) return confluenceFailure(403);
    const prior = rows().find(e => e.id === r.operationId);
    if (prior) return prior.hash === r.hash ? status(r) : confluenceFailure(409);
    const set = find(r.setId,r.projectId), entry = previews.get(set);
    if (!entry || entry.id !== r.operationId || entry.hash !== r.hash || claims.has(entry.claim) ||
        rows().some(e => e.claim === entry.claim && e.state !== 'no-write')) return confluenceFailure(409);
    const value = payload(r,set);
    const live = () => value && payload(r,set) === value && sha256(value) === entry.content_sha256 && set.hash === entry.notes_hash;
    if (!live()) return confluenceFailure(409);
    claims.add(entry.claim);
    previews.delete(set);
    try {
      if (!await current(r) || !live()) return confluenceFailure(403);
      try { await save(entry,'approved'); } catch { return confluenceFailure(500,'no-write'); }
      if (!live()) { await save(entry,'no-write'); return confluenceFailure(409,'no-write'); }
      const target = access(r);
      const result = await target.writer.publish(entry.title,value,async () => {
        if (!await current(r) || !live()) return false;
        await save(entry,'dispatch');
        return await current(r);
      },live);
      await save(entry,result.outcome,result.page_id);
      if (!await current(r) || digest(access(r).binding) !== entry.binding_hash) return confluenceFailure(403);
      if (result.outcome === 'succeeded') return success(target.binding.site,result.page_id);
      return confluenceFailure(result.outcome === 'uncertain' ? 202 : 409,result.outcome);
    } catch { return confluenceFailure(500,'uncertain'); }
    finally { claims.delete(entry.claim); }
  }
  return {preview,confirm,status,access,recovery};
}
module.exports = { createPublications, createConfluencePublications, repositoriesOf };
