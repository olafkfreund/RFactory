'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { summarise } = require('@rfactory/core/src/items.js');
const { projectProviders } = require('@rfactory/core/src/scope.js');
const { createReads, refusal, describe, CARD_KEY } = require('./reads.js');
const { createVmSpawn, platformOf } = require('./vm-call.js');
const { createMeetings, meetingMember, listMeetings, UUID } = require('./meetings.js');

const { cliDecisionAuthorized } = require('./cli-decision-auth.js');

const PUBLIC = path.join(__dirname, 'public');
const STATIC = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/meeting.js': ['meeting.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/tokens.css': ['tokens.css', 'text/css; charset=utf-8'],
  '/shell.css': ['shell.css', 'text/css; charset=utf-8'],
  '/theme.js': ['theme.js', 'text/javascript; charset=utf-8'],
};
const LIVE_STATIC = {
  '/live.html': ['live.html', 'text/html; charset=utf-8'],
  '/live.js': ['live.js', 'text/javascript; charset=utf-8'],
};
const DESKTOP_STATIC = { // served only when desktop is enabled
  '/desktop.html': ['desktop.html', 'text/html; charset=utf-8'],
  '/desktop.js': ['desktop.js', 'text/javascript; charset=utf-8'],
  '/desktop.css': ['desktop.css', 'text/css; charset=utf-8'],
};
const NOVNC = /^\/vendor\/novnc\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*\.js$/; // pinned, vendored noVNC; never a CDN
const HEADERS = {
  // Factory suite fonts come from Google Fonts (plan D8); scripts stay 'self' only
  // img-src data:: noVNC draws JPEG-encoded screen updates through data: images; without it the live view stays black (k14)
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};
function sourceCode(error) {
  if (error?.message === 'source-timeout') return 'source-timeout';
  if (['jira-http-401', 'jira-http-403', 'gitlab-http-401', 'gitlab-http-403', 'linear-http-401', 'linear-http-403'].includes(error?.message)) return 'source-auth';
  return 'source-error';
}

// Meet: a bare room code. Teams: the join link as Microsoft issues it (the query carries the meeting context), passed on unchanged.
function validLink(link) {
  if (typeof link !== 'string' || link.length > 2048) return false;
  let u;
  try { u = new URL(link); } catch { return false; }
  if (u.protocol !== 'https:' || u.port || u.username || u.password || u.hash || link !== u.href) return false;
  if (u.host === 'meet.google.com') return !u.search && /^\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(u.pathname);
  if (u.host === 'zoom.us' || /^[a-z0-9-]+\.zoom\.us$/.test(u.host)) {
    return /^\/(?:j|wc\/join)\/\d{9,11}\/?$/.test(u.pathname) && /^(?:\?pwd=[^&]+)?$/.test(u.search);
  }
  return (u.host === 'teams.microsoft.com' && /^\/l\/meetup-join\/[^/]+(\/[^/]*)*$/.test(u.pathname))
    || (u.host === 'teams.live.com' && /^\/meet\/[0-9A-Za-z]+\/?$/.test(u.pathname))
    || (u.host === 'teams.microsoft.com' && /^\/meet\/[0-9]+\/?$/.test(u.pathname)); // the newer work link, with ?p=<passcode>
}

function sameOrigin(req) {
  if (req.headers['x-rfactory-action'] !== '1') return false;
  try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
}

function sameOriginStrict(req) {
  const site = req.headers['sec-fetch-site'];
  return sameOrigin(req) && (site === undefined || site === 'same-origin');
}

// verify only (RFACTORY_BRAIN_RECORD): one JSON line per brain input, redacted as it is sent; a failed write never breaks the brain
function recordBrain(brain, redactor, file) {
  const add = (input) => { try { fs.appendFileSync(file, `${JSON.stringify(redactor.toModel(input))}\n`); } catch { /* verify aid only */ } };
  return { ...brain, turn: (snapshot, o) => { if (!o?.privateTurn) add({ snapshot, question: o && o.question }); return brain.turn(snapshot, o); },
    propose: (snapshot, o) => { add({ snapshot, request: o && o.request }); return brain.propose(snapshot, o); } };
}

function readJson(req, limit = 4096) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > limit) { resolve(null); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(body)); } catch { resolve(null); } });
    req.on('error', () => resolve(null));
  });
}

// A profile desktop has no call worker; the runner reaps a VM with no server heartbeat (60 s), so web beats until the runner refuses (VM gone).
function keepAlive(desktop_id, runner, ms) {
  const t = setInterval(() => runner.call('heartbeat', { desktop_id }).then((r) => { if (r.status !== 200 || (r.body && r.body.ok === false)) clearInterval(t); }, () => {}), ms);
  t.unref();
}

function createApp({ source, redactor, roles, highlight = null, now = Date.now, call = null, schedule = null, actions = null, shares = null, live, investigations = null, notes = null, desktop = null, profiles = null, heartbeatMs = 10000, commit = '', scope = null, meetings = null, cliApprovals = process.env.RFACTORY_CLI_APPROVALS, cliDecisionKey, zoomEnabled = false, slot = { starting: false } }) { // slot.starting: #52, the call slot, reserved while a project is resolved
  let busy = false;
  const restricted = ['jira', 'gitlab', 'linear', 'local-git'].includes(source.kind);
  const files = restricted ? STATIC : { ...STATIC, ...LIVE_STATIC, ...(desktop ? DESKTOP_STATIC : {}) };
  const reads = createReads({ scope: restricted ? null : scope });
  const { allowed } = reads; // null: everything below is as before #52
  // #208: standalone source writes; scope first, so a read-only app never touches `actions`
  const sourceWrites = () => !!(scope?.writes_enabled && actions?.submitSource);
  const send = (res, status, type, body) => { res.writeHead(status, { ...HEADERS, 'Content-Type': type }); res.end(body); };
  const json = (res, status, value) => send(res, status, 'application/json', JSON.stringify(value));

  const bind = (id) => reads.bind(source, id);
  const viewOf = (binding) => reads.viewOf(source, binding);
  const meetingAccess = (email, projectId) => roles.has(email, 'member') && allowed?.has(projectId) && meetingMember(scope, projectId, email);
  const meetingHref = (id) => '/meetings/' + id;
  const meetingAvailable = (record) => record && (record.state !== 'active' || call?.meetingState?.(record.id));
  const unavailable = (res) => json(res, 404, { error: 'meeting-unavailable' });

  function meetingSnapshot(record, email, binding) {
    const { id, projectId, startedAt, endedAt } = record;
    const live = call?.meetingState?.(id, email);
    const state = record.state === 'active' ? live?.state ?? 'joining' : record.state;
    const projectHref = typeof binding?.slug === 'string' && binding.slug ? '/p/' + encodeURIComponent(binding.slug) : '';
    const outcomes = (live?.outcomes ?? record.recap?.outcomes ?? record.outcomes ?? []).map(({ kind, id, state }) => {
      const anchor = { action: 'actions', share: 'share', investigation: 'investigation' }[kind];
      return { kind, id, state, ...(anchor && projectHref && live && ['pending', 'proposed'].includes(state) ? { href: projectHref + '#' + anchor } : {}) };
    });
    const awaiting = notes?.awaiting?.(id);
    const recap = record.recap ? { state: 'saved', markdown: record.recap.markdown }
      : awaiting ? { state: 'awaiting-approval', ...(projectHref ? { review_href: projectHref + '#notes' } : {}) }
        : { state: 'unavailable' };
    return { id, project: { id: projectId, name: binding?.name ?? projectId }, state, hearing: live?.hearing ?? null,
      started_at: new Date(startedAt).toISOString(), ended_at: endedAt === null ? null : new Date(endedAt).toISOString(),
      recap, outcomes, can_ask: state === 'in-call' && !live?.closing, can_delete: state !== 'in-call' && state !== 'joining' && roles.has(email, 'approver'),
      ...(live?.question ? { question: live.question } : {}) };
  }

  async function meetingRoute(req, res, url, query, email) {
    if (url === '/api/meetings' && req.method === 'GET') {
      const projectId = query.get('project');
      if (!meetingAccess(email, projectId)) return unavailable(res);
      const { meetings: list, activeId } = listMeetings(meetings, projectId, (id) => call?.meetingState?.(id));
      return json(res, 200, { meetings: list.map((record) => ({ ...record, href: meetingHref(record.id) })),
        active_href: activeId ? meetingHref(activeId) : null });
    }
    const match = /^(\/api)?\/meetings\/([^/]+)(?:\/(events|questions))?$/.exec(url);
    if (!match || !UUID.test(match[2])) return unavailable(res);
    const [, api, id, part] = match;
    let record = meetings.get(id);
    if (!meetingAvailable(record) || !meetingAccess(email, record.projectId)) return unavailable(res);
    if (api && !part && req.method === 'DELETE') {
      if (!roles.has(email, 'approver') || !sameOriginStrict(req)) return json(res, 403, { error: 'forbidden' });
      if (!await meetings.remove(id)) return unavailable(res);
      return send(res, 204, 'application/json', '');
    }
    if (api && part === 'questions' && req.method === 'POST') {
      if (!sameOriginStrict(req)) return json(res, 403, { error: 'forbidden' });
      const body = await readJson(req).catch(() => null);
      if (!body || typeof body.text !== 'string' || Object.keys(body).length !== 1 ||
          !body.text.trim() || Buffer.byteLength(body.text) > 2048) return json(res, 400, { error: 'invalid-question' });
      const result = call?.askMeeting?.(id, email, body.text.trim());
      return result?.id ? json(res, 202, result) : json(res, 409, { error: result?.error ?? 'stale-meeting' });
    }
    if (req.method !== 'GET' || part === 'questions' || (!api && part)) return unavailable(res);
    if (!api) return send(res, 200, STATIC['/'][1], fs.readFileSync(path.join(PUBLIC, 'meeting.html')));
    const binding = await bind(record.projectId).catch(() => undefined);
    record = meetings.get(id);
    if (!meetingAvailable(record) || !meetingAccess(email, record.projectId)) return unavailable(res);
    if (!part) return json(res, 200, meetingSnapshot(record, email, binding));

    res.writeHead(200, { ...HEADERS, 'Content-Type': 'text/event-stream' });
    let previous;
    function snapshot() {
      const current = meetings.get(id);
      if (!meetingAvailable(current) || !meetingAccess(email, current.projectId)) { res.end(); return; }
      const data = JSON.stringify({ type: 'meeting', meeting: meetingSnapshot(current, email, binding) });
      if (data !== previous) res.write(`data: ${data}\n\n`);
      previous = data;
      if (current.state !== 'active') res.end();
    }
    const update = () => { try { snapshot(); } catch { res.end(); } };
    const off = call?.subscribe(update);
    const offMeeting = call?.subscribeMeeting?.(update);
    const timer = setInterval(update, heartbeatMs);
    res.on('close', () => { clearInterval(timer); off?.(); offMeeting?.(); });
    update();
  }
  const projectCapabilities = (project) => {
    const providers = scope?.projects?.allow.find((entry) => entry.id === project.id)?.providers;
    const repository = actions?.agreedRepository?.();
    return { ...project, ...(providers ? { providers: providers.map(({ provider, model }) => ({ provider, model })) } : {}),
      ...(repository != null && project.repositories.some(r => r.id === repository) ? { agreed_items_enabled: true } : {}) };
  };
  const readView = async (query) => allowed ? viewOf(await bind(query.get('project'))) : source;
  const readFailed = (res) => (error) => error?.refusal ? json(res, error.refusal, { error: error.message })
    : json(res, 502, { error: error?.message === 'project-resolve-failed' ? error.message : sourceCode(error) });

  // #52: an entry belongs to a project by its recorded project_id; an older entry has none and belongs to the project holding the default repository
  const belongs = (entry, binding) => entry.project_id === undefined
    ? binding.repositories.some((r) => r.id === scope.source.repository_id) : entry.project_id === binding.projectId;
  const mine = (list, binding) => ({ ...list, ...Object.fromEntries(['pending', 'history', 'active'].filter((k) => k in list)
    .map((k) => [k, list[k].filter((e) => belongs(e, binding))])), ...('running' in list ? { running: list.running && belongs(list.running, binding) ? list.running : null } : {}) });

  // #52: approve, reject and stop act on an entry of the requested project only. The running call's frozen binding
  // answers for its own project, so a Stop does not depend on CFactory; any other is resolved afresh.
  function decide(res, query, manager, entryId, email, source, act) {
    if (!allowed) return act();
    const id = query.get('project');
    const running = call?.project?.id === id ? call.projectCall?.binding : null;
    return Promise.resolve(running || bind(id)).then((binding) => {
      const recordedProject = manager.projectOf?.(entryId);
      if (recordedProject && recordedProject !== binding.projectId) return json(res, 409, { error: 'not-this-project' });
      const list = manager.list(true, email);
      const entry = [...list.pending, ...(list.active || []), ...(list.running ? [list.running] : [])].find((e) => e.id === entryId);
      if (!entry && source === 'cli') return json(res, 409, { error: 'no-longer-pending' });
      return entry && !belongs(entry, binding) ? json(res, 409, { error: 'not-this-project' }) : act();
    }, readFailed(res));
  }

  // a link names a project by its canonical slug only: an id, alias or ambiguous name is unknown
  async function resolveSlug(slug) {
    const { project } = slug ? await source.resolveProject(slug) : {};
    if (!project || project.slug.toLowerCase() !== slug.toLowerCase()) throw refusal(404, 'project-unknown');
    if (!allowed.has(project.id)) throw refusal(403, 'project-not-allowed');
    return describe(project, await source.listRepositories());
  }

  const WORDS = { done: 'done', in_progress: 'in progress', blocked: 'blocked', left: 'left', unknown: 'unknown' };
  const highlightErrors = ['destination-changed', 'destination-override', 'destination-redirect', 'summary-timeout', 'summary-invalid', 'summary-unavailable'];
  let outcome, expiresAt;
  async function standaloneStandup(view) {
    let raw;
    try { raw = await view.snapshot(); }
    catch (error) { return [502, { error: sourceCode(error) }]; }
    const counts = summarise(raw.items);
    const tally = Object.entries(WORDS).map(([k, w]) => `${counts[k]} ${w}`).join(', ');
    let summary;
    if (view.kind === 'jira') {
      summary = `Jira project ${scope.source.project}: ${tally}.`;
      if (raw.truncated) summary += ' The project has more issues than were read.';
      else if (raw.items.length === 0) summary += ' No issues matched the search for non-Done issues or issues updated in the last 14 days. If you expected matches, check that the Jira account can see the project.';
    } else if (view.kind === 'linear') {
      const binding = scope.source.team_id ? 'team' : 'project';
      summary = `Linear ${binding} ${scope.source[binding + '_id']}: ${tally}.`;
      if (raw.truncated) summary += ` The ${binding} has more issues than were read.`;
      else if (!raw.items.length) summary += ' No issues were returned. Check the key’s team access if you expected issues.';
    } else if (view.kind === 'local-git') {
      summary = `Branches: ${tally}. No tracker data. Branch activity is inferred.`;
      if (raw.truncated) summary += ' More branches exist than were read.';
      else if (!raw.items.length) summary += ' Only the default branch was found.';
    } else if (view.kind === 'gitlab') {
      summary = `GitLab project ${scope.source.project}: ${tally}.`;
      if (raw.truncated) summary += ' The project has more items than were read.';
      else if (raw.items.length === 0) summary += ' No issues or merge requests were returned. If you expected items, check that the GitLab token has read_api access to the project.';
    } else {
      summary = `Repository: ${tally}.${raw.truncated ? ' The repository has more items than were read.' : ''}`;
    }
    let summary_error = null, destination = 'the server';
    if (highlight && raw.items.length) {
      if (!outcome || now() >= expiresAt) {
        try { outcome = { ids: await highlight(raw) }; }
        catch (error) { outcome = { error: highlightErrors.includes(error?.message) ? error.message : 'summary-unavailable' }; }
        expiresAt = now() + 60000;
      }
      if (outcome.error) summary_error = outcome.error;
      else {
        const selected = outcome.ids.map(id => raw.items.find(item => item.id === id)).filter(Boolean);
        if (selected.length) {
          summary += ' Highlights: ' + selected.map(item => `${item.id} (${WORDS[item.state]})`).join(', ');
          destination = `${scope.brain.kind} ${scope.brain.model} (${scope.brain.destination})`;
        } else summary_error = 'summary-invalid';
      }
    }
    // Titles, states and evidence come from the source.
    return [200, redactor.toModel({ items: raw.items, counts, unknown: raw.items.filter((i) => i.state === 'unknown'),
      fetched_at: raw.fetched_at, newest_update: raw.newest_update, truncated: raw.truncated, summary, summary_error, destination })];
  }

  async function standup(view) {
    if (restricted || view.kind === 'github') return standaloneStandup(view);
    let data;
    try { data = await view.standupData(); }
    catch (error) { return [502, { error: sourceCode(error) }]; }
    return [200, reads.standupBody(data, redactor)];
  }

  const server = http.createServer((req, res) => {
    const email = req.headers['x-forwarded-email'];
    if (!email) return json(res, 401, { error: 'unauthenticated' });
    if (!roles.has(email, 'member')) return json(res, 403, { error: 'forbidden' });
    const [url, ...search] = req.url.split('?');
    if (restricted && !((req.method === 'GET' && (Object.hasOwn(STATIC, url) || url === '/api/config')) ||
        (req.method === 'POST' && url === '/api/standup') || (((url === '/api/actions' && ['GET', 'POST'].includes(req.method)) ||
          (req.method === 'POST' && /^\/api\/actions\/[\w-]{1,64}\/(approve|reject)$/.test(url))) && sourceWrites()))) return json(res, 404, { error: 'not-found' });
    const query = new URLSearchParams(search.join('?'));
    if (meetings && /^\/(?:api\/)?meetings(?:\/|$)/.test(url)) {
      return meetingRoute(req, res, url, query, email).catch(() => {
        if (res.headersSent) res.end();
        else unavailable(res);
      });
    }
    if (allowed && req.method === 'GET' && /^\/p\/[^/]+$/.test(url)) return send(res, 200, STATIC['/'][1], fs.readFileSync(path.join(PUBLIC, STATIC['/'][0])));
    if (allowed && req.method === 'GET' && (url === '/api/projects' || url === '/api/projects/resolve')) {
      (url === '/api/projects' ? reads.listProjects(source) : resolveSlug(query.get('slug')))
        .then((body) => json(res, 200, Array.isArray(body) ? body.map(projectCapabilities) : projectCapabilities(body)), readFailed(res));
      return;
    }
    if (source.kind === 'github' && req.method === 'GET' && /^\/api\/review(\/|$)/.test(url)) return json(res, 404, { error: 'not-found' });
    if (req.method === 'GET' && url === '/api/review') {
      readView(query).then((view) => reads.reviewProject(view)).then((body) => json(res, 200, body))
        .catch(readFailed(res));
      return;
    }
    if (req.method === 'GET' && url.startsWith('/api/review/')) {
      const card_key = url.slice('/api/review/'.length);
      if (!CARD_KEY.test(card_key)) return json(res, 400, { error: 'bad-request' });
      const optIn = query.get('attempts') === '1' ? { redactor } : undefined;
      readView(query).then((view) => reads.reviewCard(view, card_key, optIn)).then((body) => body
        ? json(res, 200, body)
        : json(res, 404, { error: 'not-found' }))
        .catch(readFailed(res));
      return;
    }
    if (req.method === 'GET' && url === '/api/config') return json(res, 200, { commit, ...(restricted ? {} : call?.config || {}), projects: !!allowed,
      ...(restricted || source.kind === 'github' ? { source: source.kind } : {}), ...(sourceWrites() ? { writes: true } : {}) });
    if (req.method === 'GET' && Object.hasOwn(files, url)) {
      const [file, type] = files[url];
      return send(res, 200, type, fs.readFileSync(path.join(PUBLIC, file)));
    }
    if (req.method === 'POST' && url === '/api/standup') {
      req.resume();
      if (busy) return json(res, 409, { error: 'busy' });
      busy = true;
      readView(query).then(standup).then(([status, body]) => json(res, status, body), readFailed(res))
        .finally(() => { busy = false; });
      return;
    }
    const sendList = (manager) => {
      // #216: a command run's output is for the page; a CLI caller may be a coding agent that would read it
      const bare = (entry) => { if (!entry?.grant_id) return entry; const { output, report, ...rest } = entry; return rest; };
      const forCaller = (list) => manager !== investigations || req.headers.authorization === undefined ? list
        : { ...list, running: bare(list.running), active: list.active?.map(bare), history: list.history?.map(bare) };
      const reply = (list) => json(res, 200, { ...forCaller(list), can_approve: roles.has(email, 'approver') });
      const list = () => manager === actions ? manager.list(false, email) : manager.list();
      if (!allowed) return reply(list());
      bind(query.get('project')).then((binding) => reply(mine(list(), binding))).catch(readFailed(res));
    };
    const cf = notes && /^\/api\/notes\/([\w-]{1,64})\/confluence\/(preview|confirm|status)$/.exec(url);
    if (cf) {
      const [,setId,verb] = cf, projectId = query.get('project');
      const context = {setId,projectId,email,resolveProject:bind};
      const bad = () => { req.resume(); return json(res,400,{error:'bad-request'}); };
      if (!meetingAccess(email, projectId) || !notes.confluence?.access(context)) {
        req.resume(); return json(res,403,{error:'forbidden'});
      }
      const status = verb === 'status';
      if (status && (req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length'] ?? 0) !== 0)) return bad();
      if (req.method !== (status ? 'GET' : 'POST') || query.size !== (status ? 2 : 1) ||
          query.getAll('project').length !== 1 || (status && !query.has('operation_id'))) return bad();
      if (!status && !sameOrigin(req)) { req.resume(); return json(res,403,{error:'forbidden'}); }
      const handle = async () => {
        const body = status ? {operation_id:query.get('operation_id')} : await readJson(req);
        const keys = verb === 'preview' ? '' : status ? 'operation_id' : 'hash,operation_id';
        if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).sort().join() !== keys ||
            (verb === 'preview' && Object.keys(body).length !== 0) ||
            (verb !== 'preview' && typeof body.operation_id !== 'string') ||
            (verb !== 'preview' && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(body.operation_id)) ||
            (verb === 'confirm' && (typeof body.hash !== 'string' || !/^[0-9a-f]{64}$/.test(body.hash)))) return bad();
        const {status:code,...result} = await notes.confluence[verb]({...context,operationId:body.operation_id,hash:body.hash});
        json(res,code,result);
      };
      return handle().catch(() => json(res,500,{outcome:'uncertain',text:'Confluence publication could not be confirmed.'}));
    }
    const publicationRoute = notes && /^\/api\/notes\/([\w-]{1,64})\/publication(?:\/(preview|confirm|status))?$/.exec(url);
    if (publicationRoute) {
      const [, setId, verb] = publicationRoute;
      const publications = notes.publications;
      if (!publications || !allowed) { req.resume(); return json(res, 404, { error: 'not-found' }); }
      const projectId = query.get('project');
      if (!allowed.has(projectId) || !roles.has(email, 'approver')) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
      if (notes.allowedOnLegacyRoute?.(setId, projectId, email) === false) return unavailable(res);
      const context = { setId, projectId, email, resolveProject: bind };
      const done = ({ status, ...rest }) => json(res, status, rest);
      const fail = () => json(res, 500, { error: 'internal' });
      const operation = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
      const bad = () => json(res, 400, { error: 'bad-request' });
      if (req.method === 'GET' && !verb) return publications.list(context).then(done, fail);
      if (req.method === 'GET' && verb === 'status') {
        const operationId = query.get('operation_id');
        return operation.test(operationId) ? publications.status({ ...context, operationId }).then(done, fail) : bad();
      }
      if (req.method === 'POST' && (verb === 'preview' || verb === 'confirm')) {
        if (!sameOrigin(req)) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
        return readJson(req).then((body) => {
          const repositoryId = body?.repository_id;
          if (typeof repositoryId !== 'string' || !/^[\w:-]{1,80}$/.test(repositoryId)) return bad();
          if (verb === 'preview') return publications.preview({ ...context, repositoryId }).then(done, fail);
          const { operation_id: operationId, hash } = body;
          if (typeof operationId !== 'string' || !operation.test(operationId) || typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) return bad();
          return publications.confirm({ ...context, repositoryId, operationId, hash }).then(done, fail);
        }, bad);
      }
      req.resume();
      return json(res, 404, { error: 'not-found' });
    }
    const noteRoute = notes && /^\/api\/notes(?:\/([\w-]{1,64})(?:\/([\w-]{1,64})\/(edit|remove|propose)|\/(approve|discard|download))?)?$/.exec(url);
    if (noteRoute) {
      const [, setId, noteId, change, verb] = noteRoute;
      const projectId = allowed ? query.get('project') : undefined;
      if (allowed && !allowed.has(projectId)) { req.resume(); return json(res, 403, { error: 'project-not-allowed' }); }
      const done = ({ status, ...rest }) => json(res, status, rest);
      const fail = () => json(res, 500, { error: 'internal' });
      if (req.method === 'GET' && !setId) {
        const recovery = notes.confluence && meetingAccess(email, projectId)
          ? notes.confluence.recovery({projectId, email, resolveProject:bind}) : [];
        return Promise.resolve(recovery).then(async entries => {
          const result = await notes.list(email, projectId);
          json(res, 200, entries.length ? {...result, confluence_recovery:entries} : result);
        }).catch(fail);
      }
      if (setId && notes.allowedOnLegacyRoute?.(setId, projectId, email) === false) return unavailable(res);
      if (req.method === 'GET' && verb === 'download') {
        return notes.download(setId, projectId).then(({ status, body, filename }) => {
          if (status !== 200) return json(res, status, { error: 'not-found' });
          res.writeHead(200, { ...HEADERS, 'Content-Type': 'text/markdown; charset=utf-8', 'Content-Disposition': `attachment; filename="${filename}"` });
          res.end(body);
        }, fail);
      }
      if (req.method === 'POST' && setId && (change || verb !== 'download')) {
        if (!sameOrigin(req)) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
        readJson(req).then((body) => {
          const bad = () => json(res, 400, { error: 'bad-request' });
          const object = body && typeof body === 'object' && !Array.isArray(body);
          if (verb === 'approve') return typeof body?.hash === 'string' ? notes.approve(setId, email, body.hash, projectId).then(done, fail) : bad();
          if (verb === 'discard') return notes.discard(setId, email, projectId).then(done, fail);
          if (change === 'remove') return notes.remove(setId, noteId, email, projectId).then(done, fail);
          if (change === 'edit') {
            return object ? notes.edit(setId, noteId, email, { kind: body.kind, text: body.text, owner: body.owner, due: body.due }, projectId).then(done, fail) : bad();
          }
          if (change === 'propose') {
            if (object && body.what === 'agreed_card') {
              return projectId && Object.keys(body).length === 1
                ? notes.propose(setId, noteId, email, body, projectId).then(done, fail) : bad();
            }
            if (object && body.what === 'jira') {
              return Object.keys(body).length === 2 && ['create', 'transition'].includes(body.operation)
                ? notes.propose(setId, noteId, email, body, projectId).then(done, fail) : bad();
            }
            return object && !Object.hasOwn(body, 'operation') && ['card', 'owner', 'close'].includes(body.what)
              ? notes.propose(setId, noteId, email, { what: body.what, confirm: body.confirm }, projectId).then(done, fail) : bad();
          }
          return json(res, 404, { error: 'not-found' });
        });
        return;
      }
    }
    const approvals = { actions, shares, investigations };
    const listed = req.method === 'GET' && /^\/api\/(actions|shares|investigations)$/.exec(url);
    if (listed && approvals[listed[1]]) return sendList(approvals[listed[1]]);
    // #26: the CLI proposes an investigation into the running call. It never approves or runs one.
    if (req.method === 'POST' && url === '/api/investigations') {
      const forbidden = () => { req.resume(); return json(res, 403, { error: 'forbidden' }); };
      const handle = async () => {
        if (req.headers.origin !== undefined || !investigations?.requestAgent || !call || !allowed || cliApprovals !== '1'
            || query.getAll('project').length !== 1 || !allowed.has(query.get('project'))
            || !await cliDecisionAuthorized(req, email, cliDecisionKey) || !roles.has(email, 'approver')) return forbidden();
        const project = query.get('project');
        const body = await readJson(req, 16384); // the request may be 2000 characters, escaped
        const keys = body && typeof body === 'object' && !Array.isArray(body) ? Object.keys(body) : null;
        if (!keys?.every((key) => ['generation', 'request', 'repository'].includes(key))
            || !Number.isSafeInteger(body.generation) || typeof body.request !== 'string'
            || (Object.hasOwn(body, 'repository') && typeof body.repository !== 'string')) {
          return json(res, 400, { error: 'bad-request' });
        }
        if (!call.running || call.project?.id !== project || call.generation !== body.generation) {
          return json(res, 409, { error: 'stale-generation' });
        }
        const { status, text, investigation } = await investigations.requestAgent(email, project, body.generation,
          { request: body.request, repository: body.repository }, (binding) => reads.viewOf(source, binding),
          { kind: 'cli', email: email.trim().toLowerCase() });
        return json(res, status, status === 202 ? { investigation: { id: investigation.id, state: 'pending' } } : { text });
      };
      return handle().catch(() => json(res, 500, { error: 'internal' }));
    }
    if (req.method === 'POST' && url === '/api/actions' && sourceWrites()) {
      // the exact Origin as well as sameOrigin: after DNS rebinding a foreign Origin matches its own Host
      if (req.headers.authorization !== undefined || !sameOrigin(req) || req.headers.origin !== scope.source.write_origin ||
          !roles.has(email, 'approver')) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
      return readJson(req, 32768).then(async (body) => {
        const { status, text, action } = await actions.submitSource(body, email);
        json(res, status, { text, ...(action ? { action } : {}) });
      }).catch(() => json(res, 500, { error: 'internal' }));
    }
    const decision = req.method === 'POST' && /^\/api\/(actions|shares|investigations)\/(?:([\w-]{1,64})\/(approve|reject)|(stop))$/.exec(url);
    if (decision && approvals[decision[1]] && !(decision[1] === 'actions' && decision[4])) {
      const [, kind, id, verb, stop] = decision;
      const manager = approvals[kind];
      const forbidden = () => { req.resume(); return json(res, 403, { error: 'forbidden' }); };
      if (!stop && !roles.has(email, 'approver')) return forbidden();
      const handle = async () => {
        let source;
        if (kind === 'actions' && sourceWrites() && req.headers.origin !== scope.source.write_origin) return forbidden();
        if (req.headers.origin !== undefined) {
          if (req.headers.authorization !== undefined || !sameOrigin(req) || !/^https?:\/\//.test(req.headers.origin)
              || new URL(req.headers.origin).origin !== req.headers.origin) return forbidden();
          source = 'page';
        } else {
          if (!allowed || cliApprovals !== '1' || query.getAll('project').length !== 1 || !allowed.has(query.get('project'))
              || !await cliDecisionAuthorized(req, email, cliDecisionKey)) return forbidden();
          source = 'cli';
        }
        const body = await readJson(req);
        if (stop && source === 'cli' && (typeof body?.id !== 'string' || !/^[\w-]{1,64}$/.test(body.id))) {
          return json(res, 400, { error: 'bad-request' });
        }
        const stopId = kind === 'shares' ? (allowed ? String(body?.id ?? '') : undefined) : body?.id;
        return decide(res, query, manager, stop ? stopId : id, email, source, async () => {
          if (!stop && typeof body?.hash !== 'string') return json(res, 400, { error: 'bad-request' });
          if (kind === 'actions' && Object.keys(body).length !== 1 && (actions.isJira?.(id) || actions.isAgreedCard?.(id))) return json(res, 400, { error: 'bad-request' });
          const { status, text, action, share } = stop ? await manager.stop(email, stopId, source)
            : await manager[verb](id, email, body.hash, source);
          return json(res, status, { text, ...(action ? { action } : {}), ...(share ? { share } : {}) });
        });
      };
      return handle().catch(() => json(res, 500, { error: 'internal' }));
    }
    const prof = profiles && /^\/api\/profiles(?:\/([0-9a-f-]{36})(\/attach)?)?$/.exec(url);
    if (prof) {
      const [, pid, attach] = prof;
      const route = req.method === 'GET' && !pid ? 'profile-list' : req.method === 'POST' && !pid ? 'profile-create'
        : req.method === 'POST' && attach ? 'profile-attach' : req.method === 'DELETE' && pid && !attach ? 'profile-delete' : null;
      if (!route) { req.resume(); return json(res, 405, { error: 'method' }); }
      if (!roles.has(email, 'admin')) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
      if (route !== 'profile-list' && !sameOrigin(req)) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
      const actor = { id: email, admin_scopes: [profiles.scope] };
      readJson(req).then(async (b) => {
        b = b || {};
        const body = { profile_id: pid, ...(route === 'profile-create' ? { purpose: b.name } : route === 'profile-attach' ? { call_id: b.call_id, platform: b.platform } : {}), actor, scope: profiles.scope };
        if (route === 'profile-create' && (typeof b.name !== 'string' || !b.name || b.name.length > 100)) return json(res, 400, { error: 'bad-request' });
        if (route === 'profile-attach' && !(typeof b.call_id === 'string' && /^[\w-]{1,64}$/.test(b.call_id) && ['meet', 'zoom', 'slack', 'teams'].includes(b.platform))) return json(res, 400, { error: 'bad-request' });
        const r = await profiles.runner.call(route, body);
        if (route === 'profile-attach' && r.status === 200 && r.body && r.body.desktop_id) keepAlive(r.body.desktop_id, profiles.runner, heartbeatMs);
        return r.status === 200 ? json(res, 200, r.body) : json(res, r.status >= 400 && r.status < 500 ? r.status : 502, { error: 'runner-refused' });
      }).catch(() => json(res, 502, { error: 'runner-error' }));
      return;
    }
    if (desktop && url.startsWith('/api/desktop/')) return desktop.handle({ req, res, email, url, json, readJson });
    const project = query.get('project');
    if (allowed && req.method === 'GET' && ['/api/call/status', '/api/call/grant', '/api/call/events'].includes(url)
        && project !== null && (!allowed.has(project) || query.getAll('project').length !== 1)) {
      return json(res, 403, { error: 'project-not-allowed' });
    }
    if (call && schedule && req.method === 'GET' && url === '/api/call/grant') {
      const own = !allowed || (call.running && call.project?.id === project);
      const commands = (own && investigations?.commandTargets?.()) || [];
      const status = own ? { ...call.grantStatus(email), generation: call.generation, ...(commands.length ? { commands } : {}) }
        : { grant: null, pending: false, can_verify: false, scheduled: false, display_ready: false };
      return json(res, 200, { ...status, can_approve: roles.has(email, 'approver') });
    }
    const pairing = call && schedule && req.method === 'POST' && /^\/api\/call\/grant\/(request|verify|revoke|command)$/.exec(url);
    if (pairing) {
      // #216: a command is proposed on the page only, never by a CLI session
      if (!roles.has(email, 'approver') || !sameOriginStrict(req) || (pairing[1] === 'command' && req.headers.authorization !== undefined)) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
      readJson(req).then(async (body) => {
        if (!body || body.generation !== call.generation) return json(res, 409, { error: 'stale-generation' });
        if (allowed && call.project?.id !== query.get('project')) return json(res, 409, { error: 'not-this-project' });
        const verb = pairing[1];
        if (verb === 'command') { // #216: propose the configured test command; approval is a separate click
          if (!investigations?.requestCommand) return json(res, 404, { error: 'not-found' });
          const result = await investigations.requestCommand(email, { generation: body.generation, repository_id: body.repository_id });
          return json(res, result.status, result.status === 202 ? { ok: true } : { error: result.text });
        }
        const { status, error, grant, revoked } = await (verb === 'request' ? call.requestPairing(email, body.scope)
          : verb === 'verify' ? call.verifyPairing(email, body.code) : call.revokeGrant(email, body.grant_id));
        return json(res, status, { ...(error ? { error } : { ok: true }), ...(grant ? { grant } : {}), ...(revoked ? { revoked } : {}) });
      }).catch(() => json(res, 500, { error: 'internal' }));
      return;
    }
    const schedules = schedule && /^\/api\/call\/schedules(?:\/([\w-]{1,64}))?$/.exec(url);
    if (schedules) {
      const id = schedules[1];
      const projectId = allowed ? query.get('project') : null;
      const canApprove = roles.has(email, 'approver');
      if (req.method === 'GET' && !id) {
        if (allowed && !allowed.has(projectId)) return json(res, 403, { error: 'project-not-allowed' });
        return json(res, 200, { slots: schedule.list({ projectId }), can_approve: canApprove });
      }
      if ((req.method === 'POST' && !id) || (req.method === 'DELETE' && id)) {
        if (!canApprove || !sameOriginStrict(req)) { req.resume(); return json(res, 403, { error: 'forbidden' }); }
        if (allowed && !allowed.has(projectId)) { req.resume(); return json(res, 403, { error: 'project-not-allowed' }); }
        const failed = () => json(res, 500, { error: 'record-failed' });
        if (id) {
          req.resume();
          try {
            return schedule.remove(id, allowed ? { projectId } : undefined) ? json(res, 200, { ok: true })
              : json(res, 404, { error: 'not-found' });
          } catch { return failed(); }
        }
        readJson(req).then((body) => {
          const slot = schedule.add({ link: body?.link, starts_at: body?.starts_at, ends_at: body?.ends_at, projectId, createdBy: email });
          return slot ? json(res, 201, { slot }) : json(res, 400, { error: 'invalid-slot' });
        }).catch(failed);
        return;
      }
    }
    if (allowed && call && req.method === 'GET' && url === '/api/call/status') {
      if (project === null) return json(res, 200, { running: call.running, starting: slot.starting });
      const running = call.running && call.project?.id === project;
      return json(res, 200, { running, starting: slot.starting && !call.running, busy: call.running && !running,
        ...(running && { generation: call.generation }) });
    }
    if (call && url === '/api/call') {
      if (req.method === 'POST') {
        // #207: standalone calls are started by an approver from the page's own origin.
        if (source.kind === 'github' && !(roles.has(email, 'approver') && sameOriginStrict(req))) {
          req.resume();
          return json(res, 403, { error: 'forbidden' });
        }
        readJson(req).then((body) => {
          if (!body || !validLink(body.link)) return json(res, 400, { error: 'bad-link' });
          if (body.listen !== undefined && !['auto', 'platform', 'audio'].includes(body.listen)) return json(res, 400, { error: 'invalid-listen' });
          if (allowed && !allowed.has(body.project_id)) return json(res, 403, { error: 'project-not-allowed' });
          let choice;
          if (Object.hasOwn(body, 'provider') || Object.hasOwn(body, 'model')) {
            const approved = allowed && projectProviders(scope, body.project_id).some(({ provider, model }) =>
              provider === body.provider && model === body.model);
            if (!approved) return json(res, 403, { error: 'provider-unavailable' });
            choice = { provider: body.provider, model: body.model };
          }
          if (!zoomEnabled && platformOf(body.link) === 'zoom') return json(res, 503, { error: 'zoom-unavailable' });
          if (slot.starting || call.running) return json(res, 409, { error: 'busy' });
          let started;
          if (allowed) {
            slot.starting = true; // before any await: an overlapping start is refused
            started = bind(body.project_id).then((binding) => call.start(body.link, { listen: body.listen, binding, view: viewOf(binding),
              ...(choice ? { choice } : {}) }))
              .finally(() => { slot.starting = false; });
          } else started = call.start(body.link, { listen: body.listen });
          return started.then((generation) => json(res, 202, { ok: true, generation }), (error) => {
            if (error?.refusal || error?.message === 'project-resolve-failed') return readFailed(res)(error);
            if (error?.message === 'busy') return json(res, 409, { error: 'busy' });
            if (error?.message === 'provider-unavailable') return json(res, 403, { error: 'provider-unavailable' });
            return error?.message === 'stt-not-configured' ? json(res, 400, { error: 'stt-not-configured' }) : json(res, 500, { error: 'call-error' });
          });
        });
        return;
      }
      if (req.method === 'DELETE') {
        const stopCall = () => call.stop('requested').then(() => json(res, 200, { ok: true }), () => json(res, 500, { error: 'call-error' }));
        if (!allowed) { req.resume(); stopCall(); return; }
        // #52: Stop names the call its page saw, so it cannot end a later one
        readJson(req).then((body) => {
          if (slot.starting) return json(res, 409, { error: 'starting' });
          if (body?.generation !== call.generation) return json(res, 409, { error: 'stale-generation' });
          return stopCall();
        });
        return;
      }
    }
    if (call && req.method === 'GET' && url === '/api/call/events') {
      const generation = allowed && query.get('generation');
      if (allowed && generation !== null && (!project || query.getAll('generation').length !== 1 ||
          !/^[1-9][0-9]*$/.test(generation) || !Number.isSafeInteger(Number(generation)))) {
        return json(res, 400, { error: 'bad-request' });
      }
      res.writeHead(200, { ...HEADERS, 'Content-Type': 'text/event-stream' });
      res.write(': open\n\n');
      const write = (event) => {
        if (event.type === 'notes' && event.set?.meeting_id && !meetingAccess(email, event.set.project?.id)) return;
        if (event.action?.operation && !actions.visible(event.action, email)) return;
        if (event.type === 'action-pending' && event.action?.operation) {
          const action = actions.list(false, email).pending.find(p => p.id === event.action.id);
          if (!action) return;
          event = { ...event, action };
        }
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      };
      // #52: a project's stream carries only that project's running call, and closes when it ends
      if (allowed) {
        const type = !call.running ? (slot.starting ? 'starting' : 'idle')
          : !project || call.project?.id !== project ? 'busy'
          : generation !== null && Number(generation) !== call.generation ? 'stale-generation' : null;
        if (type) { write({ type }); return res.end(); }
      }
      for (const event of call.current()) write(event);
      if (generation) write({ type: 'replay-complete' });
      let timer = null;
      const off = call.subscribe((event) => {
        write(event);
        if (allowed && event.type === 'ended') { clearInterval(timer); off(); res.end(); }
      });
      timer = setInterval(() => res.write(': keepalive\n\n'), 15000);
      req.on('close', () => { clearInterval(timer); off(); });
      return;
    }
    if (req.method === 'GET' && NOVNC.test(url)) {
      const file = path.join(PUBLIC, url);
      if (fs.existsSync(file)) return send(res, 200, 'text/javascript; charset=utf-8', fs.readFileSync(file));
    }
    json(res, 404, { error: 'not-found' });
  });
  if (!restricted && desktop && !live) live = { isMember: desktop.isMember, openVnc: desktop.openVnc };
  if (!restricted && live) require('./live-view.js').attachLiveView(server, { roles, ...live }); // live: { isMember, openVnc }
  return server;
}

function refuseKeyEnv(env) {
  if (Object.keys(env).some(k => /confluence|atlassian/i.test(k) && /token|basic|auth|credential|key|secret|password/i.test(k)))
    throw new Error('key-in-environment');
  if (Object.keys(env).some((k) => /^CFACTORY_.*KEY/.test(k) || /^RFACTORY_AGENT.*KEY/.test(k))) throw new Error('key-in-environment');
}

function refuseJiraEnv(env) {
  if (Object.keys(env).some((k) => /jira|atlassian/i.test(k) && /token|key|secret|password/i.test(k))) {
    throw new Error('key-in-environment');
  }
}

function refuseLinearEnv(env) {
  if (Object.keys(env).some(k => /linear/i.test(k) && /token|key|secret|password/i.test(k))) throw new Error('key-in-environment');
}

function refuseGitlabEnv(env) {
  if (Object.keys(env).some((k) => /^gl_token$/i.test(k) || (/gitlab/i.test(k) && /token|key|secret|password/i.test(k)))) {
    throw new Error('key-in-environment');
  }
}

// The record exists when calls, writes, shares, investigations, lookups, notes or agents are on; only writes build a writer and its managers
// (loadScope refuses investigations without writes).
const ACTIONS_DIR = '/var/lib/rfactory/actions';
// The read account resolves the note's exact issue. Only the writer holds mutation credentials.
function jiraFollowups(scope, bindings, tokens, fetch, gatesOpen) {
  const clients = new Map();
  for (const [id, privateBinding] of Object.entries(bindings)) {
    const { email, token, cloud_id, project, issue_type_id, transition_id, destination_status_id } = privateBinding;
    const destination = { cloud_id, project, issue_type_id, transition_id, destination_status_id };
    const config = scope.projects.allow.find(p => p.id === id);
    const read = config.jira_read;
    const writer = require('../core/src/sinks/jira-write.js').createJiraWriter({
      binding: destination, credentials: { email, token }, fetch });
    const readToken = tokens[id];
    if (typeof readToken !== 'string' || !/^\S{8,}$/.test(readToken) || readToken === token) throw new Error('invalid-jira-read-token');
    const encoded = Buffer.from(read.email + ':' + readToken).toString('base64');
    async function resolve(key) {
      if (!new RegExp('^' + destination.project + '-[1-9]\\d*$').test(key)) return null;
      const root = 'https://api.atlassian.com/ex/jira/' + destination.cloud_id + '/rest/api/3/issue/';
      const signal = AbortSignal.timeout(10000);
      async function get(path, auth) {
        const response = await fetch(new URL(root + path), { method: 'GET', redirect: 'error', signal,
          headers: { Authorization: 'Basic ' + auth, Accept: 'application/json' } });
        if (response.redirected || response.status !== 200) return null;
        return require('@rfactory/core/src/sources/github-read.js').boundedJson(response, 'jira');
      }
      const issue = await get(key + '?fields=status,project,updated', encoded);
      const fields = issue?.fields;
      const numeric = value => typeof value === 'string' && /^[1-9]\d*$/.test(value);
      if (issue?.key !== key || fields?.project?.key !== destination.project || !numeric(issue.id) ||
          !numeric(fields.status?.id) || typeof fields.updated !== 'string' || !Number.isFinite(Date.parse(fields.updated))) return null;
      const workflow = await get(issue.id + '/transitions', Buffer.from(email + ':' + token).toString('base64'));
      if (!Array.isArray(workflow?.transitions)) return null;
      const matches = workflow.transitions.filter(t => t?.id === destination.transition_id);
      if (matches.length !== 1 || matches[0].isAvailable === false || matches[0].to?.id !== destination.destination_status_id) return null;
      return { key, issue_id: issue.id, updated: fields.updated, status_id: fields.status.id, status: fields.status.name,
        transition: matches[0].name, destination_status: matches[0].to.name };
    }
    clients.set(id, { destination: Object.freeze(destination), apply: writer.apply, resolve });
  }
  return id => {
    if (!gatesOpen()) return null;
    const client = clients.get(id);
    const project = scope.projects?.allow.find(p => p.id === id);
    const write = project?.jira_write;
    const dest = client?.destination;
    return dest && write && project.jira_read?.cloud_id === dest.cloud_id && project.jira_read.projects.includes(dest.project) &&
      write.project === dest.project && ['issue_type_id', 'transition_id', 'destination_status_id'].every(k => String(write[k]) === dest[k])
      ? client : null;
  };
}

async function composeWrites({ scope, source, brain, redactor, roles, dir, rebind, record = null, grants = null, meetings = null, notesPublication = null,
  confluenceToken, confluencePermission = null,
  jiraWriteBindings = {}, jiraTokens = {}, githubToken, fetch = globalThis.fetch, approverNames,
  jiraGatesOpen = () => process.env.RFACTORY_WRITES === 'on' && process.env.RFACTORY_NOTES === 'on',
  notesPublicationMode = process.env.RFACTORY_NOTES_PUBLICATION, callsEnabled = process.env.RFACTORY_CALLS === '1' }) {
  if (notesPublicationMode && !['off', 'on', 'drain'].includes(notesPublicationMode))
    throw new Error('notes-publication-mode');
  let actions = null, shares = null, investigations = null, notes = null;
  record ??= require('./actions-record.js').createRecord({ dir: dir || ACTIONS_DIR, redactor });
  if (!scope.writes_enabled) await require('./actions.js').recoverActions(record);
  if (!callsEnabled && !scope.writes_enabled && !scope.shares_enabled && !scope.lookups_enabled && !scope.notes_enabled && !scope.agents?.length) return { actions, shares, investigations };
  record.prune();
  setInterval(() => record.prune(), 86400000).unref();
  if (scope.shares_enabled) {
    shares = require('./shares.js').createShareManager({ board: () => source.boardView(), source, rebind, record, redactor, scope, approvers: roles, enabled: true });
    await shares.recover();
  }
  const mayUseMeeting = (id, email) => roles.has(email, 'member') && scope.projects?.allow.some(p => p.id === id) && meetingMember(scope, id, email);
  if (scope.writes_enabled) {
    const { createCfactoryWriter } = require('@rfactory/core/src/sinks/cfactory-write.js');
    const writer = createCfactoryWriter({ mcpUrl: scope.source.mcp_url, writeKeyFile: scope.source.write_key_file, redactor });
    const jiraFor = jiraFollowups(scope, jiraWriteBindings, jiraTokens, fetch, jiraGatesOpen);
    const names = approverNames ?? (Object.keys(jiraWriteBindings).length
      ? JSON.parse(process.env.RFACTORY_APPROVER_DISPLAY_NAMES || '{}') : {});
    let closePulls = null;
    if (scope.close_pr_evidence_enabled === true) {
      if (!githubToken) throw new Error('close-pr-evidence-token');
      const { owner, repo } = scope.source.github_read;
      const github = require('@rfactory/core/src/sources/github-read.js').createGithubRead({ token: githubToken, fetch });
      closePulls = { owner, repo, linkedPulls: (number, signal) => github.linkedPulls({ project: { github: { owner, repo } }, signal }, number) };
    }
    actions = require('./actions.js').createActionManager({ readSource: source, writer, brain, record, redactor, scope, roles, enabled: true, rebind, grants,
      jiraFor, closePulls, mayViewJira(item, email) {
        try {
          const meetingId = item.meeting_id ?? record.meetingForNote(item.set_id);
          return !!meetingId && !!email && meetings?.get(meetingId)?.projectId === item.project_id && mayUseMeeting(item.project_id, email);
        } catch { return false; }
      }, displayName: email => names?.[email] });
    await actions.recover();
    if (scope.investigations_enabled) {
      investigations = require('./investigations.js').createInvestigationManager({ readSource: source, writer, brain, shares, record, redactor, scope, roles, enabled: true, rebind, grants });
      await investigations.recover();
    }
  }
  if (scope.notes_enabled) {
    if (typeof brain?.note !== 'function') throw new Error('notes-need-brain');
    const { createCfactoryNotesPublication, createNotesPublicationSink } = require('@rfactory/core/src/sinks/cfactory-write.js');
    let publication = null;
    if (notesPublication) publication = createNotesPublicationSink(notesPublication);
    else if (notesPublicationMode === 'on' || notesPublicationMode === 'drain') {
      const { kind, mcp_url, notes_publication_key_file, key_file, write_key_file } = scope.source;
      if (kind !== 'cfactory' || !scope.projects)
        throw new Error('notes-publication-scope');
      publication = createCfactoryNotesPublication({ mcpUrl: mcp_url, notesKeyFile: notes_publication_key_file,
        redactor, otherKeyFiles: [key_file, write_key_file], drain: notesPublicationMode === 'drain' });
    }
    // No production permission tuple until the owner verifies tenant allow and deny recordings.
    const project = scope.projects?.allow.find(p => p.confluence_notes);
    let confluenceFor = null;
    if (project && confluenceToken && confluencePermission) {
      const {token_file, ...binding} = project.confluence_notes;
      const original = JSON.stringify(project.confluence_notes);
      const projectId = project.id;
      const writer = require('../core/src/sinks/confluence-write.js').createConfluenceWriter({
        binding, token:confluenceToken, permission:confluencePermission, fetch});
      confluenceFor = id => id === projectId && project.id === projectId && scope.projects.allow.includes(project) &&
        JSON.stringify(project.confluence_notes) === original && scope.notes_enabled &&
        process.env.RFACTORY_NOTES === 'on' && process.env.RFACTORY_CONFLUENCE_NOTES === 'on' ? {binding,writer} : null;
    }
    notes = require('./notes.js').createNotesManager({ record, redactor, roles, actions, publication, confluenceFor, meetings,
      mayUseMeeting });
    notes.publications?.recover().catch(() => console.error('rfactory-web: notes-publication-recovery-error'));
  }
  return { actions, shares, investigations, notes, record };
}

// #51: the read-only lookup tools and their endpoint; GitHub only when its binding is the board's own repository.
// The lookups read CFactory through their own bounded source; the app's source is untouched.
async function composeLookups({ scope, key, redactor, token, tokens = {}, jiraTokens = {},
  createSource = require('@rfactory/core/src/sources/cfactory.js').createCfactorySource,
  createJiraRead = require('@rfactory/core/src/sources/jira.js').createJiraRead }) {
  if (!scope.lookups_enabled) return null;
  const source = createSource({ mcpUrl: scope.source.mcp_url, key, repositoryId: scope.source.repository_id, redactor, bounded: true });
  await source.start();
  const { createLookups } = require('@rfactory/core/src/lookups.js');
  const { createLookupEndpoint } = require('@rfactory/core/src/lookup-endpoint.js');
  let github = null, binding = null;
  if (token) {
    const { owner, repo } = scope.source.github_read;
    if (String(await source.repositoryProject()).toLowerCase() !== `${owner}/${repo}`.toLowerCase()) throw new Error('github-binding-mismatch');
    binding = { owner, repo };
    github = require('@rfactory/core/src/sources/github-read.js').createGithubRead({ token });
  }
  const lookups = createLookups({ source, github, redactor });
  // #52: one endpoint serves every turn; a project call's context carries its own lookups, over its repositories only
  const none = { tools: () => [], call: async () => ({ error: 'lookup-refused' }) };
  const own = (ctx) => ctx.lookups || (ctx.project?.bound ? none : lookups); // a project turn never falls back to the default repository
  const endpoint = createLookupEndpoint({ lookups: { tools: (ctx) => own(ctx).tools(ctx), call: (ctx, name, args) => own(ctx).call(ctx, name, args) } });
  const lookupsFor = (binding) => {
    const selected = [];
    const allowEntry = scope.projects?.allow?.find((p) => p.id === binding.projectId);
    const candidates = binding.repositories.map((r) => {
      const config = allowEntry?.github_read?.find((g) => g.repository_id === r.id)
        ?? (r.id === scope.source.repository_id && token ? scope.source.github_read : null);
      return { repository: r, config };
    });
    const names = candidates.map(({ config, repository }) => config &&
      `${config.owner}/${config.repo}`.toLowerCase() === repository.path.toLowerCase()
      ? `${config.owner}/${config.repo}`.toLowerCase() : null);
    for (const [i, { repository, config }] of candidates.entries()) {
      if (!config) continue;
      const name = names[i];
      if (name !== repository.path.toLowerCase() || names.filter((n) => n === name).length > 1 ||
        !(repository.id === scope.source.repository_id && token ? token : tokens[repository.id])) {
        console.error(`rfactory-web: github-binding-unmatched ${repository.id}`);
        continue;
      }
      selected.push({ repositoryId: repository.id, owner: config.owner, repo: config.repo });
    }
    const clients = new Map(selected.map((g) => [`${g.owner}/${g.repo}`.toLowerCase(),
      g.repositoryId === scope.source.repository_id && token ? github
        : require('@rfactory/core/src/sources/github-read.js').createGithubRead({ token: tokens[g.repositoryId] })]));
    let jira = null, jiraBinding = null;
    const jiraConfig = allowEntry?.jira_read;
    const jiraToken = jiraConfig ? jiraTokens[binding.projectId] : null;
    if (jiraConfig && jiraToken) {
      const captured = structuredClone(jiraConfig);
      jira = createJiraRead({ binding: captured, token: jiraToken });
      jiraBinding = { projects: captured.projects };
    } else if (jiraConfig) {
      console.error(`rfactory-web: jira-token-missing ${binding.projectId}`);
    }
    return { lookups: createLookups({ source: source.forRepositories(binding.repositories.map((r) => r.id)),
      github: selected.length > 1 ? clients : clients.values().next().value ?? null, jira, redactor }), githubs: selected, jira: jiraBinding };
  };
  const lookupUrl = await endpoint.start();
  return { lookups, lookupsFor, endpoint, lookupUrl, project: { repositoryId: scope.source.repository_id, github: binding } };
}

// #27: the agents' MCP listener, over its own bounded source (views share their parent's client, so never the page's).
async function composeAgents({ scope, agents, key, redactor, call, slot, actions, shares, investigations, record, commit, meetings, port = 8090,
  createSource = require('@rfactory/core/src/sources/cfactory.js').createCfactorySource }) {
  if (!agents?.length) return null;
  const source = createSource({ mcpUrl: scope.source.mcp_url, key, repositoryId: scope.source.repository_id, redactor, bounded: true });
  await source.start();
  const reads = createReads({ scope });
  const readGrant = call?.grantStatus ? () => call.grantStatus() : undefined;
  const workspaces = scope.meeting_workspaces;
  const readMeetings = meetings && workspaces ? (id) => (Object.hasOwn(workspaces.members, id)
    ? listMeetings(meetings, id, (meetingId) => call?.meetingState?.(meetingId)).meetings : null) : undefined;
  const tools = require('./agent-tools.js').createAgentTools({ reads, source, redactor, call, readGrant, readMeetings, slot, actions, shares, investigations, record, commit });
  const endpoint = require('@rfactory/core/src/agent-endpoint.js').createAgentEndpoint({ agents, tools, port });
  const url = await endpoint.start();
  return { endpoint, url, source, close: async () => { await endpoint.close(); await source.close?.(); } };
}

async function composeStandalone({ scope, token, env, createSource }) {
  if (scope.shares_enabled || scope.lookups_enabled || env.RFACTORY_DESKTOP === '1') throw new Error('unsupported-scope');
  const kind = scope.source?.kind;
  // #207: calls only for github + claude-cli, and none of the Factory features behind them.
  if (env.RFACTORY_CALLS === '1' && (kind !== 'github' || scope.brain?.kind !== 'claude-cli' || scope.writes_enabled ||
      scope.investigations_enabled || scope.notes_enabled || scope.agents || scope.meeting_workspaces)) throw new Error('unsupported-scope');
  if (['gitlab', 'linear', 'local-git'].includes(kind)) {
    if (kind === 'linear') {
      refuseLinearEnv(env);
      if (scope.test_watch_enabled || scope.elevated_builds_enabled || scope.card_shares_enabled) throw new Error('unsupported-scope');
    }
    if ((scope.writes_enabled && kind !== 'gitlab') || scope.investigations_enabled || scope.notes_enabled ||
        scope.projects || scope.agents || scope.meeting_workspaces) throw new Error('unsupported-scope');
    if (kind === 'local-git') {
      if (scope.elevated_builds_enabled || scope.test_watch_enabled) throw new Error('unsupported-scope');
      createSource ??= require('@rfactory/core/src/sources/local-git.js').createLocalGitSource;
      return createSource({ scope });
    }
    if (!token) throw new Error(kind + '-token-missing');
    createSource ??= kind === 'linear' ? require('@rfactory/core/src/sources/linear.js').createLinearSource
      : require('@rfactory/core/src/sources/gitlab.js').createGitlabSource;
    return createSource({ scope, token });
  }
  if (scope.source?.kind === 'jira') {
    createSource ??= require('@rfactory/core/src/sources/jira.js').createJiraSource;
    if (!token) throw new Error('jira-token-missing');
    return createSource({ scope, token });
  }
  if (!token) throw new Error('github-token-missing');
  createSource ??= require('@rfactory/core/src/sources/github-web.js').createGithubSource;
  const source = createSource({ scope, bin: env.GITHUB_MCP_SERVER_BIN, token });
  await source.start();
  return source;
}

function composeTts() {
  const { createTts } = require('./tts.js');
  const tts = createTts({ voicePath: process.env.RFACTORY_VOICE });
  const maleTts = process.env.RFACTORY_VOICE_MALE && fs.existsSync(process.env.RFACTORY_VOICE_MALE)
    ? createTts({ voicePath: process.env.RFACTORY_VOICE_MALE }) : tts;
  return { tts, maleTts };
}

async function standaloneApp({ scope, source, redactor, roles, commit, env, apiKey, highlightSnapshot, call, sourceWriteToken, sourceFetch }) {
  let highlight = null;
  if (scope.summary_brain_enabled === true) {
    highlightSnapshot ??= require('@rfactory/core/src/brains/openai-compat.js').highlightSnapshot;
    highlight = snapshot => highlightSnapshot(scope.brain, snapshot, redactor, { env, apiKey });
  }
  let actions = null;
  if (scope.writes_enabled) { // #208: approved writes to the source; loadScope required the three fields
    const record = require('./actions-record.js').createRecord({ dir: env.RFACTORY_ACTIONS_DIR || ACTIONS_DIR, redactor });
    record.prune();
    setInterval(() => record.prune(), 86400000).unref();
    const sourceWriter = require('@rfactory/core/src/sinks/source-write.js').createSourceWriter({
      ...scope.source, token: sourceWriteToken, ...(sourceFetch ? { fetch: sourceFetch } : {}) });
    actions = require('./actions.js').createActionManager({ sourceWriter, record, redactor, scope, roles, enabled: true });
    await actions.recover();
  }
  return createApp({ scope, source, redactor, roles, commit, highlight, call, actions });
}

function composeProviders({ extras, redactor, fetcher }) {
  const openAi = extras.openAiKeys && ((config, snapshot, options) => require('@rfactory/core/src/brains/openai-responses.js')
    .openAiTurn(config, extras.openAiKeys.get(config.key_file), snapshot, options, { redactor }));
  const gemini = extras.googleKeys && ((config, snapshot, options) => require('../core/src/brains/gemini.js')
    .geminiTurn(config, extras.googleKeys.get(config.key_file), snapshot, options, { redactor, ...(fetcher ? { fetcher } : {}) }));
  return { openAi, gemini };
}

async function main() {
  refuseKeyEnv(process.env);
  const roles = require('@rfactory/core/src/roles.js').loadRoles(process.env);
  const { loadScope } = require('@rfactory/core/src/scope.js');
  const { makeRedactor } = require('@rfactory/core/src/redact.js');
  const secrets = [];
  const extras = {};
  const slot = { starting: false }; // one call slot, shared by the page and the agents' status
  const scope = loadScope(process.env.RFACTORY_SCOPE_FILE, process.env, secrets, extras);
  const kind = scope.source.kind;
  if (kind === 'gitlab') refuseGitlabEnv(process.env);
  if (kind === 'jira' || extras.jiraTokens) refuseJiraEnv(process.env);
  if (['jira', 'gitlab', 'github', 'linear', 'local-git'].includes(kind)) {
    const source = await composeStandalone({ scope, token: extras[`${kind}Token`], env: process.env });
    const redactor = makeRedactor(secrets);
    let call = null;
    if (process.env.RFACTORY_CALLS === '1') {
      const brain = require('@rfactory/core/src/brains/claude-cli.js').createClaudeBrain(scope, redactor);
      call = require('./call.js').createCallManager({ source, brain, ...composeTts(), avatar: scope.avatar, listen: scope.listen,
        language: scope.language, redactor, scope });
    }
    const app = await standaloneApp({ source, scope, redactor, call, roles, env: process.env, apiKey: extras.summaryKey,
      sourceWriteToken: extras.sourceWriteToken, commit: process.env.RFACTORY_COMMIT || '' });
    return app.listen(Number(process.env.PORT) || 8080, '127.0.0.1');
  }
  if (scope.source.kind !== 'cfactory' || scope.brain.kind !== 'claude-cli') throw new Error('unsupported-scope');
  // With call lookups off, loadScope validates the read mount but retains only the write binding.
  // Register the read credential before constructing any redactor, including the call brain's.
  for (const id of Object.keys(extras.jiraWriteBindings ?? {})) {
    if (extras.jiraTokens?.[id]) continue;
    const read = scope.projects.allow.find(p => p.id === id).jira_read;
    const fd = fs.openSync(read.token_file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
    try {
      const stat = fs.fstatSync(fd);
      if (!stat.isFile() || (stat.mode & 0o7777) !== 0o600) throw new Error('jira-token-file-mode');
      const token = fs.readFileSync(fd, 'utf8').trim();
      if (!/^\S{8,}$/.test(token) || Object.values(extras.jiraWriteBindings).some(w => w.token === token)) {
        throw new Error('invalid-jira-read-token');
      }
      (extras.jiraTokens ??= {})[id] = token;
      secrets.push(token, Buffer.from(read.email + ':' + token).toString('base64'));
    } finally { fs.closeSync(fd); }
  }
  const { createCfactorySource } = require('@rfactory/core/src/sources/cfactory.js');
  const { createClaudeBrain } = require('@rfactory/core/src/brains/claude-cli.js');
  const redactor = makeRedactor(secrets);
  const source = createCfactorySource({ mcpUrl: scope.source.mcp_url, key: secrets[0], repositoryId: scope.source.repository_id, redactor });
  await source.start();
  const realBrain = createClaudeBrain(scope, redactor);
  const brain = process.env.RFACTORY_BRAIN_RECORD ? recordBrain(realBrain, redactor, process.env.RFACTORY_BRAIN_RECORD) : realBrain;
  const reads = createReads({ scope });
  const dir = process.env.RFACTORY_ACTIONS_DIR || ACTIONS_DIR;
  const meetingsDir = path.join(dir, 'meetings');
  const meetings = scope.meeting_workspaces || fs.existsSync(meetingsDir) ? createMeetings({ dir: meetingsDir }) : null;
  const callsEnabled = process.env.RFACTORY_CALLS === '1';
  const callRecord = callsEnabled ? require('./actions-record.js').createRecord({ dir, redactor }) : null;
  const schedule = callsEnabled ? require('./schedule.js').createScheduleRegistry({ dir, validLink, projectMode: !!reads.allowed }) : null;
  const grants = callsEnabled ? require('./grants.js').createGrantManager({ record: callRecord, roles, schedule }) : null;
  const { actions, shares, investigations, notes, record } = await composeWrites({ scope, source, brain, redactor, roles, dir, meetings,
    confluenceToken: extras.confluenceToken, jiraWriteBindings: extras.jiraWriteBindings, jiraTokens: extras.jiraTokens,
    githubToken: extras.githubToken,
    callsEnabled, record: callRecord, grants, rebind: reads.allowed ? (id) => reads.bind(source, id) : undefined });
  if (meetings) {
    await meetings.recover((recorded, pending) => record?.meetingApproval(recorded, pending) ?? false)
      .catch(() => console.error('rfactory-web: meeting-recovery-error'));
    setInterval(() => {
      try { meetings.prune(); } catch { console.error('rfactory-web: meeting-prune-error'); }
    }, 86400000).unref();
  }
  const lookup = await composeLookups({ scope, key: secrets[0], redactor, token: extras.githubToken, tokens: extras.githubTokens, jiraTokens: extras.jiraTokens });
  console.log(lookup ? `lookups: on (factory${lookup.project.github ? ', github' : ''})` : 'lookups: off');
  let runner = null;
  if (process.env.RFACTORY_DESKTOP === '1') { // off by default: existing deployments are unchanged
    const { createRunnerClient } = require('../desktop/runner/client.js');
    runner = createRunnerClient({ url: process.env.RFACTORY_RUNNER_URL, key: process.env.RFACTORY_RUNNER_KEY,
      cert: process.env.RFACTORY_RUNNER_CERT, ca: process.env.RFACTORY_RUNNER_CA });
  }
  let desktop = null;
  let call = null;
  if (runner) {
    const guest = async (route, body) => { const r = await runner.call(route, body); if (r.status !== 200) throw new Error('runner-refused'); return r.body; };
    desktop = require('./desktop-routes.js').createDesktop({ roles, scopeName: scope.name, runner, writesEnabled: scope.writes_enabled === true,
      isAllowed: async () => true, // no per-scope action allowlist exists yet: the approver's handover hosts and the runner's network allowlist bound what can run
      cancel: (id) => guest('cancel', { desktop_id: id }), brain, redactor, projectCall: () => call?.projectCall ?? null,
      snapshot: async (view = source) => { const raw = await view.snapshot();
        return { items: raw.items, counts: summarise(raw.items), unknown: raw.items.filter((i) => i.state === 'unknown'), fetched_at: raw.fetched_at, newest_update: raw.newest_update }; },
      // revoke cancels first; the session destroys the VM if this fails or takes over 2 s
      run: (name, args, ctx) => guest('action', { desktop_id: ctx.running.desktop_id, message: { type: name, ...args, hosts: ctx.hosts } }),
      login: makeLogin(guest),
      startShare: (b) => guest('share-start', b), stopShare: (b) => guest('share-stop', b),
      destroy: (id) => runner.destroy(id), openVnc: (id) => runner.openVnc(id) });
  }
  if (callsEnabled) {
    call = require('./call.js').createCallManager({ source, brain, ...composeTts(), avatar: scope.avatar, listen: scope.listen, language: scope.language, redactor, actions, shares, investigations, notes, desktop,
      record, grants, scope, ...composeProviders({ extras, redactor }), meetings, ...(lookup ?? {}),
      ...(runner ? { runner, spawn: createVmSpawn({ runner, scope: scope.name }) } : {}) });
  }
  const commit = process.env.RFACTORY_COMMIT || '';
  const agents = await composeAgents({ scope, agents: extras.agents, key: secrets[0], redactor, call, slot, actions, shares, investigations, record, commit, meetings });
  console.log(agents ? `agents: on (${extras.agents.length})` : 'agents: off');
  return createApp({ source, scope, redactor, roles, call, schedule, actions, shares, investigations, notes, desktop, profiles: runner ? { runner, scope: scope.name } : null,
    commit, slot, meetings, zoomEnabled: Boolean(runner) && process.env.RFACTORY_ZOOM_CALLS === '1' }).listen(Number(process.env.PORT) || 8080, '127.0.0.1');
}

// The stored preview login goes through the runner's own login route; a 200 {ok:false} (the guest's fill failed) is a failure too.
function makeLogin(guest) {
  return async (b) => { const r = await guest('login', { desktop_id: b.desktop_id, profile: b.profile, hosts: b.hosts }); if (r?.ok !== true) throw new Error('login-failed'); };
}

if (require.main === module) {
  main().catch((error) => { console.error(`rfactory-web: ${String(error.message).split(':')[0]}`); process.exit(1); });
}

module.exports = { composeWrites, composeLookups, composeAgents, composeStandalone, standaloneApp, composeProviders, makeLogin, createApp, refuseKeyEnv, refuseJiraEnv, refuseGitlabEnv, refuseLinearEnv, main, recordBrain };
