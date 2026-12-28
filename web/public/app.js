'use strict';
// Every node is built with createElement and textContent; nothing is parsed as markup.
const SECTIONS = ['done', 'in_progress', 'blocked', 'left'];
const STANDUP_SECTIONS = ['done', 'now', 'missing', 'next', 'issues', 'unknown'];
const ISSUE_URL = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/\d+$/;
const GITLAB_ITEM_URL = /^https:\/\/gitlab\.com\/(?:[\w.-]+\/){2,20}-\/(?:issues|merge_requests)\/\d+$/;
const STALE_DAYS = 7;

function renderFooter(doc, commit = '') {
  const footer = doc.getElementById('source-footer');
  footer.textContent = 'RFactory is free software (AGPL-3.0). Source: ';
  const link = doc.createElement('a');
  link.textContent = 'github.com/olafkfreund/RFactory';
  link.setAttribute('href', `https://github.com/olafkfreund/RFactory${commit ? `/tree/${commit}` : ''}`);
  footer.appendChild(link);
}

function el(doc, tag, text, className) {
  const node = doc.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// "just now", "3 min ago", "5 h ago", "49 days ago"
function ago(iso, now) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return 'unknown';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

function clock(iso) {
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? String(iso) : t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function day(iso) {
  const t = new Date(iso);
  return Number.isNaN(t.getTime()) ? String(iso) : t.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderItem(doc, item) {
  const li = el(doc, 'li', undefined, 'card');
  li.appendChild(el(doc, 'span', item.id, 'card-key'));
  const title = item.title || '(no title)';
  const kind = sourceKinds.get(doc);
  const linkable = typeof item.url === 'string' && (
    kind === 'gitlab' ? GITLAB_ITEM_URL.test(item.url)
    : kind !== 'jira' && kind !== 'linear' && kind !== 'local-git' && ISSUE_URL.test(item.url)
  );
  if (linkable) {
    const a = el(doc, 'a', title, 'card-title');
    a.setAttribute('href', item.url);
    li.appendChild(a);
  } else li.appendChild(el(doc, 'span', title, 'card-title'));
  if ((item.state === 'unknown' || kind === 'linear') && item.source_state) li.appendChild(el(doc, 'div', `state shown as: ${item.source_state}`, 'evidence'));
  for (const line of item.evidence || []) li.appendChild(el(doc, 'div', line, 'evidence'));
  return li;
}

function renderRow(doc, row) {
  const li = el(doc, 'li', undefined, 'card');
  // a button, so the card review opens from the keyboard too
  const key = el(doc, row.card_key ? 'button' : 'span', row.card_key, 'card-key');
  if (row.card_key) { key.setAttribute('type', 'button'); key.addEventListener('click', () => loadReviewCard(doc, row.card_key)); }
  li.appendChild(key);
  const title = row.title || '(no title)';
  if (typeof row.url === 'string' && ISSUE_URL.test(row.url)) {
    const a = el(doc, 'a', title, 'card-title');
    a.setAttribute('href', row.url);
    li.appendChild(a);
  } else li.appendChild(el(doc, 'span', title, 'card-title'));
  if (row.status && !['done', 'in_progress', 'ready', 'blocked'].includes(row.status)) {
    li.appendChild(el(doc, 'div', `status: ${row.status}`, 'evidence'));
  }
  if (row.why) li.appendChild(el(doc, 'div', row.why, 'evidence'));
  return li;
}

function fill(doc, id, items, rowFn = renderItem, countValue) {
  const sec = doc.getElementById(id);
  if (!sec) return;
  const ul = sec.querySelector('ul');
  while (ul.firstChild) ul.removeChild(ul.firstChild);
  for (const item of items) ul.appendChild(rowFn(doc, item));
  if (!items.length) ul.appendChild(el(doc, 'li', 'None', 'none'));
  const count = doc.getElementById(`${id}-count`);
  if (count) count.textContent = String(countValue !== undefined ? countValue : items.length);
}

// the count tile in the stats bar follows its section's visibility
function tile(doc, id, hidden) {
  const count = doc.getElementById(`${id}-count`);
  if (count && count.parentNode && count.parentNode.classList?.contains('stat')) count.parentNode.hidden = hidden;
}

function render(doc, data, now = Date.now()) {
  if (data.standup) {
    const st = data.standup;
    const counts = st.counts || {};
    for (const s of ['in_progress', 'blocked', 'left']) {
      const sec = doc.getElementById(s);
      if (sec) sec.hidden = true;
      tile(doc, s, true);
    }
    for (const s of STANDUP_SECTIONS) {
      tile(doc, s, false);
      const sec = doc.getElementById(s);
      if (sec) sec.hidden = false;
      const list = st[s] || [];
      fill(doc, s, list, renderRow, counts[s] !== undefined ? counts[s] : list.length);
    }
    tile(doc, 'backlog', false);
    const backlog = doc.getElementById('backlog-count');
    if (backlog) backlog.textContent = String(counts.backlog || 0);
    const fetched = st.fetched_at || data.fetched_at;
    const freshness = st.freshness || data.freshness || { state: 'unavailable', last_polled_at: null };
    const conflicting = st.conflicting !== undefined ? st.conflicting : (data.conflicting || 0);
    const poll = freshness.last_polled_at
      ? `last issue poll ${clock(freshness.last_polled_at)} (${ago(freshness.last_polled_at, now)})`
      : 'last issue poll none';
    doc.getElementById('age').textContent = `As of ${clock(fetched)} (${ago(fetched, now)}) · issue data ${freshness.state} · ${poll} · ${conflicting} conflicting`;
    const pill = doc.getElementById('stale');
    if (pill) pill.hidden = freshness.state !== 'stale'; // "unavailable" is in the age line, not a stale pill
    const headline = data.headline !== undefined ? data.headline : data.summary;
    doc.getElementById('summary').textContent = headline || (data.summary_error ? `No summary (${data.summary_error}). The board above is still current.` : '');
    doc.getElementById('destination').textContent = 'Summary built by the server from the board.';
    const card = doc.getElementById('summary-card');
    if (card) card.hidden = false;
    return;
  }
  for (const s of ['now', 'missing', 'next', 'issues']) {
    const sec = doc.getElementById(s);
    if (sec) sec.hidden = true;
    tile(doc, s, true);
  }
  tile(doc, 'backlog', true);
  for (const s of SECTIONS) {
    tile(doc, s, false);
    const sec = doc.getElementById(s);
    if (sec) sec.hidden = false;
    fill(doc, s, data.items.filter((i) => i.state === s));
  }
  fill(doc, 'unknown', data.unknown);
  const jira = sourceKinds.get(doc) === 'jira';
  const linear = sourceKinds.get(doc) === 'linear';
  const localGit = sourceKinds.get(doc) === 'local-git';
  const noun = localGit ? 'branch' : jira || linear ? 'issue' : 'card';
  const newest = data.newest_update
    ? `newest ${noun} update ${day(data.newest_update)}, ${ago(data.newest_update, now)}`
    : `no ${noun} updates`;
  const stale = data.newest_update && now - Date.parse(data.newest_update) > STALE_DAYS * 86400000;
  doc.getElementById('age').textContent = `As of ${clock(data.fetched_at)} (${ago(data.fetched_at, now)}) · ${newest}`;
  const pill = doc.getElementById('stale');
  if (pill) pill.hidden = !stale;
  doc.getElementById('summary').textContent = data.summary && data.summary_error
    ? `${data.summary} No highlights (${data.summary_error}).`
    : data.summary || (data.summary_error ? `No summary (${data.summary_error}). The ${linear ? 'issue list' : jira || localGit ? 'list' : 'board'} above is still current.` : '');
  doc.getElementById('destination').textContent = sourceKinds.has(doc) && data.destination && !['the server', 'the call'].includes(data.destination)
    ? `Summary counts by the server; highlights chosen by ${data.destination} and checked against the list.`
    : sourceKinds.has(doc) && data.destination === 'the call' ? 'Answer given in the call.'
    : linear ? 'Summary by the server. Counts are taken from Linear issue workflow states.' : localGit ? 'Branch counts are inferred from the local clone.' : jira
    ? 'Summary by the server; counts are taken from Jira.'
    : `Summary by ${data.destination}; card keys, states and counts are checked against the board.`;
  const card = doc.getElementById('summary-card');
  if (card) card.hidden = false;
}

// #52: one project per page load (the picker navigates), so nothing on the page ever has to be reset
const projectIds = new WeakMap();
const sourceKinds = new WeakMap(); // standalone source kind per document ('github' | 'jira' | 'gitlab' | 'linear' | 'local-git'): no review, no call, no approval lists
const scoped = (doc, url) => (projectIds.has(doc)
  ? `${url}${url.includes('?') ? '&' : '?'}project=${encodeURIComponent(projectIds.get(doc))}`
  : url);
const scopeWith = (projectId, url) => (projectId !== undefined
  ? `${url}${url.includes('?') ? '&' : '?'}project=${encodeURIComponent(projectId)}`
  : url);
const UNAVAILABLE = "This project isn't available for calls";
const PROVIDER_UNAVAILABLE = 'The selected provider is not available for this project.';
const PROVIDER_LABELS = { anthropic: 'Claude', openai: 'OpenAI', google: 'Gemini' };
const providerStatuses = new WeakMap();

function formatProvider(provider, model) {
  if (!Object.hasOwn(PROVIDER_LABELS, provider)) return '';
  const name = PROVIDER_LABELS[provider];
  return model && model !== 'default' ? `${name} (${model})` : name;
}

function validProviders(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const { provider, model } = entry;
    if (!Object.hasOwn(PROVIDER_LABELS, provider) || typeof model !== 'string' || !model.trim()) continue;
    const key = `${provider}:${model}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ provider, model });
  }
  return out;
}

async function run(doc) {
  const status = doc.getElementById('status');
  const button = doc.getElementById('run');
  status.textContent = 'Running the standup… this can take up to a minute.';
  button.disabled = true;
  const shortcut = projectIds.has(doc) && doc.getElementById('project-board-link');
  try {
    const response = await fetch(scoped(doc, '/api/standup'), { method: 'POST' });
    const data = await response.json();
    if (!response.ok) status.textContent = `Failed: ${data.error}`;
    else { render(doc, data); status.textContent = ''; }
    if (shortcut) shortcut.hidden = !response.ok;
  } catch { if (shortcut) shortcut.hidden = true; status.textContent = 'Failed: network'; }
  if (!sourceKinds.has(doc)) loadReview(doc);
  button.disabled = false;
}

function clear(node) {
  if (!node) return;
  while (node.firstChild) node.removeChild(node.firstChild);
}

function renderReview(doc, data, now = Date.now()) {
  const panel = doc.getElementById('review');
  if (panel) panel.hidden = false;
  const status = doc.getElementById('review-status');
  if (status) status.textContent = '';
  const freshness = data.freshness || { state: 'unavailable', last_polled_at: null };
  const poll = freshness.last_polled_at
    ? `last issue poll ${clock(freshness.last_polled_at)} (${ago(freshness.last_polled_at, now)})`
    : 'last issue poll none';
  const fetched = data.fetched_at ? `As of ${clock(data.fetched_at)} (${ago(data.fetched_at, now)}) · ` : '';
  const conflicting = data.conflicting !== undefined ? ` · ${data.conflicting} conflicting` : '';
  const meta = doc.getElementById('review-meta');
  if (meta) meta.textContent = `${fetched}issue data ${freshness.state} · ${poll}${conflicting}`;
  const prov = doc.getElementById('review-provenance');
  if (prov) prov.textContent = data.provenance_note || '';
  const stagesEl = doc.getElementById('review-stages');
  if (stagesEl) {
    clear(stagesEl);
    const stages = data.stages || {};
    for (const stage of ['plan', 'code', 'test']) {
      const counts = stages[stage] || {};
      const entries = Object.entries(counts).map(([k, v]) => `${v} ${k}`);
      stagesEl.appendChild(el(doc, 'div', `${stage}: ${entries.length ? entries.join(', ') : '0'}`, 'evidence'));
    }
  }
  for (const [id, list, fmt] of [
    ['review-failed', data.failed || [], (item) => `${item.stage}: failed`],
    ['review-active', data.active || [], (item) => `${item.stage}: ${item.status}`],
  ]) {
    const ul = doc.getElementById(id);
    if (!ul) continue;
    clear(ul);
    for (const item of list) {
      const li = el(doc, 'li', undefined, 'card');
      const btn = el(doc, 'button', item.card_key, 'btn');
      btn.setAttribute('type', 'button');
      btn.addEventListener('click', () => loadReviewCard(doc, item.card_key));
      li.appendChild(btn);
      li.appendChild(el(doc, 'span', item.title || '(no title)', 'card-title'));
      li.appendChild(el(doc, 'div', fmt(item), 'evidence'));
      ul.appendChild(li);
    }
    if (!list.length) ul.appendChild(el(doc, 'li', 'None', 'none'));
  }
}

async function loadReview(doc, now = Date.now()) {
  const panel = doc.getElementById('review');
  const status = doc.getElementById('review-status');
  try {
    const r = await fetch(scoped(doc, '/api/review'));
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (panel) panel.hidden = false;
      if (status) {
        status.textContent = r.status === 502
          ? `Factory data unavailable (${data.error || 'source-error'})`
          : `Failed: ${data.error || r.status}`;
      }
      return;
    }
    renderReview(doc, data, now);
  } catch {
    if (panel) panel.hidden = false;
    if (status) status.textContent = 'Failed: network';
  }
}

// #28: upstream values are text only; a branch or PR is never turned into a link
function renderAttempts(doc, body, data) {
  if (data.attempts_note) body.appendChild(el(doc, 'div', data.attempts_note, 'fine'));
  if (!data.attempts) return;
  for (const [stage, label] of [['plan', 'plan'], ['code', 'build'], ['test', 'test']]) {
    body.appendChild(el(doc, 'div', `${label} attempts`, 'who'));
    const ul = el(doc, 'ul');
    const list = Array.isArray(data.attempts[stage]) ? data.attempts[stage] : [];
    for (const a of list) {
      const li = el(doc, 'li', undefined, 'card');
      const line = (text) => li.appendChild(el(doc, 'div', text, 'evidence'));
      line(`${a.status || 'no status'} · task ${a.task_id} · ${a.observed_at ? `observed ${a.observed_at}` : 'not observed yet'}`);
      if (a.branch) line(`branch: ${a.branch}`);
      if (a.pr_ref) line(`pr: ${a.pr_ref}`);
      if (a.tests_passed != null || a.tests_failed != null) line(`tests: ${a.tests_passed ?? '?'} passed, ${a.tests_failed ?? '?'} failed`);
      for (const name of a.failing_tests || []) line(`failing: ${name}`);
      if (a.failing_tests_omitted) line(`${a.failing_tests_omitted} more failing tests not shown`);
      for (const f of a.findings || []) {
        line(`${f.lens} · ${f.severity}: ${f.title}`);
        if (f.detail) line(f.detail);
      }
      if (a.findings_omitted) line(`${a.findings_omitted} more findings not shown`);
      if (a.approval_pending) line('approval pending');
      ul.appendChild(li);
    }
    if (!list.length) ul.appendChild(el(doc, 'li', 'None', 'none'));
    const omitted = data.attempts_omitted?.[stage];
    if (omitted) ul.appendChild(el(doc, 'li', `${omitted} older attempts not shown`, 'none'));
    body.appendChild(ul);
  }
  if (data.attempts_caveat) body.appendChild(el(doc, 'div', data.attempts_caveat, 'fine'));
}

function renderReviewCard(doc, data) {
  const panel = doc.getElementById('review-card');
  if (panel) panel.hidden = false;
  const status = doc.getElementById('review-card-status');
  if (status) status.textContent = '';
  const body = doc.getElementById('review-card-body');
  if (!body) return;
  clear(body);
  body.appendChild(el(doc, 'span', data.card_key || '', 'card-key'));
  const title = data.title || '(no title)';
  if (typeof data.url === 'string' && ISSUE_URL.test(data.url)) {
    const a = el(doc, 'a', title, 'card-title');
    a.setAttribute('href', data.url);
    body.appendChild(a);
  } else body.appendChild(el(doc, 'span', title, 'card-title'));
  body.appendChild(el(doc, 'div', `status: ${data.status ?? ''} · priority: ${data.priority ?? 'none'} · tier: ${data.tier ?? 'none'}`, 'evidence'));
  if (data.github_sync_error) body.appendChild(el(doc, 'div', `github_sync_error: ${data.github_sync_error}`, 'evidence'));
  body.appendChild(el(doc, 'div', data.description || '(no description)', 'evidence'));
  const criteriaUl = el(doc, 'ul');
  const criteria = Array.isArray(data.acceptance_criteria) ? data.acceptance_criteria : [];
  for (const c of criteria) criteriaUl.appendChild(el(doc, 'li', c, 'evidence'));
  if (!criteria.length) criteriaUl.appendChild(el(doc, 'li', 'None', 'none'));
  body.appendChild(criteriaUl);
  const stagesUl = el(doc, 'ul');
  const stages = Array.isArray(data.stages) ? data.stages : [];
  for (const s of stages) {
    const li = el(doc, 'li', undefined, 'card');
    li.appendChild(el(doc, 'div', `${s.stage} (${s.service || 'none'}): ${s.status || ''}`, 'evidence'));
    if (s.dispatched_at) li.appendChild(el(doc, 'div', `dispatched_at: ${s.dispatched_at}`, 'evidence'));
    if (s.detail) li.appendChild(el(doc, 'div', s.detail, 'evidence'));
    if (s.ref) li.appendChild(el(doc, 'div', `ref: ${s.ref}`, 'evidence'));
    stagesUl.appendChild(li);
  }
  if (!stages.length) stagesUl.appendChild(el(doc, 'li', 'None', 'none'));
  body.appendChild(stagesUl);
  renderAttempts(doc, body, data);
  const disc = data.discussion || {};
  if (disc.note) body.appendChild(el(doc, 'div', disc.note, 'evidence'));
  if (disc.synced_at) body.appendChild(el(doc, 'div', `synced_at: ${disc.synced_at}`, 'evidence'));
  const commentsUl = el(doc, 'ul');
  const comments = Array.isArray(disc.comments) ? disc.comments : [];
  for (const c of comments) {
    const li = el(doc, 'li', undefined, 'card');
    li.appendChild(el(doc, 'div', `${c.author || ''} · ${c.created_at || ''}`, 'who'));
    li.appendChild(el(doc, 'div', c.body || '', 'evidence'));
    if (c.url) li.appendChild(el(doc, 'div', c.url, 'fine'));
    commentsUl.appendChild(li);
  }
  body.appendChild(commentsUl);
  const notIn = Array.isArray(data.not_in_card_data) && data.not_in_card_data.length
    ? `${data.not_in_card_data.join(', ')}: not in the card data (olafkfreund/CFactory#583)`
    : 'not in the card data (olafkfreund/CFactory#583)';
  body.appendChild(el(doc, 'div', notIn, 'fine'));
  if (data.provenance_note) body.appendChild(el(doc, 'div', data.provenance_note, 'fine'));
}

const reviewSeq = new WeakMap();
async function loadReviewCard(doc, card_key) {
  const panel = doc.getElementById('review-card');
  if (panel) panel.hidden = false;
  const status = doc.getElementById('review-card-status');
  const body = doc.getElementById('review-card-body');
  clear(body);
  if (status) status.textContent = '';
  // only the latest click may fill the panel; a slower earlier response is dropped
  const seq = (reviewSeq.get(doc) || 0) + 1;
  reviewSeq.set(doc, seq);
  try {
    const r = await fetch(scoped(doc, `/api/review/${encodeURIComponent(card_key)}?attempts=1`));
    const data = await r.json().catch(() => ({}));
    if (reviewSeq.get(doc) !== seq) return;
    if (r.status === 404) {
      if (status) status.textContent = 'not in this project';
      return;
    }
    if (r.status === 502) {
      if (status) status.textContent = `Factory data unavailable (${data.error || 'source-error'})`;
      return;
    }
    if (!r.ok) {
      if (status) status.textContent = `Failed: ${data.error || r.status}`;
      return;
    }
    renderReviewCard(doc, data);
  } catch {
    if (reviewSeq.get(doc) !== seq) return;
    if (status) status.textContent = 'Failed: network';
  }
}

// Actions: one store per document, keyed by id so a replayed event and the first render cannot duplicate.
const stores = new WeakMap();
const storeOf = (doc) => { if (!stores.has(doc)) stores.set(doc, { items: new Map(), agreedDeadlines: new Map(), canApprove: false }); return stores.get(doc); };
const JIRA_KEY = /^[A-Z][A-Z0-9_]{1,19}-[1-9]\d*$/;
const JIRA_PROJECT = /^[A-Z][A-Z0-9_]{1,19}$/;
const JIRA_DONE_NOTE = /^([A-Z][A-Z0-9_]{1,19}-[1-9]\d*) (?:is )?done[.!]?$/i;
const JIRA_STATES = new Set(['done', 'failed', 'refused', 'uncertain', 'rejected', 'expired']);

function jiraOperation(a) {
  if (a.operation === 'create' || a.action === 'jira_create') return 'create';
  if (a.operation === 'transition' || a.action === 'jira_transition') return 'transition';
  return null;
}

function jiraCleanNoteText(text) {
  return typeof text === 'string' && !!text.trim() && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(text) &&
    !/[^\s@]+@[^\s@]+/u.test(text) && !text.includes('[redacted]');
}

function jiraNoteEligible(set, n) {
  const project = typeof set.jira_project === 'string' && JIRA_PROJECT.test(set.jira_project) ? set.jira_project : null;
  if (!project || n.redacted || !jiraCleanNoteText(n.text)) return { create: false, transition: false };
  const create = n.kind === 'action' && [...n.text].length <= 200;
  const match = JIRA_DONE_NOTE.exec(n.text.trim());
  const key = match?.[1];
  const refs = [...(Array.isArray(n.cards) ? n.cards : []), ...(Array.isArray(n.unknown_cards) ? n.unknown_cards : [])];
  const transition = !!key && key.startsWith(`${project}-`) && !refs.some((k) => k !== key);
  return { create, transition };
}

function renderJiraAction(doc, a, op, store, now) {
  const li = el(doc, 'li', undefined, 'card');
  const args = a.args && typeof a.args === 'object' ? a.args : {};
  const resultKey = typeof a.issue_key === 'string' && JIRA_KEY.test(a.issue_key) ? a.issue_key : '';
  const targetKey = typeof args.key === 'string' && JIRA_KEY.test(args.key) ? args.key : '';
  const badge = resultKey ? `Jira ${resultKey}` : targetKey ? `Jira ${targetKey}` : args.project ? `Jira ${args.project}` : 'Jira';
  li.appendChild(el(doc, 'span', badge, 'card-key'));
  const heading = a.description || (a.effects && a.effects.text) || (op === 'create' ? 'Create Jira issue' : 'Transition Jira issue');
  li.appendChild(el(doc, 'span', heading, 'action-text'));
  li.appendChild(el(doc, 'div', `Operation: ${op === 'create' ? 'Create Jira issue' : 'Transition Jira issue'}`, 'evidence'));
  if (args.cloud_id) li.appendChild(el(doc, 'div', `Jira site: ${args.cloud_id}`, 'evidence'));
  if (args.project) li.appendChild(el(doc, 'div', `Jira project: ${args.project}`, 'evidence'));
  if (op === 'create') {
    if (args.issue_type_id) li.appendChild(el(doc, 'div', `Issue type: ${args.issue_type_id}`, 'evidence'));
    if (args.summary) li.appendChild(el(doc, 'div', `Summary: ${args.summary}`, 'evidence'));
  } else {
    if (args.key) li.appendChild(el(doc, 'div', `Issue: ${args.key}`, 'evidence'));
    if (args.status) li.appendChild(el(doc, 'div', `Current status: ${args.status}`, 'evidence'));
    if (args.transition || args.transition_id) {
      const label = args.transition ? `${args.transition}${args.transition_id ? ` (${args.transition_id})` : ''}` : String(args.transition_id);
      li.appendChild(el(doc, 'div', `Transition: ${label}`, 'evidence'));
    }
    if (args.destination_status || args.destination_status_id) {
      const label = args.destination_status
        ? `${args.destination_status}${args.destination_status_id ? ` (${args.destination_status_id})` : ''}`
        : String(args.destination_status_id);
      li.appendChild(el(doc, 'div', `Destination status: ${label}`, 'evidence'));
    }
  }
  if (typeof a.attribution === 'string' && a.attribution) {
    const placement = a.attribution_placement === 'description' ? 'description'
      : a.attribution_placement === 'comment' ? 'comment' : '';
    li.appendChild(el(doc, 'div', `Attribution${placement ? ` (${placement})` : ''}: ${a.attribution}`, 'evidence'));
  }
  li.appendChild(el(doc, 'div', `Effects: ${a.effects && a.effects.text ? a.effects.text : 'none'}`, 'evidence'));
  if (a.proposed_by) li.appendChild(el(doc, 'div', `Proposed by ${a.proposed_by}`, 'evidence'));
  if (a.state === 'pending') {
    const left = Math.max(0, Math.round((Date.parse(a.expires_at) - now) / 60000));
    li.appendChild(el(doc, 'div', `${left} min left`, 'evidence'));
    if (store.canApprove) {
      if (typeof a.hash === 'string' && a.hash && typeof a.attribution === 'string' && a.attribution) {
        const row = el(doc, 'div', undefined, 'action-buttons');
        for (const verb of ['approve', 'reject']) {
          const b = el(doc, 'button', verb === 'approve' ? 'Approve' : 'Reject', 'btn');
          b.setAttribute('type', 'button');
          b.addEventListener('click', () => decide(doc, a, verb));
          row.appendChild(b);
        }
        li.appendChild(row);
      } else {
        li.appendChild(el(doc, 'div', 'Approval unavailable: approver display name is not configured.', 'evidence'));
      }
    }
  } else {
    const safeState = JIRA_STATES.has(a.state) ? a.state : 'unknown';
    const resultText = safeState === 'done' && resultKey ? `Result: done (${resultKey})`
      : safeState === 'uncertain' ? 'Result: uncertain (check Jira before retrying)'
        : `Result: ${safeState}`;
    li.appendChild(el(doc, 'div', resultText, 'evidence'));
  }
  return li;
}

// Approve and Reject, or the result of a decided card
function actionState(doc, li, a, store) {
  if (a.state !== 'pending') {
    li.appendChild(el(doc, 'div', `${a.state}${a.detail ? `: ${a.detail}` : ''}`, 'evidence'));
  } else if (store.canApprove) {
    const row = el(doc, 'div', undefined, 'action-buttons');
    for (const verb of ['approve', 'reject']) {
      const b = el(doc, 'button', verb === 'approve' ? 'Approve' : 'Reject', 'btn');
      b.setAttribute('type', 'button');
      b.addEventListener('click', () => decide(doc, a, verb));
      row.appendChild(b);
    }
    li.appendChild(row);
  }
}

// #208: a standalone change to the source itself
function renderSourceAction(doc, a, store, now) {
  const li = el(doc, 'li', undefined, 'card');
  li.appendChild(el(doc, 'span', a.args.number ? `#${a.args.number}` : 'new issue', 'card-key'));
  li.appendChild(el(doc, 'span', a.description || a.effects?.text || a.action, 'action-text'));
  if (a.issue_title) li.appendChild(el(doc, 'div', `Issue: ${a.issue_title}`, 'evidence'));
  li.appendChild(el(doc, 'pre', JSON.stringify({ action: a.action, args: a.args }, null, 2), 'action-payload'));
  li.appendChild(el(doc, 'div', `Repository: ${a.repository_path}`, 'evidence'));
  li.appendChild(el(doc, 'div', `Proposed by ${a.proposed_by}`, 'evidence'));
  if (a.state === 'pending') li.appendChild(el(doc, 'div', `${Math.max(0, Math.round((Date.parse(a.expires_at) - now) / 60000))} min left`, 'evidence'));
  actionState(doc, li, a, store);
  return li;
}

function renderAction(doc, a, store, now) {
  const op = jiraOperation(a);
  if (op) return renderJiraAction(doc, a, op, store, now);
  if (a.source_kind) return renderSourceAction(doc, a, store, now);
  const li = el(doc, 'li', undefined, 'card');
  li.appendChild(el(doc, 'span', a.card_key || 'new card', 'card-key'));
  if (a.evidence) {
    li.appendChild(el(doc, 'div', `Verdict: ${a.evidence.verdict}`, 'evidence'));
    for (const s of a.evidence.stages || []) li.appendChild(el(doc, 'div', `${s.stage}: ${s.status}`, 'evidence'));
    li.appendChild(el(doc, 'div', `Source: CFactory card, read ${a.proposed_at}`, 'evidence'));
    if (a.evidence.note) li.appendChild(el(doc, 'div', a.evidence.note, 'evidence'));
    li.appendChild(el(doc, 'div', `Pull request: ${a.evidence.pull_request}.`, 'evidence'));
  }
  li.appendChild(el(doc, 'span', a.description || `${a.action} ${a.card_key || ''}`.trim(), 'action-text'));
  let args = a.args;
  if (args?.description !== undefined) {
    const { description, ...otherArgs } = args;
    args = otherArgs;
    if (a.action === 'update_card') {
      li.appendChild(el(doc, 'div', 'Current description'));
      li.appendChild(el(doc, 'pre', a.prior_description || '(empty)', 'action-payload'));
    }
    li.appendChild(el(doc, 'div', 'Proposed description'));
    li.appendChild(el(doc, 'pre', description, 'action-payload'));
    if (a.issue_ref) li.appendChild(el(doc, 'div', `Linked issue ${a.issue_ref}. Sync replaces the whole visible issue body, including any sections omitted here.`, 'evidence'));
    li.appendChild(el(doc, 'div', 'RFactory retains the description preview in the action record for 90 days.', 'evidence'));
  }
  if (a.action === 'comment_card') {
    const { body, ...otherArgs } = args;
    args = otherArgs;
    li.appendChild(el(doc, 'div', 'Comment'));
    li.appendChild(el(doc, 'pre', body, 'action-payload'));
    li.appendChild(el(doc, 'div', `Posts to ${a.issue_ref}.`, 'evidence'));
    li.appendChild(el(doc, 'div', 'RFactory retains the comment in the action record for 90 days.', 'evidence'));
  }
  if (a.action === 'revise_plan') {
    const { change, ...otherArgs } = args;
    args = otherArgs;
    const { text, card_description, issue_ref, description } = a.plan;
    for (const [title, value] of [['Requested change', change], ['The plan now', text || '(empty)'], ['New card description', description]]) {
      li.appendChild(el(doc, 'div', title));
      li.appendChild(el(doc, 'pre', value, 'action-payload'));
    }
    if (text !== (card_description ?? '')) li.appendChild(el(doc, 'div', "The new plan is made from the card's text, not from the plan's own text.", 'evidence'));
    if (issue_ref) li.appendChild(el(doc, 'div', `CFactory can replace the whole visible body of its linked issue ${issue_ref} if sync is enabled.`, 'evidence'));
    li.appendChild(el(doc, 'div', 'RFactory retains the change, the plan and the description in the action record for 90 days.', 'evidence'));
  }
  li.appendChild(el(doc, 'pre', JSON.stringify({ action: a.action, args, card_key: a.card_key }, null, 2), 'action-payload'));
  li.appendChild(el(doc, 'div', `Effects: ${a.effects && a.effects.text ? a.effects.text : 'none'}`, 'evidence'));
  if (a.repository_path) li.appendChild(el(doc, 'div', `Repository: ${a.repository_path}`, 'evidence'));
  const proposer = a.origin?.kind === 'mcp' ? `Proposed by agent key ${a.origin.key_name}`
    : `Proposed by ${a.proposed_by} (display name, not verified)`;
  li.appendChild(el(doc, 'div', proposer, 'evidence'));
  if (a.state === 'pending') {
    const remaining = Date.parse(a.expires_at) - now;
    const left = Math.max(0, Math.round(remaining / 60000));
    li.appendChild(el(doc, 'div', `${left} min left`, 'evidence'));
    if (a.action === 'stop_stage' && a.stop)
      li.appendChild(el(doc, 'div', `Run ${a.stop.run_id}, revision ${a.stop.revision}, ${a.stop.status}`, 'evidence'));
    if (store.canApprove && !(a.origin === 'approved_note' && remaining <= 0)) {
      const row = el(doc, 'div', undefined, 'action-buttons');
      for (const verb of ['approve', 'reject']) {
        const b = el(doc, 'button', verb === 'approve' ? 'Approve' : 'Reject', 'btn');
        b.setAttribute('type', 'button');
        b.addEventListener('click', () => decide(doc, a, verb));
        row.appendChild(b);
      }
      li.appendChild(row);
    }
  } else li.appendChild(el(doc, 'div', `${a.state}${a.detail ? `: ${a.detail}` : ''}`, 'evidence'));
  return li;
}

function renderActions(doc, now = Date.now()) {
  const store = storeOf(doc);
  const all = [...store.items.values()];
  const pending = all.filter((a) => a.state === 'pending');
  const history = all.filter((a) => a.state !== 'pending').reverse();
  for (const [id, list] of [['actions-pending', pending], ['actions-history', history]]) {
    const ul = doc.getElementById(id);
    while (ul.firstChild) ul.removeChild(ul.firstChild);
    for (const a of list) ul.appendChild(renderAction(doc, a, store, now));
    if (!list.length) ul.appendChild(el(doc, 'li', 'None', 'none'));
  }
  doc.getElementById('actions-count').textContent = String(pending.length);
  doc.getElementById('actions').hidden = !store.writes && !all.length && !pending.length;
  if (store.writes) doc.getElementById('propose').hidden = !store.canApprove;
  doc.getElementById('history').hidden = !history.length;
}

function handleAction(doc, event, now) {
  const a = event.action;
  if (!a || typeof a.id !== 'string') return;
  storeOf(doc).items.set(a.id, a);
  renderActions(doc, now);
}

// the reply to approve, reject or stop, for actions, shares and investigations
const decided = (r, body) => r.status === 409 && body.error === 'not-this-project' ? "This belongs to another project's call."
  : body.text || (r.ok ? 'Done.' : `Failed: ${body.error || r.status}`);

async function decide(doc, a, verb) {
  if (typeof a.hash !== 'string' || !a.hash) return;
  const status = doc.getElementById('actions-status');
  try {
    const r = await fetch(scoped(doc, `/api/actions/${encodeURIComponent(a.id)}/${verb}`), { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' }, body: JSON.stringify({ hash: a.hash }) });
    const body = await r.json();
    status.textContent = decided(r, body);
  } catch { status.textContent = 'Failed: network'; }
  if (a.origin === 'approved_note') await Promise.all([loadActions(doc, true), loadNotes(doc)]);
  if (a.source_kind) await loadActions(doc); // source pages have no event stream
}

async function loadActions(doc, postCallOnly = false) {
  const store = storeOf(doc);
  const seq = store.seq = (store.seq || 0) + 1;
  try {
    const r = await fetch(scoped(doc, '/api/actions'));
    if (!r.ok) return; // 404 when changes are off: the panels stay hidden
    const data = await r.json();
    if (seq !== store.seq) return;
    store.canApprove = !!data.can_approve;
    // source cards live only in server memory and have no event stream, so the reply replaces them all
    for (const [id, a] of store.items) if (a.origin === 'approved_note' || (!postCallOnly && a.source_kind)) store.items.delete(id);
    for (const a of [...data.history, ...data.pending]) {
      if (!postCallOnly || a.origin === 'approved_note') store.items.set(a.id, a);
      if (a.origin === 'approved_note') {
        if (a.state === 'pending') store.agreedDeadlines.set(a.id, Date.parse(a.expires_at));
        else store.agreedDeadlines.delete(a.id);
      }
    }
    const now = Date.now();
    // A write in progress can be absent from both pending and history.
    for (const [id, deadline] of store.agreedDeadlines) {
      if (!(deadline > now) && !store.items.has(id)) store.agreedDeadlines.delete(id);
    }
    renderActions(doc, now);
  } catch { /* panels stay hidden */ }
}

// Notes (#58): one store per document; each load replaces the stored sets, and a live event replaces the running set.
const notesStores = new WeakMap();
const notesStoreOf = (doc) => { if (!notesStores.has(doc)) notesStores.set(doc, { sets: [], canApprove: false, seq: 0, pub: new Map(), recovery: [], confluence: new Map() }); return notesStores.get(doc); };
const ACTION_HEADERS = { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' };
const NOTE_KINDS = [
  ['decision', 'Decisions'],
  ['action', 'Action items'],
  ['blocker', 'Blockers'],
  ['discussed', 'Cards discussed'],
];

function safeHttpsUrl(raw) {
  if (typeof raw !== 'string' || !raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || !u.hostname || u.username || u.password) return null;
    return u.href;
  } catch {
    return null;
  }
}

async function postNote(doc, tail, payload = {}) {
  const status = doc.getElementById('notes-status');
  try {
    const r = await fetch(scoped(doc, `/api/notes/${tail}`), { method: 'POST',
      headers: ACTION_HEADERS, body: JSON.stringify(payload) });
    const body = await r.json().catch(() => ({}));
    if (status) status.textContent = body.text || (r.ok ? 'Done.' : `Failed: ${body.error || r.status}`);
  } catch {
    if (status) status.textContent = 'Failed: network';
  }
  notesStoreOf(doc).editing = false;
  await Promise.all([loadNotes(doc), payload.what === 'agreed_card' && loadActions(doc, true)]);
}

function renderNote(doc, set, n, store) {
  const li = el(doc, 'li', undefined, 'card');
  li.appendChild(el(doc, 'span', n.text, 'action-text'));
  if (n.owner) li.appendChild(el(doc, 'div', `owner: ${n.owner}`, 'evidence'));
  if (n.due) li.appendChild(el(doc, 'div', `due: ${n.due}`, 'evidence'));
  if (Array.isArray(n.cards) && n.cards.length) li.appendChild(el(doc, 'div', `cards: ${n.cards.join(', ')}`, 'evidence'));
  if (Array.isArray(n.unknown_cards) && n.unknown_cards.length) li.appendChild(el(doc, 'div', `not on the board: ${n.unknown_cards.join(', ')}`, 'evidence'));
  if (n.redacted) li.appendChild(el(doc, 'div', 'redacted', 'evidence'));
  const proposals = (set.proposals || []).filter((p) => p.note_id === n.id);
  for (const p of proposals) {
    const isJiraProposal = p.what === 'jira' || p.action === 'jira_create' || p.action === 'jira_transition';
    const target = isJiraProposal
      ? (typeof p.issue_key === 'string' && JIRA_KEY.test(p.issue_key) ? p.issue_key : '')
      : (p.card_key || p.title || '');
    li.appendChild(el(doc, 'div', `${p.action}${target ? ` ${target}` : ''}: ${p.state}`, 'evidence'));
  }
  const ev = n.close_evidence;
  if (ev) {
    for (const s of ev.stages || []) li.appendChild(el(doc, 'div', `${s.stage}: ${s.status}`, 'evidence'));
    const pr = ev.pull_request && ev.pull_request !== 'not checked';
    if (pr) li.appendChild(el(doc, 'div', `Pull request: ${ev.pull_request}.`, 'evidence'));
    if (ev.verdict === 'contradicted') li.appendChild(el(doc, 'div', `the stage ${pr ? 'or pull request ' : ''}results contradict this`, 'evidence'));
  }
  if (store.canApprove && set.state === 'approved' && n.kind === 'action' && n.can_propose_agreed_card === true) {
    const propose = el(doc, 'button', 'Propose backlog card', 'btn');
    propose.setAttribute('type', 'button');
    propose.addEventListener('click', () => postNote(doc,
      `${encodeURIComponent(set.id)}/${encodeURIComponent(n.id)}/propose`, { what: 'agreed_card' }));
    li.appendChild(propose);
    if (typeof n.agreed_card_description === 'string') {
      li.appendChild(el(doc, 'pre', n.agreed_card_description, 'action-payload'));
      li.appendChild(el(doc, 'div', 'Proposing keeps this text in the action record for 90 days.', 'evidence'));
    }
  }
  if (store.canApprove && set.state === 'open') {
    const row = el(doc, 'div', undefined, 'action-buttons');
    const button = (label, fn) => {
      const b = el(doc, 'button', label, 'btn');
      b.setAttribute('type', 'button');
      b.addEventListener('click', fn);
      row.appendChild(b);
    };
    const sid = encodeURIComponent(set.id);
    const nid = encodeURIComponent(n.id);
    const form = el(doc, 'div', undefined, 'call-form');
    form.hidden = true;
    const kindSelect = el(doc, 'select');
    for (const [k] of NOTE_KINDS) {
      const opt = el(doc, 'option', k);
      opt.value = k;
      kindSelect.appendChild(opt);
    }
    kindSelect.value = n.kind;
    kindSelect.setAttribute('aria-label', 'Kind');
    const textInput = el(doc, 'input', undefined, 'call-input');
    textInput.setAttribute('type', 'text');
    textInput.value = n.text || '';
    textInput.setAttribute('aria-label', 'Text');
    const ownerInput = el(doc, 'input', undefined, 'call-input');
    ownerInput.setAttribute('type', 'text');
    ownerInput.value = n.owner || '';
    ownerInput.setAttribute('aria-label', 'Owner');
    const dueInput = el(doc, 'input', undefined, 'call-input');
    dueInput.setAttribute('type', 'text');
    dueInput.value = n.due || '';
    dueInput.setAttribute('aria-label', 'Due');
    const saveBtn = el(doc, 'button', 'Save', 'btn');
    saveBtn.setAttribute('type', 'button');
    saveBtn.addEventListener('click', () => {
      const body = { kind: kindSelect.value, text: textInput.value };
      if (kindSelect.value === 'action') { body.owner = ownerInput.value; body.due = dueInput.value; }
      return postNote(doc, `${sid}/${nid}/edit`, body);
    });
    form.appendChild(kindSelect);
    form.appendChild(textInput);
    form.appendChild(ownerInput);
    form.appendChild(dueInput);
    form.appendChild(saveBtn);
    button('Edit', () => { form.hidden = !form.hidden; store.editing = !form.hidden; if (form.hidden) renderNotes(doc); });
    button('Remove', () => postNote(doc, `${sid}/${nid}/remove`));
    if (!set.ended_at && set.writable && set.intake !== false) {
      if (n.kind === 'action') button('Propose card', () => postNote(doc, `${sid}/${nid}/propose`, { what: 'card' }));
      if (n.owner && proposals.some((p) => (p.what === 'card' || p.action === 'create_card') && p.card_key)) {
        button('Propose owner', () => postNote(doc, `${sid}/${nid}/propose`, { what: 'owner' }));
      }
      if (Array.isArray(n.cards) && n.cards.length === 1) {
        if (ev?.evidence_hash) button('Propose close anyway', () => postNote(doc, `${sid}/${nid}/propose`, { what: 'close', confirm: ev.evidence_hash }));
        else button('Propose close', () => postNote(doc, `${sid}/${nid}/propose`, { what: 'close' }));
      }
      const jira = jiraNoteEligible(set, n);
      if (jira.create) button('Propose Jira issue', () => postNote(doc, `${sid}/${nid}/propose`, { what: 'jira', operation: 'create' }));
      if (jira.transition) button('Propose Jira transition', () => postNote(doc, `${sid}/${nid}/propose`, { what: 'jira', operation: 'transition' }));
    }
    li.appendChild(row);
    li.appendChild(form);
  }
  return li;
}

const PUB_OUTCOME_TEXT = {
  succeeded: 'Publication succeeded.',
  pending: 'Publication pending.',
  conflict: 'Publication conflict.',
  refused: 'Publication refused.',
  unconfirmed: 'Publication unconfirmed.',
  'no-write': 'No write occurred.',
};

function pubResultText(res, selectedRepoId) {
  if (res.outcome === 'conflict' && res.repository_id && res.repository_id !== selectedRepoId) {
    return PUB_OUTCOME_TEXT.conflict;
  }
  return res.text || PUB_OUTCOME_TEXT[res.outcome] || PUB_OUTCOME_TEXT.unconfirmed;
}

function renderPublication(doc, li, set, store) {
  const activeProject = projectIds.get(doc);
  const setProjectId = set.project?.id;
  const sid = encodeURIComponent(set.id);
  const existing = store.pub.get(set.id);
  const pub = (existing && existing.projectId === activeProject)
    ? existing
    : { projectId: activeProject, open: false, busy: false, repositories: null, selectedRepoId: '', preview: null, operationId: null, result: null, error: '' };
  store.pub.set(set.id, pub);

  const isStale = () => projectIds.get(doc) !== activeProject || store.pub.get(set.id) !== pub ||
    (setProjectId && activeProject && setProjectId !== activeProject);
  const runPub = async (fn) => {
    if (pub.busy) return;
    if (isStale()) { pub.error = 'Project changed; reload notes before publishing.'; renderNotes(doc); return; }
    pub.busy = true;
    pub.error = '';
    renderNotes(doc);
    try {
      await fn();
    } finally {
      pub.busy = false;
      if (!isStale()) renderNotes(doc);
    }
  };

  const box = el(doc, 'div', undefined, 'publication');
  if (!pub.open) {
    const openBtn = el(doc, 'button', 'Repository publication', 'btn');
    openBtn.setAttribute('type', 'button');
    openBtn.disabled = pub.busy;
    openBtn.addEventListener('click', () => runPub(async () => {
      try {
        const r = await fetch(scopeWith(activeProject, `/api/notes/${sid}/publication`));
        const body = await r.json().catch(() => ({}));
        if (isStale()) return;
        if (!r.ok) { pub.error = body.text || (body.error ? `Failed: ${body.error}` : `Failed: ${r.status}`); return; }
        pub.open = true;
        pub.repositories = Array.isArray(body.repositories) ? body.repositories : [];
        pub.selectedRepoId = '';
        pub.preview = null;
        pub.operationId = null;
        pub.result = null;
      } catch {
        if (!isStale()) pub.error = 'Failed: network';
      }
    }));
    box.appendChild(openBtn);
  } else {
    box.appendChild(el(doc, 'h3', 'Repository publication', 'panel-title'));
    const repos = pub.repositories || [];
    if (!repos.length) {
      box.appendChild(el(doc, 'div', 'No repositories available.', 'evidence'));
    } else {
      const row = el(doc, 'div', undefined, 'action-buttons');
      const select = el(doc, 'select');
      select.setAttribute('aria-label', 'Repository');
      const blank = el(doc, 'option', 'Select a repository');
      blank.value = '';
      select.appendChild(blank);
      for (const repo of repos) {
        const opt = el(doc, 'option', repo.name || repo.id);
        opt.value = String(repo.id);
        select.appendChild(opt);
      }
      select.value = pub.selectedRepoId;
      select.disabled = pub.busy;
      select.addEventListener('change', () => {
        if (pub.busy) return;
        if (isStale()) { pub.error = 'Project changed; reload notes before publishing.'; renderNotes(doc); return; }
        pub.selectedRepoId = select.value;
        pub.preview = null;
        pub.operationId = null;
        pub.result = null;
        pub.error = '';
        renderNotes(doc);
      });
      const previewBtn = el(doc, 'button', 'Preview', 'btn');
      previewBtn.setAttribute('type', 'button');
      previewBtn.disabled = pub.busy || !pub.selectedRepoId;
      previewBtn.addEventListener('click', () => {
        if (!pub.selectedRepoId) return;
        return runPub(async () => {
          try {
            const r = await fetch(scopeWith(activeProject, `/api/notes/${sid}/publication/preview`), {
              method: 'POST',
              headers: ACTION_HEADERS,
              body: JSON.stringify({ repository_id: pub.selectedRepoId }),
            });
            const body = await r.json().catch(() => ({}));
            if (isStale()) return;
            if (!r.ok) {
              if (typeof body.operation_id === 'string' && typeof body.outcome === 'string') {
                pub.preview = null;
                pub.operationId = body.operation_id;
                pub.result = body;
              } else pub.error = body.text || (body.error ? `Failed: ${body.error}` : `Failed: ${r.status}`);
              return;
            }
            if (body.repository_id !== pub.selectedRepoId || !body.operation_id || !body.hash) {
              pub.error = 'Failed: invalid preview response';
              return;
            }
            pub.preview = body;
            pub.operationId = body.operation_id;
            pub.result = null;
          } catch {
            if (!isStale()) pub.error = 'Failed: network';
          }
        });
      });
      row.appendChild(select);
      row.appendChild(previewBtn);
      box.appendChild(row);
    }

    if (pub.preview && !pub.result) {
      box.appendChild(el(doc, 'div', `Repository: ${pub.preview.repository}`, 'evidence'));
      box.appendChild(el(doc, 'div', `Visibility: ${pub.preview.visibility}`, 'evidence'));
      box.appendChild(el(doc, 'div', `Path: ${pub.preview.path}`, 'evidence'));
      box.appendChild(el(doc, 'pre', pub.preview.markdown, 'action-payload'));
      const confirmBtn = el(doc, 'button', 'Confirm publication', 'btn');
      confirmBtn.setAttribute('type', 'button');
      confirmBtn.disabled = pub.busy;
      confirmBtn.addEventListener('click', () => runPub(async () => {
        const { operation_id, repository_id, hash } = pub.preview;
        try {
          const r = await fetch(scopeWith(activeProject, `/api/notes/${sid}/publication/confirm`), {
            method: 'POST',
            headers: ACTION_HEADERS,
            body: JSON.stringify({ operation_id, repository_id, hash }),
          });
          const body = await r.json().catch(() => ({}));
          if (isStale()) return;
          if (body && typeof body.outcome === 'string') pub.result = body;
          else if (!r.ok && r.status === 409) pub.result = { outcome: 'conflict', text: body.text || (body.error ? `Conflict: ${body.error}` : PUB_OUTCOME_TEXT.conflict) };
          else if (!r.ok && r.status < 500) pub.result = { outcome: 'refused', text: body.text || (body.error ? `Refused: ${body.error}` : `Failed: ${r.status}`) };
          else pub.result = { outcome: 'unconfirmed', text: body.text || `Publication unconfirmed (${r.status}).` };
          if (typeof body.operation_id === 'string') pub.operationId = body.operation_id;
          if (pub.result.outcome === 'no-write') pub.preview = null;
        } catch {
          if (!isStale()) pub.result = { outcome: 'unconfirmed', text: 'Publication unconfirmed: network error.' };
        }
      }));
      box.appendChild(confirmBtn);
    }

    if (pub.result) {
      box.appendChild(el(doc, 'div', pubResultText(pub.result, pub.selectedRepoId), 'evidence'));
      const href = pub.result.outcome === 'succeeded' ? safeHttpsUrl(pub.result.pull_request_url) : null;
      if (href) {
        const link = el(doc, 'a', 'View pull request', 'btn');
        link.setAttribute('href', href);
        box.appendChild(link);
      }
      if ((pub.result.outcome === 'pending' || pub.result.outcome === 'unconfirmed') && pub.operationId) {
        const statusBtn = el(doc, 'button', 'Check status', 'btn');
        statusBtn.setAttribute('type', 'button');
        statusBtn.disabled = pub.busy;
        statusBtn.addEventListener('click', () => runPub(async () => {
          try {
            const r = await fetch(scopeWith(activeProject, `/api/notes/${sid}/publication/status?operation_id=${encodeURIComponent(pub.operationId)}`));
            const body = await r.json().catch(() => ({}));
            if (isStale()) return;
            if (body && typeof body.outcome === 'string') pub.result = body;
            else if (!r.ok && r.status < 500) pub.result = { outcome: 'refused', text: body.text || (body.error ? `Failed: ${body.error}` : `Failed: ${r.status}`) };
            else pub.error = body.text || `Status check failed (${r.status}).`;
            if (pub.result?.outcome === 'no-write') pub.preview = null;
          } catch {
            if (!isStale()) pub.error = 'Failed: network';
          }
        }));
        box.appendChild(statusBtn);
      }
    }
  }
  if (pub.error) box.appendChild(el(doc, 'div', pub.error, 'evidence'));
  li.appendChild(box);
}

function confluencePageLink(site, result) {
  if (typeof result?.page_id !== 'string' || !/^[1-9]\d{0,19}$/.test(result.page_id) ||
      !/^https:\/\/[a-z0-9-]+\.atlassian\.net$/.test(site)) return null;
  const link = site+'/wiki/pages/viewpage.action?pageId='+result.page_id;
  return link === result.link ? link : null;
}

function renderConfluence(doc, li, setId, store, recovery) {
  const project = projectIds.get(doc);
  let state = store.confluence.get(setId);
  if (!state || state.project !== project || state.recoveryId !== recovery?.operation_id) {
    state = {project, recoveryId:recovery?.operation_id, id:recovery?.operation_id, site:recovery?.site};
    store.confluence.set(setId,state);
  }
  const current = () => projectIds.get(doc) === project && store.confluence.get(setId) === state && store.canApprove &&
    (recovery ? store.recovery.some(r => r.operation_id === state.recoveryId && r.project_id === project) :
      store.sets.some(s => s.id === setId && s.project?.id === project && s.state === 'approved' && s.can_confluence));
  const failed = 'Confluence publication could not be confirmed.';
  function button(label,verb) {
    const b = el(doc,'button',label,'btn');
    b.setAttribute('type','button');
    b.disabled = !!state.busy;
    b.addEventListener('click',async () => {
      if (state.busy || !current()) return;
      state.busy = true;
      renderNotes(doc);
      try {
        const status = verb === 'status';
        const path = '/api/notes/'+encodeURIComponent(setId)+'/confluence/'+verb +
          (status ? '?operation_id='+encodeURIComponent(state.id) : '');
        const options = status ? {} : {method:'POST',headers:{'Content-Type':'application/json','X-RFactory-Action':'1'},
          body:JSON.stringify(verb === 'preview' ? {} : {operation_id:state.id,hash:state.preview.hash})};
        const response = await fetch(scopeWith(project,path),options);
        const body = await response.json().catch(() => ({}));
        if (!current()) return;
        if (verb === 'preview' && response.ok && body.hash && body.operation_id) {
          state.preview = body;
          state.site = body.site;
          state.id = body.operation_id;
          state.message = '';
        } else {
          state.id = body.operation_id || state.id;
          state.site ??= body.site;
          state.preview = null;
          state.message = failed;
          if (body.outcome === 'no-write' || body.outcome === 'refused' || body.error === 'forbidden' ||
              (response.status >= 400 && response.status < 500 && body.outcome !== 'uncertain')) state.id = null;
          if (response.ok && body.outcome === 'succeeded') {
            state.link = confluencePageLink(state.site, body);
            if (state.link) state.message = '';
          }
        }
      } catch {
        if (current()) { state.preview = null; state.message = failed; }
      } finally {
        state.busy = false;
        if (current()) renderNotes(doc);
      }
    });
    li.appendChild(b);
  }
  const verifiedLink = (state.id && confluencePageLink(recovery?.site, recovery)) || state.link;
  if (state.preview) {
    const p = state.preview;
    for (const text of [p.title,p.site,'Space ID '+p.space_id,'Parent page ID '+p.parent_page_id,p.audience])
      li.appendChild(el(doc,'div',text,'evidence'));
    li.appendChild(el(doc,'pre',p.markdown,'action-payload'));
    button('Confirm Confluence publication','confirm');
  } else if (verifiedLink) {
    const link = el(doc,'a','Open Confluence page','btn');
    link.setAttribute('href',verifiedLink);
    li.appendChild(link);
  } else if (state.id) button('Check Confluence status','status');
  else if (!recovery) button('Publish to Confluence','preview');
  if (state.message && !verifiedLink) li.appendChild(el(doc,'div',state.message,'evidence'));
}

function renderNotes(doc) {
  const panel = doc.getElementById('notes');
  const ul = doc.getElementById('notes-list');
  if (!panel || !ul) return;
  const store = notesStoreOf(doc);
  if (store.editing) return; // a poll or a live event must not close an open edit form; Save or Edit renders again
  clear(ul);
  for (const id of store.confluence.keys()) {
    if (!store.recovery.some(r => r.set_id === id && r.project_id === projectIds.get(doc)) &&
        !store.sets.some(set => set.id === id && set.state === 'approved' && set.can_confluence &&
        set.project?.id === projectIds.get(doc))) store.confluence.delete(id);
  }
  for (const entry of store.recovery) {
    if (!store.canApprove || entry.project_id !== projectIds.get(doc)) continue;
    const li = el(doc,'li',undefined,'card');
    li.appendChild(el(doc,'div',entry.title,'action-text'));
    renderConfluence(doc,li,entry.set_id,store,entry);
    ul.appendChild(li);
  }
  for (const set of store.sets) {
    const li = el(doc, 'li', undefined, 'card');
    const proj = set.project ? ` · ${set.project.name || set.project.id}` : '';
    li.appendChild(el(doc, 'div', `${day(set.started_at)}${proj} · ${set.state}`, 'action-text'));
    for (const [kind, title] of NOTE_KINDS) {
      li.appendChild(el(doc, 'h3', title, 'panel-title'));
      const list = el(doc, 'ul');
      const items = (set.notes || []).filter((n) => n.kind === kind);
      for (const n of items) list.appendChild(renderNote(doc, set, n, store));
      if (!items.length) list.appendChild(el(doc, 'li', 'None', 'none'));
      li.appendChild(list);
    }
    const sid = encodeURIComponent(set.id);
    if (set.ended_at) {
      if (store.canApprove && set.state === 'open') {
        if (set.markdown) {
          li.appendChild(el(doc, 'pre', set.markdown, 'action-payload'));
          const audience = set.meeting_id
            ? 'Project workspace members can read the approved recap for 30 days after the call.'
            : 'Destination: this RFactory page. Every signed-in member of this deployment can read and download these notes until 24 hours after the call.';
          li.appendChild(el(doc, 'div', audience, 'evidence'));
          li.appendChild(el(doc, 'div', 'A downloaded file leaves RFactory.', 'evidence'));
        } else {
          li.appendChild(el(doc, 'div', 'Waiting for a card action to finish.', 'evidence'));
        }
      }
      if (set.state === 'approved') {
        if (set.approved_by) li.appendChild(el(doc, 'div', `Approved by ${set.approved_by}`, 'evidence'));
        const a = el(doc, 'a', 'Download', 'btn');
        a.setAttribute('href', scoped(doc, `/api/notes/${sid}/download`));
        li.appendChild(a);
        if (store.canApprove && set.can_confluence === true && set.project?.id === projectIds.get(doc))
          renderConfluence(doc,li,set.id,store);
        else store.confluence.delete(set.id);
        if (set.can_publish === true) renderPublication(doc, li, set, store);
        else store.pub.delete(set.id);
      } else {
        store.pub.delete(set.id);
      }
      if (store.canApprove && (set.state === 'open' || set.state === 'approved')) {
        const row = el(doc, 'div', undefined, 'action-buttons');
        if (set.state === 'open' && set.markdown) {
          const b = el(doc, 'button', 'Approve', 'btn');
          b.setAttribute('type', 'button');
          b.addEventListener('click', () => postNote(doc, `${sid}/approve`, { hash: set.hash }));
          row.appendChild(b);
        }
        const d = el(doc, 'button', 'Discard', 'btn');
        d.setAttribute('type', 'button');
        d.addEventListener('click', () => postNote(doc, `${sid}/discard`));
        row.appendChild(d);
        li.appendChild(row);
      }
    }
    ul.appendChild(li);
  }
  panel.hidden = !store.on;
}

function handleNotes(doc, event) {
  const s = event.set;
  if (!s || typeof s.id !== 'string') return;
  const store = notesStoreOf(doc);
  ++store.seq; // a poll that started before this event must not overwrite it
  const idx = store.sets.findIndex((x) => x.id === s.id);
  if (idx >= 0) store.sets[idx] = s;
  else store.sets = [s, ...store.sets.filter((x) => x.ended_at)];
  store.on = true;
  renderNotes(doc);
}

async function loadNotes(doc) {
  const store = notesStoreOf(doc);
  const seq = ++store.seq;
  try {
    const r = await fetch(scoped(doc, '/api/notes'));
    if (!r.ok) return r.status !== 404; // 404 when notes are off: the panel stays hidden and nothing polls
    const data = await r.json();
    if (store.seq !== seq) return;
    store.on = true;
    store.canApprove = !!data.can_approve;
    store.recovery = Array.isArray(data.confluence_recovery) ? data.confluence_recovery : [];
    for (const entry of store.recovery) {
      const state = store.confluence.get(entry.set_id);
      if (state && !state.id && state.recoveryId === entry.operation_id) store.confluence.delete(entry.set_id);
    }
    store.sets = Array.isArray(data.sets) ? data.sets : [];
    renderNotes(doc);
  } catch { /* panel stays hidden */ }
}

// Share: one store per document, keyed by share id; call-level refusals use the key 'unavailable'.
const shareStores = new WeakMap();
const shareStoreOf = (doc) => { if (!shareStores.has(doc)) shareStores.set(doc, { items: new Map(), canApprove: false }); return shareStores.get(doc); };
const SHARE_DONE = new Set(['stopped', 'rejected', 'expired', 'failed']); // a failed share is over too (review P3)

function announce(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

const shareStage = { proposed: 'Awaiting approval', approved: 'Starting share', starting: 'Starting share',
  running: 'Sharing board', stopping: 'Stopping share' };

function renderShare(doc) {
  const store = shareStoreOf(doc);
  const ul = doc.getElementById('share-list');
  const scopedShare = projectIds.has(doc);
  if (scopedShare) {
    const stages = [...store.items.values()].filter(s => s.view !== 'log').map(s => shareStage[s.state]);
    announce(doc.getElementById('share-progress'), store.ready ? [store.notice, ...stages].filter(Boolean).join(' · ') : '');
  }
  const rows = store.rows ||= new Map();
  for (const [id, row] of rows) {
    if (!store.items.has(id) || (scopedShare && !store.ready)) { ul.removeChild(row.li); rows.delete(id); }
  }
  for (const s of store.items.values()) {
    if (scopedShare && !store.ready) break;
    const key = s.id ?? 'unavailable';
    let row = rows.get(key);
    if (!row) {
      const li = el(doc, 'li', undefined, 'card');
      row = { stage: li.appendChild(el(doc, 'span', '', 'action-text')),
        text: li.appendChild(el(doc, 'span', '', 'action-text')),
        evidence: li.appendChild(el(doc, 'div', '', 'evidence')),
        controls: li.appendChild(el(doc, 'div', '', 'share-buttons')), li };
      rows.set(key, row);
      ul.appendChild(li);
    }
    const proposed = s.state === 'proposed';
    const board = scopedShare && s.view !== 'log';
    const refusal = !scopedShare && s.reason !== undefined && s.state !== 'running';
    const card = s.view === 'card' && s.card_key && `CFactory card ${s.card_key} in ${s.project} (repository #${s.repository_id})`;
    const what = card || (s.view === 'log' ? 'investigation log' : 'CFactory board');
    announce(row.stage, board ? shareStage[s.state] : '');
    announce(row.text, refusal ? `Can't share ${card || (s.view === 'card' ? 'a card' : 'the board')} right now: ${s.reason}`
      : proposed ? s.approval_text || (card ? `Share live ${card}, refreshed every 30 seconds.` : `Share the live CFactory board of ${s.project}, refreshed every 30 seconds.`)
      : board && !card ? '' : s.state === 'running' ? `Sharing: ${what}` : `${s.state}: ${what}`);
    announce(row.evidence, proposed && !refusal ? `Proposed by ${s.proposed_by} (display name, not verified)` : '');
    row.evidence.hidden = !row.evidence.textContent;
    const actions = refusal ? '' : proposed ? (store.canApprove ? 'decision' : '') : 'stop';
    if (row.actions === actions) continue;
    row.actions = actions;
    clear(row.controls);
    row.controls.hidden = !actions;
    for (const label of actions === 'decision' ? ['Approve', 'Reject'] : actions === 'stop' ? ['Stop'] : []) {
      const button = row.controls.appendChild(el(doc, 'button', label, 'btn'));
      button.setAttribute('type', 'button');
      button.addEventListener('click', () => {
        if (rows.get(key) !== row || row.actions !== actions) return;
        const current = store.items.get(key);
        if (label === 'Stop') return decideShare(doc, 'stop', undefined, current.id);
        return decideShare(doc, encodeURIComponent(current.id) + '/' + label.toLowerCase(), current.hash);
      });
    }
  }
  doc.getElementById('share').hidden = !rows.size;
}

function handleShare(doc, event) {
  const s = event.share;
  if (!s || typeof s !== 'object') return;
  const store = shareStoreOf(doc);
  if (projectIds.has(doc)) {
    if (!store.generation || [event.project_id, s.project_id].some(id => id !== undefined && id !== projectIds.get(doc)) ||
        [event.generation, s.generation].some(g => g !== undefined && g !== store.generation)) return;
    if (s.view !== 'log' && (event.type === 'share-unavailable' || s.state === 'failed')) {
      const unavailable = event.type === 'share-unavailable';
      const known = /turned off|disabled|no desktop|too large/i.test(s.reason || '');
      store.notice = !store.ready ? 'An earlier board share failed or was unavailable. Use the project board if available.'
        : (unavailable ? 'Board share unavailable.' : 'Board share failed.') + ' Use the project board if available.' +
          (known ? '' : ' Try again when Factory is ready.');
      store.items.delete(s.id);
    } else if (typeof s.id === 'string') {
      if (SHARE_DONE.has(s.state) || event.type === 'share-unavailable') store.items.delete(s.id);
      else if (Object.hasOwn(shareStage, s.state)) {
        store.items.set(s.id, { ...store.items.get(s.id), ...s });
        if (store.ready && s.state === 'proposed' && s.view !== 'log') store.notice = '';
      }
    }
    return renderShare(doc);
  }
  const key = typeof s.id === 'string' ? s.id : 'unavailable';
  if (s.state === 'proposed') for (const [k, v] of store.items) if (v.state === 'proposed' || k === 'unavailable') store.items.delete(k);
  if (SHARE_DONE.has(s.state)) store.items.delete(key);
  else store.items.set(key, { ...store.items.get(key), ...s });
  renderShare(doc);
}

async function decideShare(doc, tail, hash, id) {
  const status = doc.getElementById('share-status');
  const store = shareStoreOf(doc);
  try {
    const named = projectIds.has(doc) && id ? { id } : {}; // with projects, Stop names the share it was shown for
    const r = await fetch(scoped(doc, `/api/shares/${tail}`), { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' }, body: JSON.stringify(hash ? { hash } : named) });
    const body = await r.json();
    if (store === shareStoreOf(doc)) status.textContent = decided(r, body);
  } catch { if (store === shareStoreOf(doc)) status.textContent = 'Failed: network'; }
}

async function loadShares(doc) {
  const store = shareStoreOf(doc);
  try {
    const r = await fetch(scoped(doc, '/api/shares'));
    if (!r.ok) return; // 404 when shares are off: the panel stays hidden
    const data = await r.json();
    if (store !== shareStoreOf(doc)) return;
    store.canApprove = data.can_approve === true;
    if (projectIds.has(doc)) return renderShare(doc);
    for (const s of [...data.pending, ...(data.running ? [data.running] : [])]) store.items.set(s.id, s);
    renderShare(doc);
  } catch { /* panel stays hidden */ }
}

// Investigation (#18): one store per document, keyed by id; a finished one stays, with its test counts and report.
const investigationStores = new WeakMap();
const investigationStoreOf = (doc) => { if (!investigationStores.has(doc)) investigationStores.set(doc, { items: new Map(), canApprove: false }); return investigationStores.get(doc); };
const INVESTIGATION_LIVE = new Set(['approved', 'starting', 'running', 'stopping', 'uncertain']);

function investigationStateText(s) {
  if (s.state === 'uncertain') return s.reason || 'stop not confirmed';
  if (s.state === 'stopping') return 'stopping, not yet confirmed';
  return `${s.state}${s.reason ? `: ${s.reason}` : ''}${s.stale ? ' (not updating)' : ''}`;
}

function renderInvestigation(doc) {
  const store = investigationStoreOf(doc);
  const ul = doc.getElementById('investigation-list');
  clear(ul);
  for (const s of [...store.items.values()].reverse()) {
    const li = el(doc, 'li', undefined, 'card');
    const agent = Boolean(s.origin); // an agent key or the CLI: the request is shown apart from the terms
    const cli = s.origin?.kind === 'cli';
    const target = `Investigate in ${s.repo} @ ${String(s.sha).slice(0, 7)}`;
    const summary = agent ? target : `${target}: ${s.request}`;
    li.appendChild(el(doc, 'span', s.approval_text && s.state === 'proposed' ? s.approval_text : summary, 'action-text'));
    if (agent) {
      li.appendChild(el(doc, 'div', cli ? `Proposed from the CLI by ${s.origin.email}` : `Proposed by agent key ${s.origin.key_name}`, 'evidence'));
      li.appendChild(el(doc, 'div', cli ? 'Request from the CLI:' : `Request from agent key ${s.origin.key_name}:`));
      li.appendChild(el(doc, 'pre', s.request, 'action-payload'));
    }
    const limits = s.limits || {};
    li.appendChild(el(doc, 'div', `Limits: ${limits.minutes} minutes, ${limits.tokens} tokens, ${limits.turns} turns`, 'evidence'));
    li.appendChild(el(doc, 'div', `State: ${investigationStateText(s)}`, 'evidence'));
    // a command run is proposed on the page by a signed-in approver; other names come from the call
    if (!agent && s.proposed_by) li.appendChild(el(doc, 'div', `Proposed by ${s.proposed_by}${s.grant_id ? '' : ' (display name, not verified)'}`, 'evidence'));
    for (const sentence of s.test_sentences || []) li.appendChild(el(doc, 'div', sentence, 'evidence'));
    if (s.output) li.appendChild(el(doc, 'pre', s.output, 'action-payload'));
    if (s.report) {
      const findings = s.report.findings;
      li.appendChild(el(doc, 'pre', typeof findings === 'string' ? findings : JSON.stringify(findings, null, 2), 'action-payload'));
      for (const ref of Array.isArray(s.report.refs) ? s.report.refs : []) li.appendChild(el(doc, 'div', `${ref?.file}:${ref?.line}`, 'evidence'));
    }
    const row = el(doc, 'div', undefined, 'investigation-buttons');
    const button = (label, tail, body) => {
      const b = el(doc, 'button', label, 'btn');
      b.setAttribute('type', 'button');
      b.addEventListener('click', () => decideInvestigation(doc, tail, body));
      row.appendChild(b);
    };
    if (s.state === 'proposed' && store.canApprove) {
      button('Approve', `${encodeURIComponent(s.id)}/approve`, { hash: s.hash });
      button('Reject', `${encodeURIComponent(s.id)}/reject`, { hash: s.hash });
    } else if (INVESTIGATION_LIVE.has(s.state)) button('Stop', 'stop', { id: s.id });
    if (row.firstChild) li.appendChild(row);
    ul.appendChild(li);
  }
  doc.getElementById('investigation').hidden = !store.items.size;
}

function handleInvestigation(doc, event) {
  const s = event.investigation;
  if (!s || typeof s.id !== 'string') return;
  const store = investigationStoreOf(doc);
  store.items.set(s.id, s);
  renderInvestigation(doc);
}

async function decideInvestigation(doc, tail, payload) {
  const status = doc.getElementById('investigation-status');
  try {
    const r = await fetch(scoped(doc, `/api/investigations/${tail}`), { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' }, body: JSON.stringify(payload) });
    const body = await r.json();
    status.textContent = decided(r, body);
  } catch { status.textContent = 'Failed: network'; }
}

async function loadInvestigations(doc) {
  try {
    const r = await fetch(scoped(doc, '/api/investigations'));
    if (!r.ok) return; // 404 when investigations are off: the panel stays hidden
    const data = await r.json();
    const store = investigationStoreOf(doc);
    store.canApprove = !!data.can_approve;
    const loaded = new Map([...data.history, ...data.pending, ...(data.active || (data.running ? [data.running] : []))].map((s) => [s.id, s]));
    // a row the event stream already delivered is newer than this answer
    for (const [id, s] of loaded) if (!store.items.has(id)) store.items.set(id, s);
    renderInvestigation(doc);
  } catch { /* panel stays hidden */ }
}

// #51: lookup sources. GitHub links go to the bound repository (from the limits event) and nowhere else;
// a card opens the page's own card review (CFactory has no card page).
const lookupRepos = new WeakMap();
const lookupGithubs = new WeakMap(); // #52: every bound repository of a project call

function sourceUrl(repo, { kind, ref }) {
  const value = String(ref);
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) return null;
  if (kind === 'file') {
    if (value.includes('[redacted')) return null; // a redacted path names no real file
    const parts = value.split('/');
    return parts.some((p) => p === '.' || p === '..') ? null : `https://github.com/${repo}/blob/HEAD/${parts.map(encodeURIComponent).join('/')}`;
  }
  if (!/^\d+$/.test(value) || !['issue', 'pr'].includes(kind)) return null;
  return `https://github.com/${repo}/${kind === 'pr' ? 'pull' : 'issues'}/${value}`;
}

function renderSource(doc, source) {
  const row = el(doc, 'div', undefined, 'who');
  const name = source.kind === 'issue' || source.kind === 'pr' ? `${source.kind} #${source.ref}` : `${source.kind === 'jira' ? 'Jira' : source.kind} ${source.ref}`;
  const label = source.title && source.title !== source.ref && source.title !== `#${source.ref}` ? `${name}: ${source.title}` : name;
  if (source.kind === 'card' && /^[A-Z][A-Z0-9]+-\d+$/.test(String(source.ref))) {
    const btn = el(doc, 'button', label, 'card-key');
    btn.setAttribute('type', 'button');
    btn.addEventListener('click', () => loadReviewCard(doc, String(source.ref)));
    row.appendChild(btn);
    return row;
  }
  const githubs = lookupGithubs.get(doc);
  // a source naming its own repository links only when that repository is bound
  const repo = source.repo ? (githubs && githubs.includes(source.repo) ? source.repo : null) : lookupRepos.get(doc);
  const url = sourceUrl(repo, source);
  if (!url) { row.textContent = label; return row; }
  const a = el(doc, 'a', label);
  a.setAttribute('href', url);
  a.setAttribute('target', '_blank');
  a.setAttribute('rel', 'noopener noreferrer');
  row.appendChild(a);
  return row;
}

function renderLimits(doc, event) {
  lookupRepos.set(doc, event.github);
  lookupGithubs.set(doc, Array.isArray(event.githubs) ? event.githubs : null);
  const line = doc.getElementById('call-limits');
  if (!line) return;
  line.textContent = event.exhausted ? 'lookup budget used'
    : `Lookups: $${Number(event.spent_usd).toFixed(2)} of $${Number(event.budget_usd).toFixed(2)} · ${event.answer_seconds} s per answer · ${event.lookups_per_question} lookups per question`;
  line.hidden = false;
}

const grantRefresh = new WeakMap();
const localTime = (timestamp) => new Date(timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

function wireElevation(doc) {
  const get = (id) => doc.getElementById(id);
  if (!get('call-elevation')) return;
  let grantState, revision = 0, mutatingGrant = false, inCall = false, commandKey = '[]';
  async function refreshGrant(callState) {
    if (callState) inCall = callState === 'in-call';
    const request = ++revision;
    let state;
    try {
      const response = await fetch(scoped(doc, '/api/call/grant'));
      if (response.ok) state = await response.json();
    } catch { /* The controls stay unavailable until status is known. */ }
    if (request !== revision) return;
    grantState = state;
    get('call-elevation').hidden = !state;
    if (!state) return;
    const { grant, scheduled, pending, can_approve, can_verify, display_ready } = state;
    get('grant-status').textContent = grant
      ? `Elevated · ${grant.scope} · approved by ${grant.granted_by} · expires ${localTime(grant.expires_at)}`
      : pending && can_verify ? 'A code is displayed on the bot’s camera tile.'
        : scheduled ? (display_ready ? 'Scheduled call · elevated access is inactive.' : 'The bot’s camera tile is unavailable for pairing.')
          : 'Pairing is available during a scheduled call.';
    get('grant-request').hidden = !can_approve || !scheduled || !display_ready || !!grant;
    get('grant-request-button').textContent = pending ? 'Request new code' : 'Request code';
    get('grant-verify').hidden = !can_verify || !scheduled || !display_ready || !!grant;
    if (get('grant-verify').hidden) get('grant-code').value = '';
    get('grant-revoke').hidden = !can_approve || !grant;
    get('grant-revoke-note').hidden = get('grant-revoke').hidden;
    const commands = get('grant-commands');
    const shown = can_approve && ['tests', 'branch-write'].includes(grant?.scope) ? state.commands || [] : [];
    const key = JSON.stringify(shown);
    if (key === commandKey) return; // rebuilding on every refresh would drop keyboard focus and clicks
    commandKey = key;
    while (commands.firstChild) commands.removeChild(commands.firstChild);
    for (const { repository_id, label } of shown) {
      const run = el(doc, 'button', `Run tests · ${label}`, 'btn');
      run.type = 'button';
      run.addEventListener('click', () => changeGrant('command', { repository_id }));
      commands.appendChild(run);
    }
  }

  async function loadSchedule() {
    const response = await fetch(scoped(doc, '/api/call/schedules'));
    if (!response.ok) return;
    const { slots, can_approve } = await response.json();
    get('call-schedule').hidden = false;
    get('schedule-add').hidden = !can_approve;
    const list = get('schedule-slots');
    while (list.firstChild) list.removeChild(list.firstChild);
    if (!slots.length) list.appendChild(el(doc, 'li', 'No upcoming meetings.', 'none'));
    for (const slot of slots) {
      const row = el(doc, 'li', undefined, 'card');
      row.appendChild(el(doc, 'span', `${slot.label} · ${localTime(slot.starts_at)} – ${localTime(slot.ends_at)}`));
      if (can_approve) {
        const remove = el(doc, 'button', 'Delete', 'btn');
        remove.type = 'button';
        remove.addEventListener('click', () => changeSchedule('DELETE', `/${encodeURIComponent(slot.id)}`));
        row.appendChild(remove);
      }
      list.appendChild(row);
    }
  }

  async function mutate(url, method, payload) {
    const response = await fetch(scoped(doc, url), { method,
      headers: { 'Content-Type': 'application/json', 'x-rfactory-action': '1' },
      ...(payload ? { body: JSON.stringify(payload) } : {}) });
    return response.ok ? '' : (await response.json()).error || 'request-failed';
  }

  async function changeSchedule(method, tail, payload) {
    let message;
    try {
      const error = await mutate(`/api/call/schedules${tail}`, method, payload);
      message = error ? `Failed: ${error}` : method === 'POST' ? 'Meeting added.' : 'Meeting removed.';
      await Promise.all([loadSchedule(), refreshGrant()]);
    } catch { message = 'Could not update the meeting schedule.'; }
    get('schedule-status').textContent = message;
  }

  async function changeGrant(verb, payload) {
    if (!grantState?.can_approve || mutatingGrant) return;
    mutatingGrant = true;
    const buttons = ['grant-request-button', 'grant-verify-button', 'grant-revoke'].map(get);
    for (const button of buttons) button.disabled = true;
    get('grant-error').textContent = '';
    try {
      const error = await mutate(`/api/call/grant/${verb}`, 'POST', { ...payload, generation: grantState.generation });
      if (error) get('grant-error').textContent = error === 'invalid-code' ? 'That code did not match.' : `Failed: ${error}`;
    } catch { get('grant-error').textContent = 'Could not update elevated access.'; }
    await refreshGrant();
    mutatingGrant = false;
    for (const button of buttons) button.disabled = false;
  }

  get('grant-request-button').addEventListener('click', () => changeGrant('request', { scope: get('grant-scope').value }));
  get('grant-verify').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = get('grant-code');
    const code = input.value;
    input.value = '';
    if (grantState?.can_verify) return changeGrant('verify', { code });
  });
  get('grant-revoke').addEventListener('click', () => {
    if (grantState?.grant) return changeGrant('revoke', { grant_id: grantState.grant.grant_id });
  });
  get('schedule-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = get('schedule-link');
    const link = input.value.trim();
    input.value = '';
    return changeSchedule('POST', '', { link, starts_at: new Date(get('schedule-start').value).getTime(),
      ends_at: new Date(get('schedule-end').value).getTime() });
  });
  grantRefresh.set(doc, refreshGrant);
  setInterval(() => { if (inCall) return refreshGrant(); }, 5000);
  refreshGrant();
  loadSchedule().catch(() => {});
}

// One call event at a time; every string lands via textContent.
function handleCall(doc, event, now = Date.now()) {
  const set = (id, text) => { doc.getElementById(id).textContent = text; };
  if (event.type === 'action-pending' || event.type === 'action-updated') return handleAction(doc, event, now);
  if (typeof event.type === 'string' && event.type.startsWith('share-')) return handleShare(doc, event);
  if (event.type === 'investigation-updated') return handleInvestigation(doc, event);
  if (event.type === 'notes') return handleNotes(doc, event);
  if (event.type === 'limits') return renderLimits(doc, event);
  if (event.type === 'grant-updated') return grantRefresh.get(doc)?.();
  if (event.type === 'state') {
    set('call-state-text', event.code ? `${event.state} (${event.code})` : event.state);
    const live = ['joining', 'lobby', 'in-call'].includes(event.state);
    doc.getElementById('call-join').disabled = live;
    doc.getElementById('call-leave').disabled = !live;
    if (doc.getElementById('call-listen')) doc.getElementById('call-listen').disabled = live;
    if (event.state === 'stopped') loadNotes(doc);
    grantRefresh.get(doc)?.(event.state);
  } else if (event.type === 'mic') set('call-mic', event.muted ? 'the bot may not be heard (mic muted, local observation)' : 'mic open (local observation)');
  else if (event.type === 'hearing') {
    const states = { captions: `Hearing: captions${event.notConfigured ? ' (own transcription not configured)' : ''}`,
      'captions-off': `Hearing: captions are not on yet; Factory cannot hear${event.notConfigured ? ' (own transcription not configured)' : ''}`,
      own: 'Hearing: own transcription', 'no-audio': 'Hearing: own transcription (no audio received)',
      'notice-failed': `Hearing: ${event.listen === 'platform' ? 'captions' : 'own transcription'} (call notice failed)` };
    if (states[event.state] && doc.getElementById('call-hearing')) set('call-hearing', states[event.state]);
  }
  else if (event.type === 'voice') set('call-voice', `voice: ${event.voice}`);
  else if (event.type === 'provider') {
    const status = providerStatuses.get(doc);
    const provider = formatProvider(event.provider, event.model);
    if (status && provider) status.textContent = `Question provider: ${provider}`;
  }
  else if (event.type === 'greeting') set('call-error', event.result === 'done' ? 'greeting played (not confirmed heard)' : `greeting ${event.result}; the bot may not be heard`);
  else if (['question', 'answer', 'log'].includes(event.type)) {
    const li = el(doc, 'li');
    if (event.type === 'question') {
      li.appendChild(el(doc, 'div', `${event.speaker} (display name, not verified) asked, ${event.kind}:`, 'who'));
      li.appendChild(el(doc, 'div', event.text));
    } else if (event.type === 'answer') {
      li.appendChild(el(doc, 'div', `${formatProvider(event.provider, event.model) || 'RFactory'} answered:`, 'who'));
      li.appendChild(el(doc, 'div', event.text, 'answer'));
      for (const source of event.sources || []) li.appendChild(renderSource(doc, source));
      const s = event.snapshot;
      if (s) render(doc, { items: s.items, unknown: s.unknown, fetched_at: s.fetched_at, newest_update: s.newest_update,
        summary: event.text, destination: 'the call' }, now);
    } else li.appendChild(el(doc, 'div', event.message, 'who'));
    const log = doc.getElementById('call-log');
    log.appendChild(li);
    while (log.children.length > 200) log.removeChild(log.firstChild);
  }
}

function wireCall(doc) {
  wireElevation(doc);
  const error = doc.getElementById('call-error');
  doc.getElementById('call-join').addEventListener('click', async () => {
    error.textContent = '';
    try {
      const r = await fetch('/api/call', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' },
        body: JSON.stringify({ link: doc.getElementById('call-link').value.trim(), listen: doc.getElementById('call-listen').value }) });
      if (!r.ok) error.textContent = `Failed: ${(await r.json()).error}`;
    } catch { error.textContent = 'Failed: network'; }
  });
  doc.getElementById('call-leave').addEventListener('click', () => fetch('/api/call', { method: 'DELETE' }).catch(() => {}));
  const es = new EventSource('/api/call/events');
  es.onmessage = (m) => { try { handleCall(doc, JSON.parse(m.data)); } catch { /* drop a malformed event */ } };
}

// Project pages observe only the generation confirmed by their scoped status request.
async function loadMeetings(doc, projectId) {
  const section = doc.getElementById('call-meetings');
  if (!section || !projectId) return;
  const isMeeting = (href) => typeof href === 'string' && /^\/meetings\/[0-9a-f-]{36}$/.test(href);
  try {
    const r = await fetch(`/api/meetings?project=${encodeURIComponent(projectId)}`);
    if (!r.ok) { section.hidden = true; return; }
    const { meetings, active_href: activeHref } = await r.json();
    const active = doc.getElementById('active-meeting');
    active.hidden = !isMeeting(activeHref);
    if (!active.hidden) active.setAttribute('href', activeHref);
    const list = doc.getElementById('recent-meetings');
    list.replaceChildren();
    for (const meeting of meetings ?? []) {
      if (!isMeeting(meeting.href)) continue;
      const row = list.appendChild(el(doc, 'li'));
      const link = row.appendChild(el(doc, 'a', `${day(meeting.started_at)}, ${clock(meeting.started_at)}`));
      link.setAttribute('href', meeting.href);
      row.appendChild(el(doc, 'span', ` · ${meeting.state.replaceAll('-', ' ')}`, 'fine'));
    }
    section.hidden = !list.firstChild && active.hidden;
  } catch { section.hidden = true; }
}

function wireProjectCall(doc, project) {
  wireElevation(doc);
  const get = (id) => doc.getElementById(id);
  const error = get('call-error');
  const providers = validProviders(project?.providers);
  let picker;
  if (providers.some(({ provider, model }) => provider !== 'anthropic' || model !== 'default')) {
    const form = el(doc, 'div', undefined, 'call-form');
    const label = el(doc, 'label', 'Question provider');
    label.setAttribute('for', 'call-provider');
    form.appendChild(label);
    picker = form.appendChild(el(doc, 'select'));
    picker.setAttribute('id', 'call-provider');
    for (const [index, { provider, model }] of providers.entries()) {
      const option = picker.appendChild(el(doc, 'option', formatProvider(provider, model)));
      option.value = String(index);
    }
    const defaultIndex = providers.findIndex(({ provider, model }) => provider === 'anthropic' && model === 'default');
    picker.value = String(Math.max(0, defaultIndex));
    get('call-projects').appendChild(form);
    const status = el(doc, 'p', '', 'fine');
    status.setAttribute('role', 'status');
    get('call-projects').appendChild(status);
    providerStatuses.set(doc, status);
  }
  let sequence = 0, applied = 0;
  let stream, generation, state, hearing, notice, ended = '', observed = false, lost = false;
  const readiness = get('call-readiness');
  readiness.hidden = get('share-progress').hidden = false;
  get('call-state').hidden = get('call-hearing').hidden = true;
  get('call-join').disabled = true;
  function guidance(code) {
    if (['lobby-timeout', 'denied'].includes(code)) return 'Ask the host to admit Factory and retry.';
    if (['auth-required', 'blocked-by-admin'].includes(code)) return 'Ask the host to check guest access or meeting policy.';
    if (code === 'bad-link') return 'Use a supported meeting link.';
    if (code === 'stt-not-configured') return 'Rejoin with Captions.';
    return 'Check the meeting link and retry.';
  }
  function describe() {
    if (lost) return 'Live status unavailable.';
    if (ended) return ended;
    if (state === 'lobby') return 'Waiting for admission. Ask the host to admit Factory.';
    if (state !== 'in-call') return 'Connecting. Wait for Factory to join.';
    let text = 'Checking hearing. Ask someone to speak briefly.';
    if (hearing?.state === 'captions-off') text = 'Checking captions. Ask the host to check captions availability.' +
      (hearing.notConfigured ? '' : ' If unavailable, leave and rejoin with Own transcription.');
    if (hearing?.state === 'captions') text = 'In call · Captions mode. Try “Hey Factory…”';
    if (hearing?.state === 'no-audio') text = 'Unable to hear. Check your microphone and speak briefly. If needed, rejoin with Captions.';
    if (hearing?.state === 'own' && Number.isFinite(hearing.dropped)) text = 'Ready for questions. Own transcription. Try “Hey Factory…”';
    return text + (notice ? ' Call chat notice failed. Ask the host to relay how to address Factory.' : '');
  }
  function close() {
    if (stream) {
      stream.close();
      applied = ++sequence; // In-flight reads belong to the retired stream.
    }
    stream = generation = state = hearing = notice = undefined;
    const store = shareStoreOf(doc);
    store.items.clear();
    store.notice = '';
    renderShare(doc);
    shareStores.delete(doc);
    get('call-leave').disabled = get('call-join').disabled = true;
    const feedback = get('share-status');
    if (feedback) feedback.textContent = '';
    const provider = providerStatuses.get(doc);
    if (provider) provider.textContent = '';
  }
  async function refresh() {
    const seq = ++sequence;
    void loadMeetings(doc, project.id);
    try {
      const r = await fetch(scoped(doc, '/api/call/status'));
      if (!r.ok) throw Error();
      const status = await r.json();
      if (seq < applied) return;
      applied = seq;
      if (status.running === true && status.starting === false && status.busy === false && Number.isSafeInteger(status.generation) && status.generation > 0) {
        if (generation === status.generation) return;
        close();
        ended = '';
        observed = true;
        generation = status.generation;
        get('call-listen').disabled = true;
        announce(readiness, describe());
        open();
      } else {
        close();
        lost = false;
        const idle = status.running === false && status.starting === false && status.busy === false;
        get('call-join').disabled = get('call-listen').disabled = !idle;
        announce(readiness, status.busy ? 'A call is already running for another project.' : status.starting ? 'A call is starting.'
          : idle ? (ended || (observed ? 'Call ended.' : 'No call running.')) : 'Live status unavailable.');
      }
    } catch {
      if (seq < applied) return;
      applied = seq;
      close();
      lost = true;
      announce(readiness, describe());
    }
  }
  function open() {
    const es = stream = new EventSource(scoped(doc, '/api/call/events') + '&generation=' + generation);
    const store = shareStoreOf(doc);
    store.generation = generation;
    loadShares(doc);
    es.onerror = () => {
      if (es !== stream) return;
      lost = true;
      close();
      announce(readiness, describe()); // The next poll retries the connection.
    };
    es.onmessage = (m) => {
      if (es !== stream) return;
      let event;
      try { event = JSON.parse(m.data); } catch { return; }
      if (!event || typeof event.type !== 'string') return;
      if (['ended', 'starting', 'busy', 'idle', 'stale-generation'].includes(event.type)) {
        grantRefresh.get(doc)?.(event.type);
        if (event.type === 'ended') ended ||= 'Call ended.';
        close();
        announce(readiness, event.type === 'ended' ? ended : 'Checking call status.');
        refresh();
        return;
      }
      if (event.type === 'replay-complete') {
        store.ready = true;
        lost = false;
        renderShare(doc);
      } else if (event.type === 'state') {
        if (!['joining', 'lobby', 'in-call', 'left', 'removed', 'error', 'stopped'].includes(event.state)) return;
        state = event.state;
        if (['left', 'removed', 'error', 'stopped'].includes(state)) {
          if (!ended || event.code) ended = 'Call ended.' + (event.code || state === 'error' ? ' ' + guidance(event.code) : '');
          store.items.clear();
          store.notice = '';
          renderShare(doc);
        } else ended = '';
        grantRefresh.get(doc)?.(state);
        if (state === 'stopped') loadNotes(doc);
      } else if (event.type === 'hearing') {
        if (event.state === 'notice-failed') notice = true;
        else if (['captions', 'captions-off', 'own', 'no-audio'].includes(event.state)) hearing = event;
      } else {
        if (ended && event.type.startsWith('share-')) return;
        try { handleCall(doc, event); } catch { /* drop malformed producer data */ }
      }
      get('call-leave').disabled = !store.ready || !!ended;
      if (store.ready) announce(readiness, describe());
    };
  }
  async function send(method, body) {
    error.textContent = '';
    try {
      const r = await fetch('/api/call', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) {
        const code = String((await r.json()).error);
        if (method === 'DELETE') {
          error.textContent = code === 'stale-generation' ? 'The call changed. Review the refreshed status before leaving.'
            : 'Could not leave the call. Review the refreshed status.';
        } else {
          error.textContent = code.startsWith('project-') ? UNAVAILABLE
            : code === 'provider-unavailable' ? PROVIDER_UNAVAILABLE : guidance(code);
        }
      }
    } catch { error.textContent = 'Failed: network'; }
    await refresh();
  }
  get('call-join').addEventListener('click', () => {
    if (get('call-join').disabled) return;
    const choice = picker && picker.value !== '' ? providers[Number(picker.value)] : undefined;
    if (picker && !choice) { error.textContent = PROVIDER_UNAVAILABLE; return; }
    return send('POST', { link: get('call-link').value.trim(), listen: get('call-listen').value, project_id: project.id, ...choice });
  });
  get('call-leave').addEventListener('click', () => { if (!get('call-leave').disabled) return send('DELETE', { generation }); });
  setInterval(refresh, 5000);
  return refresh();
}

const PROPOSE_FIELDS = { issue_create: ['title', 'body'], issue_comment: ['number', 'body'], issue_close: ['number'], issue_reopen: ['number'] };

function wireProposals(doc) {
  const get = (id) => doc.getElementById(id);
  const op = get('propose-op');
  const show = () => {
    for (const field of ['number', 'title', 'body']) get(`propose-${field}-field`).hidden = !PROPOSE_FIELDS[op.value].includes(field);
  };
  op.value ||= 'issue_create';
  show();
  op.addEventListener('change', show);
  get('propose').addEventListener('submit', async (event) => {
    event.preventDefault();
    const args = {};
    for (const field of PROPOSE_FIELDS[op.value]) {
      const { value = '' } = get(`propose-${field}`);
      args[field] = field === 'number' ? Number(value) : value;
    }
    const status = get('actions-status');
    try {
      const r = await fetch('/api/actions', { method: 'POST',
        headers: { 'content-type': 'application/json', 'x-rfactory-action': '1' }, body: JSON.stringify({ action: op.value, args }) });
      const body = await r.json();
      status.textContent = decided(r, body);
      if (r.ok) for (const field of ['number', 'title', 'body']) get(`propose-${field}`).value = '';
    } catch { status.textContent = 'Failed: network'; }
    await loadActions(doc);
  });
}

function loadPanels(doc, agreedItems = false) {
  if (!projectIds.has(doc)) loadShares(doc);
  loadInvestigations(doc);
  loadNotes(doc).then((on) => { if (on !== false) setInterval(() => loadNotes(doc), 30000); });
  loadActions(doc).then(() => setInterval(() => {
    renderActions(doc);
    if (agreedItems || storeOf(doc).agreedDeadlines.size) return loadActions(doc, true);
  }, 30000));
  doc.getElementById('run').addEventListener('click', () => run(doc));
  return run(doc);
}

// /p/<slug> names the page's project; the picker lists the others. Without projects (/api/config), the page of before.
async function openPage(doc, location, config) {
  const loaded = await config;
  if (!loaded || loaded.error || typeof loaded.projects !== 'boolean') {
    doc.getElementById('call').hidden = true;
    doc.getElementById('run').disabled = true;
    doc.getElementById('age').textContent = 'Could not load page configuration.';
    return;
  }
  if (['github', 'jira', 'gitlab', 'linear', 'local-git'].includes(loaded?.source)) {
    sourceKinds.set(doc, loaded.source);
    if (loaded.source === 'github' && loaded.listen) wireCall(doc); // calls on (#207)
    else doc.getElementById('call').hidden = true;
    doc.getElementById('run').addEventListener('click', () => run(doc));
    if (loaded.writes) {
      storeOf(doc).writes = true;
      wireProposals(doc);
      setInterval(() => loadActions(doc), 30000);
      return Promise.all([run(doc), loadActions(doc)]);
    }
    return run(doc);
  }
  if (loaded?.projects !== true) { wireCall(doc); return loadPanels(doc); }
  let list = [];
  try {
    const r = await fetch('/api/projects');
    if (r.ok) list = await r.json();
  } catch { /* the picker stays empty; a link can still resolve */ }
  const get = (id) => doc.getElementById(id);
  const slug = /^\/p\/([^/]+)$/.exec(location.pathname)?.[1];
  let project = null;
  if (slug) {
    try {
      const r = await fetch(`/api/projects/resolve?slug=${encodeURIComponent(decodeURIComponent(slug))}`);
      if (r.ok) project = await r.json();
    } catch { /* reported below */ }
  }
  const picker = get('call-project');
  const option = (value, text) => { const o = el(doc, 'option', text); o.value = value; picker.appendChild(o); };
  option('', 'Choose a project');
  for (const p of list) option(p.slug, p.name);
  if (project && !list.some((p) => p.slug === project.slug)) option(project.slug, project.name);
  picker.value = project ? project.slug : '';
  picker.addEventListener('change', () => { if (picker.value) location.assign(`/p/${encodeURIComponent(picker.value)}`); });
  get('call-projects').hidden = false;
  get('call-join').disabled = !project;
  if (slug && !project) get('project-info').textContent = UNAVAILABLE;
  if (!project) {
    get('age').textContent = slug ? UNAVAILABLE : 'Choose a project';
    get('run').disabled = true;
    return;
  }
  projectIds.set(doc, project.id);
  get('project-info').textContent = `${project.name}: ${project.repositories.map((repo) => repo.path).join(', ')}`;
  wireProjectCall(doc, project);
  return loadPanels(doc, project.agreed_items_enabled === true);
}

if (typeof document !== 'undefined') {
  renderFooter(document);
  const config = fetch('/api/config').then((res) => res.ok ? res.json() : null).catch(() => null);
  config.then((value) => {
    if (!value) return;
    renderFooter(document, value.commit);
    document.getElementById('call-listen').value = value.listen || 'auto';
    if (value.projects === false && !value.sttConfigured) document.getElementById('call-hearing').textContent = 'Hearing: captions (own transcription not configured)';
  });
  openPage(document, window.location, config);
}
if (typeof module !== 'undefined') {
  module.exports = {
    render, renderItem, ago, handleCall, renderActions, loadActions, renderFooter, loadShares, loadInvestigations,
    renderNotes, loadNotes, renderReview, loadReview, renderReviewCard, loadReviewCard, sourceUrl, openPage, loadMeetings,
  };
}
