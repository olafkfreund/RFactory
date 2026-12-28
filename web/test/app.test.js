'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  render, handleCall, renderFooter, loadShares, loadInvestigations,
  renderNotes, loadNotes, renderReview, loadReview, loadActions, renderReviewCard, loadReviewCard, openPage, loadMeetings,
} = require('../public/app.js');

class Node {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.text = ''; this.listeners = {}; }
  set textContent(v) { this.text = String(v); this.children = []; }
  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); }
  get firstChild() { return this.children[0] || null; }
  appendChild(c) { this.children.push(c); return c; }
  removeChild(c) { this.children.splice(this.children.indexOf(c), 1); }
  replaceChildren(...children) { this.children = children; this.text = ''; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(ev, fn) { this.listeners[ev] = fn; }
  querySelector(tag) { return this.all().find((n) => n.tag === tag) || null; }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
}
function shim() {
  const byId = {};
  for (const id of ['done', 'in_progress', 'blocked', 'left', 'now', 'missing', 'next', 'issues', 'unknown']) {
    const s = new Node('section'); s.appendChild(new Node('ul')); byId[id] = s;
    byId[`${id}-count`] = new Node('span');
  }
  for (const id of ['age', 'summary', 'destination', 'review-status', 'review-meta', 'review-provenance', 'review-card-status', 'backlog-count']) byId[id] = new Node('p');
  for (const id of ['review', 'review-card']) { byId[id] = new Node('section'); byId[id].hidden = true; }
  for (const id of ['review-stages', 'review-card-body']) byId[id] = new Node('div');
  for (const id of ['review-failed', 'review-active']) byId[id] = new Node('ul');
  const doc = { createElement: (t) => new Node(t), getElementById: (id) => byId[id] };
  return { doc, byId };
}
const base = { fetched_at: 'now', newest_update: null, summary: null, summary_error: null, destination: 'd' };
const card = (over) => ({ id: 'AF-1', title: 't', state: 'done', evidence: [], ...over });

test('hostile title is text, never an element', () => {
  const { doc, byId } = shim();
  const items = [card({ title: '<img src=x onerror=alert(1)>' })];
  render(doc, { ...base, items, unknown: [] });
  const ul = byId.done.querySelector('ul');
  assert.ok(!ul.all().some((n) => n.tag === 'img'));
  assert.ok(ul.textContent.includes('<img src=x onerror=alert(1)>'));
});

test('footer links to the source commit, or the repository when unset', () => {
  const { doc, byId } = shim();
  byId['source-footer'] = new Node('footer');
  renderFooter(doc, 'abc123');
  assert.equal(byId['source-footer'].textContent, 'RFactory is free software (AGPL-3.0). Source: github.com/olafkfreund/RFactory');
  assert.equal(byId['source-footer'].querySelector('a').attrs.href, 'https://github.com/olafkfreund/RFactory/tree/abc123');
  renderFooter(doc);
  assert.equal(byId['source-footer'].querySelector('a').attrs.href, 'https://github.com/olafkfreund/RFactory');
});

test('href only for https://github.com/ urls', () => {
  const { doc, byId } = shim();
  const items = [
    card({ id: 'A', url: 'javascript:alert(1)' }),
    card({ id: 'B', url: 'https://github.com/o/r/issues/1' }),
    card({ id: 'C', url: 'https://evil.example/' }),
  ];
  render(doc, { ...base, items, unknown: [] });
  const links = byId.done.querySelector('ul').all().filter((n) => n.attrs.href);
  assert.deepEqual(links.map((n) => n.attrs.href), ['https://github.com/o/r/issues/1']);
});

test('data age reads as "as of …, N ago" and marks stale data', () => {
  const { ago } = require('../public/app.js');
  const now = Date.parse('2026-11-17T17:46:00Z');
  assert.equal(ago('2026-11-17T17:45:40Z', now), 'just now');
  assert.equal(ago('2026-11-17T17:43:00Z', now), '3 min ago');
  assert.equal(ago('2026-11-17T12:46:00Z', now), '5 h ago');
  assert.equal(ago('2026-09-29T14:58:41Z', now), '49 days ago');
  assert.equal(ago('not a date', now), 'unknown');
  const { doc, byId } = shim();
  render(doc, { ...base, fetched_at: '2026-11-17T17:45:58Z', newest_update: '2026-09-29T14:58:41Z', items: [], unknown: [] }, now);
  assert.match(byId.age.textContent, /^As of .+ \(just now\) · newest card update .+, 49 days ago$/);
  assert.equal(byId.done.querySelector('ul').textContent, 'None');
});

test('call events: hostile caption and answer are text; answer re-renders the board', () => {
  const { doc, byId } = shim();
  for (const id of ['call-state-text', 'call-mic', 'call-voice', 'call-error', 'call-log', 'call-join', 'call-leave', 'stale', 'summary-card']) byId[id] = new Node('x');
  handleCall(doc, { type: 'state', state: 'in-call' });
  assert.equal(byId['call-state-text'].textContent, 'in-call');
  assert.equal(byId['call-leave'].disabled, false);
  handleCall(doc, { type: 'question', id: '1', speaker: '<b>Eve</b>', text: '<img src=x onerror=1>', kind: 'question' });
  const log = byId['call-log'];
  assert.ok(!log.all().some((n) => n.tag === 'img' || n.tag === 'b'));
  assert.ok(log.textContent.includes('display name, not verified') && log.textContent.includes('<img src=x onerror=1>'));
  const snapshot = { items: [card({ title: 'on board' })], counts: {}, unknown: [], fetched_at: 'now', newest_update: null };
  handleCall(doc, { type: 'answer', text: 'AF-1 is done', snapshot });
  assert.ok(byId.done.textContent.includes('on board'));
  assert.equal(byId.summary.textContent, 'AF-1 is done');
});

test('action panel attributes an agent key and a matching spoken display name separately', () => {
  const { doc, byId } = shim();
  for (const id of ['actions', 'actions-count', 'actions-pending', 'actions-history', 'history']) byId[id] = new Node('div');
  const action = { id: 'spoken', state: 'pending', action: 'create_card', proposed_by: 'MCP: writer' };
  handleCall(doc, { type: 'action-pending', action });
  handleCall(doc, { type: 'action-pending', action: { ...action, id: 'agent', origin: { kind: 'mcp', key_name: 'writer' } } });
  const labels = byId['actions-pending'].all().filter(n => n.text.startsWith('Proposed by')).map(n => n.text);
  assert.deepEqual(labels, ['Proposed by MCP: writer (display name, not verified)', 'Proposed by agent key writer']);
});

test('a pending stop shows one plain-text attempt line', () => {
  const { doc, byId } = shim();
  for (const id of ['actions', 'actions-count', 'actions-pending', 'actions-history', 'history']) byId[id] = new Node('div');
  handleCall(doc, { type: 'action-pending', action: { id: 'stop', state: 'pending', action: 'stop_stage',
    card_key: 'FCT-9', stop: { run_id: '12345678-abcd-4abc-8abc-123456789abc', revision: 2, status: 'dispatched' } } });
  assert.equal(byId['actions-pending'].all().filter(node =>
    node.text === 'Run 12345678-abcd-4abc-8abc-123456789abc, revision 2, dispatched').length, 1);
});

test('action events render as text only, deduplicated by id, with the hash in the buttons', () => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history']) byId[id] = new Node('ul');
  for (const id of ['actions-count']) byId[id] = new Node('span');
  for (const id of ['actions', 'history']) byId[id] = new Node('section');
  const hostile = '<img src=x onerror=alert(1)>';
  const action = { id: 'a1', action: 'create_card', args: { title: hostile }, card_key: null, effects: { text: hostile },
    proposed_by: hostile, expires_at: new Date(Date.now() + 600000).toISOString(), state: 'pending', hash: 'h', description: hostile };
  handleCall(doc, { type: 'action-pending', action });
  handleCall(doc, { type: 'action-pending', action }); // replay
  const pending = byId['actions-pending'];
  assert.equal(pending.children.length, 1);
  assert.ok(!pending.all().some((n) => ['img', 'script'].includes(n.tag)));
  assert.ok(pending.textContent.includes(hostile));
  assert.equal(byId['actions-count'].textContent, '1');
  handleCall(doc, { type: 'action-updated', action: { ...action, state: 'rejected' } });
  assert.equal(byId['actions-pending'].textContent, 'None');
  assert.ok(byId['actions-history'].textContent.includes('rejected'));
  assert.ok(!byId['actions-history'].all().some((n) => n.tag === 'img'));
});

function shareShim() {
  const { doc, byId } = shim();
  byId['share-list'] = new Node('ul'); byId['share-status'] = new Node('p'); byId.share = new Node('section');
  byId.share.hidden = true;
  return { doc, byId };
}
const buttons = (byId) => byId['share-list'].all().filter((n) => n.tag === 'button').map((n) => n.textContent);

test('share panel: approval text with buttons for approvers, running with Stop, unavailable reason, hostile text stays text', async () => {
  const { doc, byId } = shareShim();
  const hostile = '<img src=x onerror=alert(1)>';
  const share = { id: 's1', hash: 'h', state: 'proposed', project: 'Factory', proposed_by: hostile,
    approval_text: 'Share the live CFactory board of Factory, refreshed every 30 seconds.' };
  const realFetch = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => ({ pending: [], running: null, history: [], can_approve: true }) });
  try { await loadShares(doc); } finally { global.fetch = realFetch; }
  assert.equal(byId.share.hidden, true);
  handleCall(doc, { type: 'share-pending', share });
  handleCall(doc, { type: 'share-pending', share }); // replay does not duplicate
  assert.equal(byId.share.hidden, false);
  assert.equal(byId['share-list'].children.length, 1);
  assert.ok(byId['share-list'].textContent.includes('Share the live CFactory board of Factory, refreshed every 30 seconds.'));
  assert.ok(byId['share-list'].textContent.includes(hostile));
  assert.ok(!byId['share-list'].all().some((n) => ['img', 'script'].includes(n.tag)));
  assert.deepEqual(buttons(byId), ['Approve', 'Reject']);
  handleCall(doc, { type: 'share-updated', share: { ...share, state: 'running' } });
  assert.ok(byId['share-list'].textContent.includes('Sharing: CFactory board'));
  assert.deepEqual(buttons(byId), ['Stop']);
  handleCall(doc, { type: 'share-updated', share: { ...share, state: 'stopped' } });
  assert.equal(byId.share.hidden, true);
  handleCall(doc, { type: 'share-unavailable', share: { reason: `no desktop for this call ${hostile}` } });
  assert.ok(byId['share-list'].textContent.includes(`no desktop for this call ${hostile}`));
  assert.deepEqual(buttons(byId), []);
});

test('share buttons are absent for a non-approver', () => {
  const { doc, byId } = shareShim();
  handleCall(doc, { type: 'share-pending', share: { id: 's1', hash: 'h', state: 'proposed', project: 'F', proposed_by: 'x' } });
  assert.deepEqual(buttons(byId), []);
  assert.ok(byId['share-list'].textContent.includes('Share the live CFactory board of F, refreshed every 30 seconds.'));
});

test('standup renders six lists, counts, freshness, times, conflicting count, headline, and keeps hostile text and non-issue URLs inert', () => {
  const { doc, byId } = shim();
  const now = Date.parse('2026-11-23T18:00:00Z');
  const standup = {
    done: [{ card_key: 'AF-1', title: '<script>alert(1)</script>', status: 'done', url: 'https://github.com/o/r/issues/12', why: 'done on the board' }],
    now: [{ card_key: 'AF-2', title: '<img src=x onerror=alert(1)>', status: 'in_progress', url: 'https://github.com/o/r/pull/12', why: '<script>bad</script>' }],
    missing: [{ card_key: 'AF-3', title: 'Missing criteria', status: 'ready', url: 'https://github.com/o/r/issues/notanumber', why: '<img src=x onerror=1>' }],
    next: [{ card_key: 'AF-4', title: 'Next card', status: 'ready', url: 'javascript:alert(1)', why: 'no Factory run yet' }],
    issues: [{ card_key: 'AF-5', title: 'Blocked card', status: 'blocked', url: 'https://github.com/o/r/issues/5?foo=1', why: 'blocked' }],
    unknown: [{ card_key: 'AF-6', title: 'Mystery', status: 'review', why: '' }],
    counts: { done: 1, now: 1, missing: 1, next: 1, issues: 1, unknown: 1, backlog: 4 },
    conflicting: 2,
    freshness: { state: 'stale', last_polled_at: '2026-11-23T17:55:00Z' },
    fetched_at: '2026-11-23T17:59:50Z',
  };
  const headline = 'Board: 1 done, 1 in progress, 1 missing, 1 ready, 1 issues, 1 unknown. Next: Next card; Issue: Blocked card. Issue data is stale.';
  render(doc, { ...base, summary: headline, headline, standup, freshness: standup.freshness, conflicting: 2, fetched_at: standup.fetched_at, items: [], unknown: [] }, now);
  for (const s of ['done', 'now', 'missing', 'next', 'issues', 'unknown']) {
    assert.equal(byId[`${s}-count`].textContent, '1');
    const ul = byId[s].querySelector('ul');
    assert.ok(!ul.all().some((n) => ['script', 'img'].includes(n.tag)));
  }
  assert.ok(byId.done.textContent.includes('<script>alert(1)</script>'));
  assert.ok(byId.done.textContent.includes('done on the board'));
  assert.ok(byId.now.textContent.includes('<img src=x onerror=alert(1)>'));
  assert.ok(byId.now.textContent.includes('<script>bad</script>'));
  assert.ok(byId.missing.textContent.includes('<img src=x onerror=1>'));
  assert.ok(byId.unknown.textContent.includes('review'));
  const allLinks = ['done', 'now', 'missing', 'next', 'issues', 'unknown']
    .flatMap((s) => byId[s].querySelector('ul').all().filter((n) => n.attrs.href).map((n) => n.attrs.href));
  assert.deepEqual(allLinks, ['https://github.com/o/r/issues/12']);
  assert.equal(byId.summary.textContent, headline);
  assert.match(byId.age.textContent, /just now/);
  assert.match(byId.age.textContent, /stale/);
  assert.match(byId.age.textContent, /5 min ago/);
  assert.match(byId.age.textContent, /2 conflicting/);
  assert.equal(byId["backlog-count"].textContent, "4");
});

test('snapshot-less answer event renders its text in the call log and leaves the board as it was', () => {
  const { doc, byId } = shim();
  for (const id of ['call-state-text', 'call-mic', 'call-voice', 'call-error', 'call-log', 'call-join', 'call-leave', 'stale', 'summary-card']) byId[id] = new Node('x');
  render(doc, { ...base, items: [card({ title: 'existing board item' })], unknown: [], summary: 'Initial summary' });
  assert.ok(byId.done.textContent.includes('existing board item'));
  assert.equal(byId.summary.textContent, 'Initial summary');
  handleCall(doc, { type: 'answer', text: 'Board: 1 done. No card highlights.', counts: { done: 1, now: 0, missing: 0, next: 0, issues: 0, unknown: 0 } });
  assert.ok(byId['call-log'].textContent.includes('Board: 1 done. No card highlights.'));
  assert.ok(byId.done.textContent.includes('existing board item'));
  assert.equal(byId.summary.textContent, 'Initial summary');
});

test('review view and card panel: stage counts, failed/active cards, hostile text in description/criteria/detail/comment body/author stays text, comment URL and ref are never links, 404 shows "not in this project", 502 shows "Factory data unavailable (<code>)"', async () => {
  const { doc, byId } = shim();
  const now = Date.parse('2026-11-23T18:00:00Z');
  const scriptTag = '<script>alert(1)</script>';
  const imgTag = '<img src=x onerror=alert(1)>';
  const projectReview = {
    stages: { plan: { done: 2 }, code: { failed: 1 }, test: { dispatched: 1 } },
    failed: [{ card_key: 'AF/1', title: `Failed ${scriptTag}`, stage: 'code' }],
    active: [{ card_key: 'AF-2', title: `Active ${imgTag}`, stage: 'test', status: 'dispatched' }],
    freshness: { state: 'stale', last_polled_at: '2026-11-23T17:55:00Z' },
    conflicting: 3,
    fetched_at: '2026-11-23T17:59:50Z',
    provenance_note: 'Stage results can come from another card with the same correlation key until CFactory#583 is fixed.',
  };
  const cardDetail = {
    card_key: 'AF/1',
    title: 'Card title',
    status: 'in_progress',
    priority: 1,
    tier: 'standard',
    url: 'https://github.com/o/r/issues/42',
    description: `Desc ${scriptTag} and ${imgTag}`,
    acceptance_criteria: [`Crit 1 ${scriptTag}`, `Crit 2 ${imgTag}`],
    stages: [{
      stage: 'code',
      service: 'aifactory',
      status: 'failed',
      detail: `Detail ${scriptTag} ${imgTag}`,
      dispatched_at: '2026-11-23T17:50:00Z',
      ref: 'https://github.com/o/r/pull/99',
    }],
    github_sync_error: 'sync boom',
    discussion: {
      available: true,
      synced_at: '2026-11-23T17:55:00Z',
      note: 'issue data is stale',
      comments: [{
        author: `Author ${scriptTag} ${imgTag}`,
        created_at: '2026-11-23T17:52:00Z',
        body: `Body ${scriptTag} ${imgTag}`,
        url: 'https://github.com/o/r/issues/42#issuecomment-1',
      }],
    },
    not_in_card_data: ['test cases', 'branches', 'pull requests', 'plan findings', 'pending approvals'],
    provenance_note: 'Stage results can come from another card with the same correlation key until CFactory#583 is fixed.',
  };

  const fetchedUrls = [];
  const realFetch = global.fetch;
  try {
    global.fetch = async (url) => {
      fetchedUrls.push(url);
      if (url === '/api/review') return { ok: true, status: 200, json: async () => projectReview };
      if (url === '/api/review/AF%2F1?attempts=1') return { ok: true, status: 200, json: async () => cardDetail };
      if (url === '/api/review/missing?attempts=1') return { ok: false, status: 404, json: async () => ({ error: 'not-found' }) };
      if (url === '/api/review/boom?attempts=1') return { ok: false, status: 502, json: async () => ({ error: 'source-timeout' }) };
      throw new Error(`unexpected url ${url}`);
    };

    await loadReview(doc, now);
    assert.equal(byId.review.hidden, false);
    assert.match(byId['review-meta'].textContent, /issue data stale/);
    assert.match(byId['review-meta'].textContent, /3 conflicting/);
    assert.match(byId['review-provenance'].textContent, /CFactory#583/);
    assert.match(byId['review-stages'].textContent, /plan: 2 done/);
    assert.match(byId['review-stages'].textContent, /code: 1 failed/);
    assert.match(byId['review-stages'].textContent, /test: 1 dispatched/);
    assert.ok(!byId['review-failed'].all().some((n) => ['script', 'img'].includes(n.tag)));
    assert.ok(!byId['review-active'].all().some((n) => ['script', 'img'].includes(n.tag)));

    // Clicking the failed card button loads /api/review/AF%2F1
    const failedBtn = byId['review-failed'].querySelector('button');
    await failedBtn.listeners.click();
    assert.ok(fetchedUrls.includes('/api/review/AF%2F1?attempts=1'));
    assert.equal(byId['review-card'].hidden, false);

    const body = byId['review-card-body'];
    assert.ok(!body.all().some((n) => ['script', 'img'].includes(n.tag)));
    assert.ok(body.textContent.includes(cardDetail.description));
    assert.ok(body.textContent.includes(cardDetail.acceptance_criteria[0]));
    assert.ok(body.textContent.includes(cardDetail.acceptance_criteria[1]));
    assert.ok(body.textContent.includes(cardDetail.stages[0].detail));
    assert.ok(body.textContent.includes(cardDetail.stages[0].ref));
    assert.ok(body.textContent.includes(cardDetail.github_sync_error));
    assert.ok(body.textContent.includes(cardDetail.discussion.note));
    assert.ok(body.textContent.includes(cardDetail.discussion.comments[0].author));
    assert.ok(body.textContent.includes(cardDetail.discussion.comments[0].body));
    assert.ok(body.textContent.includes(cardDetail.discussion.comments[0].url));
    assert.ok(body.textContent.includes('not in the card data (olafkfreund/CFactory#583)'));
    assert.ok(body.textContent.includes(cardDetail.provenance_note));

    // Only the card's parsed issue_ref URL is a link; comment URL and ref are plain text, never links
    const links = body.all().filter((n) => n.tag === 'a' || n.attrs.href);
    assert.deepEqual(links.map((n) => n.attrs.href), ['https://github.com/o/r/issues/42']);

    // 404 shows "not in this project"
    await loadReviewCard(doc, 'missing');
    assert.equal(byId['review-card-status'].textContent, 'not in this project');

    // 502 shows "Factory data unavailable (<code>)"
    await loadReviewCard(doc, 'boom');
    assert.equal(byId['review-card-status'].textContent, 'Factory data unavailable (source-timeout)');

    global.fetch = async () => ({ ok: false, status: 502, json: async () => ({ error: 'source-error' }) });
    await loadReview(doc, now);
    assert.equal(byId['review-status'].textContent, 'Factory data unavailable (source-error)');
  } finally {
    global.fetch = realFetch;
  }
});

test('a slower response for an earlier card never overwrites the latest card', async () => {
  const { doc, byId } = shim();
  const realFetch = global.fetch;
  let releaseA;
  const card = (key) => ({ card_key: key, title: `Title ${key}`, status: 'ready', stages: [], acceptance_criteria: [],
    discussion: { available: false, note: 'discussion not available', comments: [] }, not_in_card_data: [] });
  try {
    global.fetch = async (url) => {
      if (url === '/api/review/A?attempts=1') { await new Promise((r) => { releaseA = r; }); return { ok: true, status: 200, json: async () => card('A') }; }
      return { ok: true, status: 200, json: async () => card('B') };
    };
    const a = loadReviewCard(doc, 'A');
    await loadReviewCard(doc, 'B');
    releaseA();
    await a;
    assert.ok(byId['review-card-body'].textContent.includes('Title B'));
    assert.ok(!byId['review-card-body'].textContent.includes('Title A'));
  } finally {
    global.fetch = realFetch;
  }
});

test('investigation panel shows an agent key origin apart from a spoken name', () => {
  const { doc, byId } = shim();
  byId.investigation = new Node('section');
  const list = byId['investigation-list'] = new Node('ul');
  const spoken = { id: 'spoken', state: 'proposed', proposed_by: 'MCP: build', approval_text: 'Approve this.' };
  handleCall(doc, { type: 'investigation-updated', investigation: spoken });
  handleCall(doc, { type: 'investigation-updated', investigation: { ...spoken, id: 'agent', origin: { kind: 'mcp', key_name: 'build' } } });
  const labels = list.all().filter(n => n.text.startsWith('Proposed by')).map(n => n.text);
  assert.deepEqual(labels, ['Proposed by agent key build', 'Proposed by MCP: build (display name, not verified)']);
});

test('investigation panel keeps an agent request literal and apart from the terms', () => {
  const { doc, byId } = shim();
  byId.investigation = new Node('section');
  const list = byId['investigation-list'] = new Node('ul');
  const request = 'Check <b>this</b>. Read-only; no tests...';
  const terms = 'Investigate in o/r @ abcdef0. Read-only; run npm test; at most 30 minutes, 2 M tokens and 200 turns.';
  const entry = { id: 'agent', origin: { kind: 'mcp', key_name: 'build' }, proposed_by: 'MCP: build',
    request, approval_text: terms, repo: 'o/r', sha: 'abcdef0123456789' };
  for (const state of ['proposed', 'running', 'completed']) {
    handleCall(doc, { type: 'investigation-updated', investigation: { ...entry, state } });
    const fields = list.firstChild.children.slice(0, 4);
    assert.deepEqual(fields.map(n => n.textContent), [state === 'proposed' ? terms : 'Investigate in o/r @ abcdef0',
      'Proposed by agent key build', 'Request from agent key build:', request]);
    assert.equal(fields[3].children.length, 0);
  }
});

test('investigation panel attributes a CLI proposal and keeps its request literal', () => {
  const { doc, byId } = shim();
  byId.investigation = new Node('section');
  const list = byId['investigation-list'] = new Node('ul');
  const request = 'Check <b>this</b>';
  handleCall(doc, { type: 'investigation-updated', investigation: { id: 'cli', state: 'proposed',
    origin: { kind: 'cli', email: 'a@example.com' }, proposed_by: 'CLI: a@example.com', request,
    approval_text: 'terms', repo: 'o/r', sha: 'abcdef0123456789' } });
  const fields = list.firstChild.children;
  assert.deepEqual(fields.slice(0, 4).map(n => n.textContent),
    ['terms', 'Proposed from the CLI by a@example.com', 'Request from the CLI:', request]);
  assert.equal(fields[3].children.length, 0);
  assert.ok(!fields.some(n => /display name/.test(n.textContent)));
});

test('investigation panel: limits, approval for approvers only, unconfirmed states, hostile report stays text', async () => {
  const { doc, byId } = shim();
  byId['investigation-list'] = new Node('ul'); byId['investigation-status'] = new Node('p'); byId.investigation = new Node('section');
  byId.investigation.hidden = true;
  const list = byId['investigation-list'];
  const labels = () => list.all().filter((n) => n.tag === 'button').map((n) => n.textContent);
  const hostile = '<img src=x onerror=alert(1)>';
  const base = { id: 'i1', hash: 'h', repo: 'o/r', sha: 'a'.repeat(40), request: hostile, proposed_by: 'x',
    limits: { minutes: 30, tokens: 2000000, turns: 200 } };
  const send = (over) => handleCall(doc, { type: 'investigation-updated', investigation: { ...base, ...over } });
  send({ state: 'proposed', approval_text: 'Approve this.' });
  assert.equal(byId.investigation.hidden, false);
  assert.deepEqual(labels(), []); // not an approver
  assert.ok(list.textContent.includes('Limits: 30 minutes, 2000000 tokens, 200 turns'));
  const realFetch = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => ({ pending: [{ ...base, state: 'proposed', approval_text: 'Approve this.' }], running: null, history: [], can_approve: true }) });
  try { await loadInvestigations(doc); } finally { global.fetch = realFetch; }
  assert.deepEqual(labels(), ['Approve', 'Reject']);
  for (const reason of ['start not confirmed', 'stop not confirmed']) {
    send({ state: 'uncertain', reason });
    assert.ok(list.textContent.includes(`State: ${reason}`));
    assert.deepEqual(labels(), ['Stop']);
  }
  let sent;
  global.fetch = async (url, options) => { sent = [url, JSON.parse(options.body)]; return { ok: true, json: async () => ({ text: 'ok' }) }; };
  try { await list.all().find((n) => n.tag === 'button').listeners.click(); } finally { global.fetch = realFetch; }
  assert.deepEqual(sent, ['/api/investigations/stop', { id: 'i1' }]);
  const other = { ...base, id: 'i2', state: 'uncertain', reason: 'start not confirmed' };
  global.fetch = async () => ({ ok: true, json: async () => ({ pending: [], running: base, active: [{ ...base, state: 'running' }, other], history: [], can_approve: true }) });
  try { await loadInvestigations(doc); } finally { global.fetch = realFetch; }
  assert.deepEqual(labels(), ['Stop', 'Stop']); // every unresolved row, each with its own Stop
  // a late GET answer must not overwrite the newer event-stream state
  global.fetch = async () => ({ ok: true, json: async () => ({ pending: [], running: { ...base, state: 'running' }, history: [], can_approve: true }) });
  try { await loadInvestigations(doc); } finally { global.fetch = realFetch; }
  assert.ok(list.textContent.includes('State: stop not confirmed'));
  send({ state: 'completed', tests: [{ command: 'x', exit_code: 1 }], test_sentences: [`${hostile}: 41 passed, 1 failed, 0 skipped.`],
    report: { findings: hostile, refs: [{ file: hostile, line: 3 }] } });
  assert.equal(list.children.length, 2);
  assert.ok(list.textContent.includes(`${hostile}: 41 passed, 1 failed, 0 skipped.`));
  assert.ok(!list.textContent.includes('undefined'));
  assert.ok(list.textContent.includes(`${hostile}:3`));
  assert.ok(!list.all().some((n) => ['img', 'script'].includes(n.tag)));
  assert.deepEqual(labels(), ['Stop']); // only the other, still unresolved row
});

test('lookup limits and sources: links go to CFactory or the bound repository only', () => {
  const { doc, byId } = shim();
  byId['call-log'] = new Node('ul');
  byId['call-limits'] = new Node('p');
  const limits = { type: 'limits', budget_usd: 2, spent_usd: 0.25, answer_seconds: 90, lookups_per_question: 8, exhausted: false, github: 'o/r' };
  handleCall(doc, limits);
  assert.equal(byId['call-limits'].textContent, 'Lookups: $0.25 of $2.00 · 90 s per answer · 8 lookups per question');
  handleCall(doc, { type: 'answer', text: 'x', sources: [
    { kind: 'card', ref: 'FCT-1', title: '<b>t</b>' }, { kind: 'jira', ref: 'FCT-1', title: '<b>j</b>' },
    { kind: 'issue', ref: 3, title: 'bug' }, { kind: 'pr', ref: 4, title: '#4' },
    { kind: 'file', ref: 'src/a b.js', title: 'src/a b.js' }, { kind: 'file', ref: '../../evil/x' }, { kind: 'card', ref: 'javascript:1' },
  ] });
  const nodes = byId['call-log'].all();
  assert.deepEqual(nodes.filter((n) => n.tag === 'a').map((n) => n.attrs.href), [
    'https://github.com/o/r/issues/3', 'https://github.com/o/r/pull/4',
    'https://github.com/o/r/blob/HEAD/src/a%20b.js']);
  assert.ok(!nodes.some((n) => n.tag === 'b'));
  assert.deepEqual(nodes.filter((n) => n.tag === 'button').map((n) => n.textContent), ['card FCT-1: <b>t</b>']);
  assert.ok(nodes.some((n) => n.className === 'who' && n.textContent === 'Jira FCT-1: <b>j</b>'));
  handleCall(doc, { ...limits, exhausted: true, github: null });
  assert.equal(byId['call-limits'].textContent, 'lookup budget used');
});

test('#52: source links per repository; a repo outside githubs gets none; no githubs keeps the bound repository', () => {
  const { doc, byId } = shim();
  byId['call-log'] = new Node('ul');
  byId['call-limits'] = new Node('p');
  const limits = { type: 'limits', budget_usd: 2, spent_usd: 0, answer_seconds: 90, lookups_per_question: 8, exhausted: false, github: null };
  const hrefs = () => byId['call-log'].all().filter((n) => n.tag === 'a').map((n) => n.attrs.href);
  const sources = [{ kind: 'issue', ref: 3, repo: 'o/a' }, { kind: 'issue', ref: 4, repo: 'o/b' }, { kind: 'issue', ref: 5, repo: 'x/evil' }, { kind: 'pr', ref: 6 }];
  handleCall(doc, { ...limits, githubs: ['o/a', 'o/b'] });
  handleCall(doc, { type: 'answer', text: 'x', sources });
  assert.deepEqual(hrefs(), ['https://github.com/o/a/issues/3', 'https://github.com/o/b/issues/4']);
  const legacy = shim();
  legacy.byId['call-log'] = new Node('ul');
  handleCall(legacy.doc, { ...limits, github: 'o/a' }); // no projects block: no githubs
  handleCall(legacy.doc, { type: 'answer', text: 'x', sources: [{ kind: 'issue', ref: 3 }] });
  assert.deepEqual(legacy.byId['call-log'].all().filter((n) => n.tag === 'a').map((n) => n.attrs.href), ['https://github.com/o/a/issues/3']);
});

test('#52: an action item shows its repository; a 409 not-this-project says so', async () => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history']) byId[id] = new Node('ul');
  byId['actions-count'] = new Node('span'); byId.actions = new Node('section'); byId.history = new Node('section');
  byId['actions-status'] = new Node('p');
  const action = { id: 'a9', hash: 'h', state: 'pending', action: 'create_card', args: {}, proposed_by: 'x', expires_at: new Date(Date.now() + 600000).toISOString(), repository_path: 'o/<b>' };
  const other = { ...action, id: 'a10', repository_path: undefined };
  const realFetch = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => ({ pending: [action, other], history: [], can_approve: true }) });
  try { await loadActions(doc); } finally { global.fetch = realFetch; }
  const text = byId['actions-pending'].textContent;
  assert.ok(text.includes('Repository: o/<b>'));
  assert.equal(text.split('Repository:').length, 2);
  global.fetch = async () => ({ ok: false, status: 409, json: async () => ({ error: 'not-this-project' }) });
  try {
    byId['actions-pending'].all().find((n) => n.tag === 'button' && n.textContent === 'Approve').listeners.click();
    await settle();
  } finally { global.fetch = realFetch; }
  assert.equal(byId['actions-status'].textContent, "This belongs to another project's call.");
});

test('a redacted or comma-holding file source never gets a wrong link', async () => {
  const { sourceUrl } = require('../public/app.js');
  assert.equal(sourceUrl('o/r', { kind: 'file', ref: 'cfg/[redacted].env' }), null);
  assert.equal(sourceUrl('o/r', { kind: 'file', ref: 'a,b.txt' }), 'https://github.com/o/r/blob/HEAD/a%2Cb.txt');
});

// #52: the project page. A fake server answers by URL; streams and timers are captured.
const ALPHA = { id: 'id-a', name: 'Alpha', slug: 'alpha', repositories: [{ id: 1, path: 'o/a' }, { id: 2, path: 'o/z' }] };
const BETA = { id: 'id-b', name: 'Beta <b>', slug: 'beta', repositories: [{ id: 3, path: 'o/b' }] };
const settle = () => new Promise((resolve) => setImmediate(resolve));

async function projectPage(t, path, { config = { projects: true }, routes = {}, status = { running: false, starting: false, busy: false }, elevation = false } = {}) {
  const { doc, byId } = shim();
  for (const id of ['run', 'status', 'stale', 'summary-card', 'call', 'call-join', 'call-leave', 'call-link', 'call-listen', 'call-error', 'call-state-text', 'call-log',
    'call-mic', 'call-voice', 'call-projects', 'call-project', 'project-info', 'call-busy', 'actions', 'actions-pending', 'actions-history', 'actions-count', 'history',
    'call-readiness', 'call-hearing', 'call-state', 'share-progress', 'project-board-link', 'share', 'share-list', 'investigation', 'investigation-list', 'notes', 'notes-list', 'notes-status',
    'actions-status', 'propose', 'propose-op', 'propose-number-field', 'propose-number', 'propose-title-field', 'propose-title', 'propose-body-field', 'propose-body']) byId[id] = new Node('x');
  byId['call-leave'].disabled = true;
  if (elevation) {
    for (const id of ['call-elevation', 'grant-status', 'grant-error', 'grant-request', 'grant-request-button', 'grant-scope', 'grant-verify',
      'grant-verify-button', 'grant-code', 'grant-revoke', 'grant-revoke-note', 'grant-commands', 'call-schedule', 'schedule-slots', 'schedule-add', 'schedule-link',
      'schedule-start', 'schedule-end', 'schedule-status']) byId[id] = new Node('x');
  }
  const page = { doc, byId, requests: [], streams: [], timers: [], panelTimers: [], assigned: [], headers: [], status };
  const answers = { '/api/projects': [200, [ALPHA, BETA]], '/api/projects/resolve?slug=alpha': [200, ALPHA], ...routes };
  const real = { fetch: global.fetch, EventSource: global.EventSource, setInterval: global.setInterval };
  t.after(() => Object.assign(global, real));
  global.fetch = async (url, options = {}) => {
    page.requests.push([options.method || 'GET', url, ...(options.body ? [JSON.parse(options.body)] : [])]);
    page.headers.push(options.headers);
    const [code, body] = answers[url] || (url === '/api/call/status?project=id-a' ? [200, page.status]
      : url === '/api/call' ? answers.call || [202, { ok: true }] : [403, { error: 'project-not-allowed' }]);
    return { ok: code < 300, status: code, json: async () => body };
  };
  global.EventSource = class { constructor(url) { this.url = url; page.streams.push(this); } close() { this.closed = true; }
    send(event) { this.onmessage({ data: JSON.stringify(event) }); } };
  global.setInterval = (fn, ms) => { if (ms === 5000) page.timers.push(fn); if (ms === 30000) page.panelTimers.push(fn); };
  await openPage(doc, { pathname: path, assign: (url) => page.assigned.push(url) }, Promise.resolve(config));
  await settle();
  page.urls = () => page.requests.map((r) => r[1]);
  page.click = async (id) => { await byId[id].listeners.click(); await settle(); };
  page.poll = async () => { await page.timers[0](); await settle(); };
  return page;
}

test('elevation controls get generation from grant status, scope mutations and clear submitted secrets', async (t) => {
  for (const projects of [false, true]) {
    const path = projects ? '/p/alpha' : '/';
    const suffix = projects ? '?project=id-a' : '';
    const grants = '/api/call/grant';
    const schedules = '/api/call/schedules';
    const state = { grant: null, pending: false, scheduled: true, can_approve: true, can_verify: false, display_ready: true, generation: 42 };
    const schedule = { slots: [{ id: 'meeting', label: '<img> Meeting', starts_at: 2000000000000, ends_at: 2000000036000 }], can_approve: true };
    const routes = {
      [grants + suffix]: [200, state],
      [`${grants}/request${suffix}`]: [200, {}],
      [`${grants}/verify${suffix}`]: [200, {}],
      [`${grants}/revoke${suffix}`]: [200, {}],
      [schedules + suffix]: [200, schedule],
      [`${schedules}/meeting${suffix}`]: [200, {}],
    };
    const p = await projectPage(t, path, { config: { projects }, routes, elevation: true,
      status: { running: true, starting: false, busy: false, generation: 3 } });
    const get = (id) => p.byId[id];
    const submit = (id) => get(id).listeners.submit({ preventDefault() {} });
    const mutation = (verb, url, body) => {
      const index = p.requests.findIndex(([method, requested]) => method === verb && requested === url + suffix);
      assert.notEqual(index, -1, url);
      assert.equal(p.headers[index]['x-rfactory-action'], '1');
      assert.deepEqual(p.requests[index], [verb, url + suffix, ...(body ? [body] : [])]);
    };
    assert.ok(p.urls().includes(grants + suffix));
    assert.equal(get('grant-request').hidden, false);
    // The nodes here are synthetic, so check the shipped page has the warning.
    assert.match(require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/index.html'), 'utf8'),
      /id="grant-revoke-note"[^>]*>Revoke may also discard a running plan, which cannot be undone\.</);
    assert.equal(get('grant-revoke-note').hidden, true);
    assert.equal(get('grant-verify').hidden, true);
    get('grant-scope').value = 'tests';
    state.pending = true;
    state.can_verify = true;
    await p.click('grant-request-button');
    mutation('POST', `${grants}/request`, { scope: 'tests', generation: 42 });
    assert.equal(get('grant-verify').hidden, false);
    const code = 'A2CD34';
    get('grant-code').value = code;
    const submitting = submit('grant-verify');
    assert.equal(get('grant-code').value, '');
    await submitting;
    mutation('POST', `${grants}/verify`, { code, generation: 42 });
    state.pending = false;
    state.can_verify = false;
    state.grant = { grant_id: 'grant-1', granted_by: '<script>owner', scope: 'tests', expires_at: 2000000000000 };
    p.streams[0].send({ type: 'grant-updated', state: 'granted' });
    await settle();
    assert.match(get('grant-status').textContent, /Elevated.*tests.*<script>owner.*expires/);
    assert.equal(get('grant-revoke').hidden, false);
    assert.equal(get('grant-revoke-note').hidden, false);
    await p.click('grant-revoke');
    mutation('POST', `${grants}/revoke`, { grant_id: 'grant-1', generation: 42 });
    assert.equal(get('schedule-slots').all().some((node) => node.tag === 'img'), false);
    await get('schedule-slots').all().find((node) => node.tag === 'button').listeners.click();
    mutation('DELETE', `${schedules}/meeting`);
    const link = 'https://teams.microsoft.com/meet/123?p=fixture';
    get('schedule-link').value = link;
    get('schedule-start').value = '2033-05-18T10:00';
    get('schedule-end').value = '2033-05-18T10:30';
    await submit('schedule-add');
    mutation('POST', schedules, { link, starts_at: new Date('2033-05-18T10:00').getTime(), ends_at: new Date('2033-05-18T10:30').getTime() });
    assert.equal(get('schedule-link').value, '');
    if (!projects) assert.ok(!p.urls().includes('/api/call/status'));
  }
});

test('#216 a run-tests button per repository shows only to an approver with a tests grant and posts its id', async (t) => {
  const grants = '/api/call/grant';
  const grant = { grant_id: 'grant-1', granted_by: 'a', scope: 'read', expires_at: 2000000000000 };
  const state = { grant, pending: false, scheduled: true, can_approve: true, can_verify: false, display_ready: true, generation: 42,
    commands: [{ repository_id: 7, label: '<b>notes-api' }, { repository_id: 8, label: 'web' }] };
  const p = await projectPage(t, '/', { config: { projects: false }, elevation: true,
    routes: { [grants]: [200, state], [`${grants}/command`]: [200, { ok: true }] } });
  const buttons = () => p.byId['grant-commands'].all().filter((node) => node.tag === 'button');
  const refresh = async () => { p.streams[0].send({ type: 'grant-updated', state: 'granted' }); await settle(); };
  assert.equal(buttons().length, 0, 'read scope');
  for (const scope of ['branch-write', 'tests']) {
    grant.scope = scope;
    await refresh();
    await refresh();
    assert.deepEqual(buttons().map((node) => node.textContent), ['Run tests · <b>notes-api', 'Run tests · web']);
  }
  const kept = buttons()[0];
  await refresh();
  assert.equal(buttons()[0], kept, 'an unchanged list keeps its buttons, and so the focus');
  await buttons()[0].listeners.click();
  await settle();
  const post = p.requests.find(([method, url]) => method === 'POST' && url === `${grants}/command`);
  assert.deepEqual(post[2], { repository_id: 7, generation: 42 });
  state.can_approve = false;
  await refresh();
  assert.equal(buttons().length, 0, 'not an approver');
  state.can_approve = true;
  state.grant = null;
  await refresh();
  assert.equal(buttons().length, 0, 'no grant');
});

test('#216 a command run shows its output as text and its proposer without the not-verified note', () => {
  const { doc, byId } = shim();
  for (const id of ['investigation', 'investigation-list']) byId[id] = new Node('x');
  const output = '<img src=x onerror=1>\nFAIL one';
  handleCall(doc, { type: 'investigation-updated', investigation: { id: 'c1', grant_id: 'g1', state: 'completed', repo: 'o/r', sha: 'a'.repeat(40),
    request: 'Run.', proposed_by: 'a@example.com', limits: {}, output } });
  const list = byId['investigation-list'];
  assert.ok(list.all().some((node) => node.tag === 'pre' && node.textContent === output));
  assert.equal(list.all().some((node) => node.tag === 'img'), false);
  assert.ok(list.textContent.includes('Proposed by a@example.com'));
  assert.ok(!list.textContent.includes('not verified'));
});

test('pairing eligibility refreshes during a live call and Verify is restricted to its requester', async (t) => {
  const url = '/api/call/grant';
  const state = { grant: null, pending: false, scheduled: false, can_approve: true, can_verify: false, display_ready: true, generation: 1 };
  const p = await projectPage(t, '/', { config: { projects: false }, routes: { [url]: [200, state] }, elevation: true });
  const stream = p.streams[0];
  const request = p.byId['grant-request'];
  const verify = p.byId['grant-verify'];
  stream.send({ type: 'state', state: 'in-call' });
  await settle();
  assert.equal(request.hidden, true);
  state.scheduled = true;
  await p.poll();
  assert.equal(request.hidden, false);
  state.pending = true;
  await p.poll();
  assert.equal(verify.hidden, true);
  state.can_verify = true;
  await p.poll();
  assert.equal(verify.hidden, false);
  state.display_ready = false;
  state.pending = state.can_verify = false;
  await p.poll();
  assert.equal(request.hidden, true);
  assert.equal(verify.hidden, true);
  assert.match(p.byId['grant-status'].textContent, /camera tile is unavailable/);
  stream.send({ type: 'state', state: 'stopped' });
  await settle();
  const requests = p.requests.length;
  await p.poll();
  assert.equal(p.requests.length, requests);
});

test('a project page shows its repositories, scopes every read and starts with the stable id', async (t) => {
  const p = await projectPage(t, '/p/alpha');
  assert.equal(p.byId['project-info'].textContent, 'Alpha: o/a, o/z');
  assert.equal(p.byId['call-projects'].hidden, false);
  assert.equal(p.byId['call-project'].value, 'alpha');
  assert.deepEqual(p.byId['call-project'].children.map((o) => [o.value, o.textContent]), [['', 'Choose a project'], ['alpha', 'Alpha'], ['beta', 'Beta <b>']]);
  for (const url of ['standup', 'review', 'actions', 'investigations', 'notes']) assert.ok(p.urls().includes(`/api/${url}?project=id-a`), url);
  await loadReviewCard(p.doc, 'AF-1');
  assert.equal(p.urls().at(-1), '/api/review/AF-1?attempts=1&project=id-a');
  assert.equal(p.streams.length, 0); // no call: no stream
  p.byId['call-link'].value = ' https://meet.google.com/abc-defg-hij ';
  p.byId['call-listen'].value = 'auto';
  p.status = { running: true, starting: false, busy: false, generation: 4 };
  await p.click('call-join');
  assert.deepEqual(p.requests.find((r) => r[0] === 'POST' && r[1] === '/api/call')[2], { link: 'https://meet.google.com/abc-defg-hij', listen: 'auto', project_id: 'id-a' });
  assert.deepEqual(p.streams.map((s) => s.url), ['/api/call/events?project=id-a&generation=4']);
  p.streams[0].send({ type: 'replay-complete' });
  p.streams[0].send({ type: 'state', state: 'in-call' });
  assert.equal(p.byId['call-leave'].disabled, false);
  await p.poll();
  assert.equal(p.streams.length, 1); // one stream per call
  await p.click('call-leave');
  assert.deepEqual(p.requests.find((r) => r[0] === 'DELETE')[2], { generation: 4 });
  p.status = { running: false, starting: false, busy: false };
  p.streams[0].send({ type: 'state', state: 'stopped' });
  p.streams[0].send({ type: 'ended' });
  await settle();
  assert.equal(p.streams[0].closed, true);
  assert.deepEqual([p.byId['call-join'].disabled, p.byId['call-leave'].disabled], [false, true]);
});

test('the call form submits only listed provider choices and attributes answers with their sources', async (t) => {
  const gemini = { provider: 'google', model: 'gemini-2.5-flash' };
  const providers = [{ provider: 'anthropic', model: 'default' }, { provider: 'openai', model: 'gpt-5-mini' }, gemini];
  const p = await projectPage(t, '/p/alpha', { routes: {
    '/api/projects/resolve?slug=alpha': [200, { ...ALPHA, providers: [...providers, { provider: 'other', model: 'unknown' }] }],
    call: [403, { error: 'provider-unavailable' }],
  } });
  const picker = p.byId['call-projects'].querySelector('select');
  assert.equal(picker.attrs.id, 'call-provider');
  assert.deepEqual(picker.children.map((option) => option.textContent), ['Claude', 'OpenAI (gpt-5-mini)', 'Gemini (gemini-2.5-flash)']);
  picker.value = '9';
  await p.click('call-join');
  assert.ok(!p.requests.some(([method, url]) => method === 'POST' && url === '/api/call'));
  assert.match(p.byId['call-error'].textContent, /provider is not available/);
  picker.value = '1';
  p.byId['call-link'].value = 'https://meet.google.com/abc-defg-hij';
  p.byId['call-listen'].value = 'platform';
  await p.click('call-join');
  const post = p.requests.find(([method, url]) => method === 'POST' && url === '/api/call');
  assert.deepEqual({ provider: post[2].provider, model: post[2].model }, providers[1]);
  assert.match(p.byId['call-error'].textContent, /provider is not available/);

  handleCall(p.doc, { type: 'provider', ...providers[1] });
  assert.match(p.byId['call-projects'].textContent, /Question provider: OpenAI/);
  handleCall(p.doc, { type: 'provider', ...gemini });
  assert.match(p.byId['call-projects'].textContent, /Question provider: Gemini \(gemini-2\.5-flash\)/);
  handleCall(p.doc, { type: 'limits', budget_usd: 2, spent_usd: 0, lookups_per_question: 8, answer_seconds: 90, github: 'o/a' });
  handleCall(p.doc, { type: 'answer', ...providers[1], text: 'It is open.', sources: [{ kind: 'issue', ref: 3 }] });
  handleCall(p.doc, { type: 'answer', ...providers[0], text: 'I agree.', sources: [] });
  handleCall(p.doc, { type: 'answer', ...gemini, text: 'It is still open.', sources: [] });
  const [openAi, claude, google] = p.byId['call-log'].children;
  assert.match(openAi.textContent, /OpenAI \(gpt-5-mini\) answered/);
  assert.equal(openAi.querySelector('a').attrs.href, 'https://github.com/o/a/issues/3');
  assert.match(claude.textContent, /Claude answered/);
  assert.match(google.textContent, /Gemini \(gemini-2\.5-flash\) answered/);
});

test('another project\'s call shows busy and opens no stream, until it is over', async (t) => {
  const p = await projectPage(t, '/p/alpha', { status: { running: false, starting: false, busy: true } });
  assert.equal(p.byId['call-readiness'].textContent, 'A call is already running for another project.');
  assert.equal(p.byId['call-join'].disabled, true);
  assert.equal(p.streams.length, 0);
  p.status = { running: false, starting: false, busy: false };
  await p.poll();
  assert.deepEqual([p.byId['call-busy'].textContent, p.byId['call-join'].disabled], ['', false]);
  p.status = { running: true, starting: false, busy: false, generation: 3 };
  await p.poll();
  assert.equal(p.streams.length, 1);
});

test('unknown, ambiguous and not-allowed links, and a refused start, show the project as unavailable', async (t) => {
  for (const answer of [[404, { error: 'project-unknown' }], [403, { error: 'project-not-allowed' }], [502, { error: 'project-resolve-failed' }]]) {
    const p = await projectPage(t, '/p/nope', { routes: { '/api/projects/resolve?slug=nope': answer } });
    assert.equal(p.byId['project-info'].textContent, "This project isn't available for calls");
    assert.equal(p.byId['call-join'].disabled, true);
    assert.equal(p.byId.run.disabled, true);
    assert.equal(p.timers.length, 0);
    assert.equal(p.streams.length, 0);
    assert.deepEqual(p.urls(), ['/api/projects', '/api/projects/resolve?slug=nope']);
  }
  const p = await projectPage(t, '/p/alpha', { routes: { call: [404, { error: 'project-unknown' }] } });
  p.byId['call-link'].value = 'x';
  await p.click('call-join');
  assert.equal(p.byId['call-error'].textContent, "This project isn't available for calls");
});

test('the front page only offers the picker, which opens the project\'s own page', async (t) => {
  const p = await projectPage(t, '/');
  assert.equal(p.byId.age.textContent, 'Choose a project');
  assert.equal(p.timers.length, 0);
  assert.equal(p.streams.length, 0);
  assert.deepEqual(p.urls(), ['/api/projects']);
  p.byId['call-project'].value = 'beta';
  p.byId['call-project'].listeners.change();
  assert.deepEqual(p.assigned, ['/p/beta']);
});

test('without a projects block the page asks and streams as before', async (t) => {
  for (const config of [{ projects: false }, null]) { // null: /api/config did not answer
    const other = await projectPage(t, '/', { config });
    assert.ok(!other.urls().some((url) => url.startsWith('/api/projects')));
  }
  const p = await projectPage(t, '/', { config: { projects: false } });
  for (const url of ['/api/standup', '/api/review', '/api/actions', '/api/shares', '/api/investigations', '/api/notes']) assert.ok(p.urls().includes(url), url);
  assert.ok(!p.urls().some((url) => url.includes('project=') || url === '/api/call/status'));
  assert.deepEqual(p.streams.map((s) => s.url), ['/api/call/events']);
  assert.notEqual(p.byId['call-projects'].hidden, false);
  await p.click('call-leave');
  assert.deepEqual(p.requests.at(-1), ['DELETE', '/api/call']);
});

test('decisions carry the project, a share Stop its id, and a link slug is encoded', async (t) => {
  const denied = [409, { error: 'not-this-project' }];
  const p = await projectPage(t, '/p/alpha', { status: { running: true, generation: 1, busy: false, starting: false }, routes: {
    '/api/shares/stop?project=id-a': denied, '/api/investigations/stop?project=id-a': denied } });
  const click = async (list, label) => { await p.byId[list].all().find((n) => n.tag === 'button' && n.textContent === label).listeners.click(); await settle(); };
  for (const id of ['actions-status', 'share-status', 'investigation-status']) p.byId[id] = new Node('p');
  p.streams[0].send({ type: 'replay-complete' });
  p.streams[0].send({ type: 'share-updated', share: { id: 's1', state: 'running' } });
  await click('share-list', 'Stop');
  assert.deepEqual(p.requests.at(-1), ['POST', '/api/shares/stop?project=id-a', { id: 's1' }]);
  assert.equal(p.byId['share-status'].textContent, "This belongs to another project's call.");
  handleCall(p.doc, { type: 'investigation-updated', investigation: { id: 'i1', state: 'running' } });
  await click('investigation-list', 'Stop');
  assert.deepEqual(p.requests.at(-1), ['POST', '/api/investigations/stop?project=id-a', { id: 'i1' }]);
  assert.equal(p.byId['investigation-status'].textContent, "This belongs to another project's call.");
  const odd = await projectPage(t, '/p/a&slug=b');
  assert.ok(odd.urls().includes('/api/projects/resolve?slug=a%26slug%3Db'));
  const broken = await projectPage(t, '/p/%E0%A4%A');
  assert.equal(broken.byId['project-info'].textContent, "This project isn't available for calls");
});

function notesShim() {
  const { doc, byId } = shim();
  byId['notes-list'] = new Node('ul');
  byId['notes-status'] = new Node('p');
  byId.notes = new Node('section');
  byId.notes.hidden = true;
  return { doc, byId };
}

test('notes panel: hidden on 404, member sees notes and no buttons, approver sees edit/remove/propose/approve/discard/download, hostile text stays text, evidence in actions', async () => {
  const { doc, byId } = notesShim();
  const list = byId['notes-list'];
  const labels = () => list.all().filter((n) => n.tag === 'button').map((n) => n.textContent);
  const hostile = '<img src=x onerror=alert(1)>';
  const realFetch = global.fetch;

  try {
    // 404 leaves panel hidden
    global.fetch = async () => ({ ok: false, status: 404, json: async () => ({ error: 'not-found' }) });
    await loadNotes(doc);
    assert.equal(byId.notes.hidden, true);

    const runningSet = {
      id: 'set-1',
      generation: 1,
      project: { id: 'p1', name: 'Alpha' },
      writable: true,
      intake: true,
      started_at: '2026-11-27T09:00:00Z',
      ended_at: null,
      state: 'open',
      notes: [
        { id: 'n1', kind: 'decision', text: `Ship Friday ${hostile}`, cards: ['FCT-1', 'FCT-2'], unknown_cards: ['FCT-99'], redacted: true },
        { id: 'n2', kind: 'action', text: 'Fix login test', owner: 'Ana', due: 'Tuesday', cards: [], unknown_cards: [], redacted: false },
        { id: 'n3', kind: 'blocker', text: 'Key expired', cards: ['FCT-3'], unknown_cards: [], redacted: false },
      ],
      proposals: [],
    };

    // Member sees notes and no buttons; unknown cards and redacted notes are marked; <img onerror> lands as text
    global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ sets: [runningSet], can_approve: false }) });
    await loadNotes(doc);
    assert.equal(byId.notes.hidden, false);
    assert.deepEqual(labels(), []);
    assert.ok(list.textContent.includes(hostile));
    assert.ok(!list.all().some((n) => ['img', 'script'].includes(n.tag)));
    assert.ok(list.textContent.includes('cards: FCT-1, FCT-2'));
    assert.ok(list.textContent.includes('not on the board: FCT-99'));
    assert.ok(list.textContent.includes('redacted'));
    assert.ok(list.textContent.includes('owner: Ana'));
    assert.ok(list.textContent.includes('due: Tuesday'));

    // Approver during writable call sees Edit, Remove, Save (in inline form) and propose buttons only where Decisions allow
    global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ sets: [runningSet], can_approve: true }) });
    await loadNotes(doc);
    // n1 (decision, 2 cards): Edit, Remove, Save
    // n2 (action, 0 cards, no card created yet): Edit, Remove, Propose card, Save
    // n3 (blocker, 1 known card): Edit, Remove, Propose close, Save
    assert.deepEqual(labels(), ['Edit', 'Remove', 'Save', 'Edit', 'Remove', 'Propose card', 'Save', 'Edit', 'Remove', 'Propose close', 'Save']);
    assert.ok(!list.textContent.includes('Destination: this RFactory page.'));

    // Non-writable call: no propose buttons
    handleCall(doc, { type: 'notes', set: { ...runningSet, writable: false } });
    assert.deepEqual(labels(), ['Edit', 'Remove', 'Save', 'Edit', 'Remove', 'Save', 'Edit', 'Remove', 'Save']);

    // Once card proposal finishes with card_key on n2, Propose owner appears; contradicted close on n3 shows line and Propose close anyway
    const withProposalsAndContradiction = {
      ...runningSet,
      notes: [
        runningSet.notes[0],
        runningSet.notes[1],
        {
          ...runningSet.notes[2],
          close_evidence: {
            card_key: 'FCT-3',
            status: 'in_progress',
            stages: [{ stage: 'code', status: 'failed' }],
            verdict: 'contradicted',
            evidence_hash: 'ehash-1',
          },
        },
      ],
      proposals: [
        { id: 'p1', note_id: 'n2', what: 'card', action: 'create_card', card_key: 'FCT-10', title: 'Fix login test', state: 'done' },
      ],
    };
    handleCall(doc, { type: 'notes', set: withProposalsAndContradiction });
    assert.ok(list.textContent.includes('create_card FCT-10: done'));
    assert.ok(list.textContent.includes('code: failed'));
    assert.ok(list.textContent.includes('the stage results contradict this'));
    assert.deepEqual(labels(), [
      'Edit', 'Remove', 'Save',
      'Edit', 'Remove', 'Propose card', 'Propose owner', 'Save',
      'Edit', 'Remove', 'Propose close anyway', 'Save',
    ]);

    // Clicking "Propose close anyway" sends confirm: evidence_hash
    const posted = [];
    global.fetch = async (url, options) => {
      if (options?.method === 'POST') {
        posted.push([url, options.headers, JSON.parse(options.body)]);
        return { ok: false, status: 409, json: async () => ({ text: 'The stage results contradict this.' }) };
      }
      return { ok: true, status: 200, json: async () => ({ sets: [withProposalsAndContradiction], can_approve: true }) };
    };
    const anywayBtn = list.all().find((n) => n.tag === 'button' && n.textContent === 'Propose close anyway');
    await anywayBtn.listeners.click();
    assert.deepEqual(posted[0], [
      '/api/notes/set-1/n3/propose',
      { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' },
      { what: 'close', confirm: 'ehash-1' },
    ]);
    assert.equal(byId['notes-status'].textContent, 'The stage results contradict this.');

    // #58: the pull request line shows; "anyway" only after a contradiction (which carries a hash)
    const withPulls = (verdict, extra) => ({ ...withProposalsAndContradiction, notes: [runningSet.notes[0], runningSet.notes[1],
      { ...runningSet.notes[2], close_evidence: { stages: [], verdict, pull_request: 'owner/repo#4: #12 open', ...extra } }] });
    handleCall(doc, { type: 'notes', set: withPulls('no contradiction found') });
    assert.ok(list.textContent.includes('Pull request: owner/repo#4: #12 open.'));
    assert.ok(!list.textContent.includes('contradict'));
    assert.ok(labels().includes('Propose close') && !labels().includes('Propose close anyway'));
    handleCall(doc, { type: 'notes', set: withPulls('contradicted', { evidence_hash: 'ehash-2' }) });
    assert.ok(list.textContent.includes('the stage or pull request results contradict this'));
    assert.ok(labels().includes('Propose close anyway'));
    handleCall(doc, { type: 'notes', set: withProposalsAndContradiction });

    // Edit form sends no owner or due when kind is not an action item
    const forms = list.all().filter((n) => n.attrs.class === 'call-form' || n.className === 'call-form');
    const decisionSave = forms[0].all().find((n) => n.tag === 'button' && n.textContent === 'Save');
    await decisionSave.listeners.click();
    assert.deepEqual(posted[1][0], '/api/notes/set-1/n1/edit');
    assert.deepEqual(Object.keys(posted[1][2]), ['kind', 'text']);

    // Ended open set without markdown says "Waiting for a card action to finish." and offers Discard
    const endedWaiting = { ...runningSet, ended_at: '2026-11-27T09:30:00Z' };
    global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ sets: [endedWaiting], can_approve: true }) });
    await loadNotes(doc);
    assert.ok(list.textContent.includes('Waiting for a card action to finish.'));
    assert.ok(labels().includes('Discard'));
    assert.ok(!labels().includes('Approve'));
    assert.ok(!labels().some((l) => l.startsWith('Propose')));

    // Ended open set with markdown shows <pre>, destination lines, Approve and Discard
    const endedReady = {
      ...endedWaiting,
      markdown: '# Standup notes: 2026-11-27\n\nApproved by: approver@example.test',
      hash: 'mhash-1',
    };
    global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ sets: [endedReady], can_approve: true }) });
    await loadNotes(doc);
    assert.ok(list.all().some((n) => n.tag === 'pre' && n.textContent.includes('# Standup notes: 2026-11-27')));
    assert.ok(list.textContent.includes('Destination: this RFactory page. Every signed-in member of this deployment can read and download these notes until 24 hours after the call.'));
    assert.ok(list.textContent.includes('A downloaded file leaves RFactory.'));
    assert.ok(labels().includes('Approve') && labels().includes('Discard'));

    // Approve sends hash
    global.fetch = async (url, options) => {
      if (options?.method === 'POST') {
        posted.push([url, JSON.parse(options.body)]);
        return { ok: true, status: 200, json: async () => ({ text: 'Notes approved.' }) };
      }
      return { ok: true, status: 200, json: async () => ({
        sets: [{ ...endedWaiting, state: 'approved', approved_by: 'approver@example.test' }],
        can_approve: true,
      }) };
    };
    await list.all().find((n) => n.tag === 'button' && n.textContent === 'Approve').listeners.click();
    assert.deepEqual(posted.at(-1), ['/api/notes/set-1/approve', { hash: 'mhash-1' }]);
    assert.equal(byId['notes-status'].textContent, 'Notes approved.');

    // Approved set shows "Approved by …", Download link and Discard (no Edit/Remove/Approve)
    assert.ok(list.textContent.includes('Approved by approver@example.test'));
    const download = list.all().find((n) => n.tag === 'a' && n.textContent === 'Download');
    assert.equal(download.attrs.href, '/api/notes/set-1/download');
    assert.deepEqual(labels(), ['Discard']);

    // An older loadNotes response is dropped
    let releaseOld;
    global.fetch = async () => {
      if (!releaseOld) {
        await new Promise((r) => { releaseOld = r; });
        return { ok: true, status: 200, json: async () => ({ sets: [], can_approve: false }) };
      }
      return { ok: true, status: 200, json: async () => ({ sets: [{ ...endedWaiting, state: 'approved', approved_by: 'approver@example.test' }], can_approve: true }) };
    };
    const oldLoad = loadNotes(doc);
    await loadNotes(doc);
    releaseOld();
    await oldLoad;
    assert.equal(byId.notes.hidden, false);
    assert.ok(list.textContent.includes('Approved by approver@example.test')); // the newer answer's set survives

    // renderAction shows close evidence above description when a.evidence is set
    for (const id of ['actions-pending', 'actions-history']) byId[id] = new Node('ul');
    byId['actions-count'] = new Node('span');
    byId.actions = new Node('section');
    byId.history = new Node('section');
    handleCall(doc, {
      type: 'action-pending',
      action: {
        id: 'a-close',
        action: 'move_card',
        args: { card_key: 'FCT-3', status: 'done' },
        card_key: 'FCT-3',
        effects: { text: 'moves card to done' },
        proposed_by: 'approver@example.test',
        proposed_at: '2026-11-27T09:10:00Z',
        expires_at: new Date(Date.now() + 600000).toISOString(),
        state: 'pending',
        hash: 'ahash',
        description: 'Move FCT-3 to done',
        evidence: {
          verdict: 'contradicted',
          stages: [{ stage: 'code', status: 'failed' }],
          note: 'Stage results can come from another card with the same correlation key until CFactory#583 is fixed.',
          pull_request: 'not checked',
        },
      },
    });
    const actText = byId['actions-pending'].textContent;
    assert.ok(actText.indexOf('contradicted') < actText.indexOf('Move FCT-3 to done'));
    assert.ok(actText.includes('code: failed'));
    assert.ok(actText.includes('Source: CFactory card, read 2026-11-27T09:10:00Z'));
    assert.ok(actText.includes('CFactory#583'));
    assert.ok(actText.includes('Pull request: not checked.'));
    handleCall(doc, { type: 'action-pending', action: { id: 'a-pr', action: 'move_card', args: { card_key: 'FCT-4', status: 'done' },
      card_key: 'FCT-4', effects: { text: 'moves card to done' }, expires_at: new Date(Date.now() + 600000).toISOString(),
      state: 'pending', hash: 'bhash', evidence: { verdict: 'no contradiction found', stages: [], pull_request: 'owner/repo#4: #14 merged' } } });
    assert.ok(byId['actions-pending'].textContent.includes('Pull request: owner/repo#4: #14 merged.'));
  } finally {
    global.fetch = realFetch;
  }
});

// slice web-github (#2): the page in GitHub mode asks only for the standup
test('GitHub mode: no call panel, no streams, only /api/config-driven standup requests', async (t) => {
  const p = await projectPage(t, '/', { config: { source: 'github', projects: false },
    routes: { '/api/standup': [200, { ...base, items: [], unknown: [], summary: 'Repository: 0 done.' }] } });
  assert.equal(p.byId.call.hidden, true);
  assert.deepEqual(p.requests, [['POST', '/api/standup']]);
  await p.click('run');
  assert.deepEqual(p.requests, [['POST', '/api/standup'], ['POST', '/api/standup']]);
  assert.equal(p.streams.length, 0);
});

test('GitHub mode with calls on keeps the call panel: Join posts with the action header', async (t) => {
  const p = await projectPage(t, '/', { config: { source: 'github', projects: false, listen: 'auto' }, elevation: true,
    routes: { '/api/standup': [200, { ...base, items: [], unknown: [] }], '/api/call': [202, { ok: true }] } });
  assert.notEqual(p.byId.call.hidden, true);
  assert.equal(p.streams.length, 1);
  p.byId['call-link'].value = 'https://meet.google.com/abc-defg-hij';
  p.byId['call-listen'].value = 'auto';
  await p.click('call-join');
  const i = p.requests.findIndex(([method, url]) => method === 'POST' && url === '/api/call');
  assert.ok(i >= 0);
  assert.equal(p.headers[i]['X-RFactory-Action'], '1');
  assert.equal(p.byId['call-elevation'].hidden, true);
});

test('GitHub reply renders the five lists, hides the CFactory sections and shows the summary', () => {
  const { doc, byId } = shim();
  for (const id of ['stale', 'summary-card']) byId[id] = new Node('x');
  const items = [card({ id: 'o/r#1', title: 'one', state: 'done' }), card({ id: 'o/r#2', title: 'two', state: 'in_progress' }),
    card({ id: 'o/r#3', state: 'blocked' }), card({ id: 'o/r#4', state: 'left' }), card({ id: 'o/r#5', state: 'unknown' })];
  render(doc, { ...base, items, unknown: [items[4]], counts: {}, truncated: false, summary: 'Repository: 1 done, 1 in progress, 1 blocked, 1 left, 1 unknown.', summary_error: null, destination: 'the server' });
  for (const s of ['done', 'in_progress', 'blocked', 'left', 'unknown']) assert.ok(byId[s].all().some((n) => n.tag === 'li' && n.textContent !== 'None'), s);
  for (const s of ['now', 'missing', 'next', 'issues']) assert.equal(byId[s].hidden, true, s);
  assert.equal(byId.summary.textContent, 'Repository: 1 done, 1 in progress, 1 blocked, 1 left, 1 unknown.');
});

test('standalone page: highlights destination for all five sources', async (t) => {
  const boardDestination = 'Summary by the server; card keys, states and counts are checked against the board.';
  const serverDestinations = {
    github: boardDestination,
    gitlab: boardDestination,
    jira: 'Summary by the server; counts are taken from Jira.',
    linear: 'Summary by the server. Counts are taken from Linear issue workflow states.',
    'local-git': 'Branch counts are inferred from the local clone.',
  };
  for (const [source, serverDestination] of Object.entries(serverDestinations)) {
    await t.test(source, async (t) => {
      const reply = { ...base, items: [], unknown: [], destination: 'the server' };
      const { doc, byId } = await projectPage(t, '/', {
        config: { source, projects: false },
        routes: { '/api/standup': [200, reply] },
      });
      assert.equal(byId.destination.textContent, serverDestination);
      render(doc, { ...reply, destination: 'ollama qwen2.5 (rfactory-host)' });
      assert.equal(byId.destination.textContent, 'Summary counts by the server; highlights chosen by ollama qwen2.5 (rfactory-host) and checked against the list.');
      render(doc, { ...reply, destination: 'the call' });
      assert.equal(byId.destination.textContent, 'Answer given in the call.');
    });
  }
});

test('standalone page: summary and error together', async (t) => {
  const reply = { ...base, items: [], unknown: [], summary: 'Repository: 0 done.',
    summary_error: 'summary-timeout', destination: 'the server' };
  const { byId } = await projectPage(t, '/', {
    config: { source: 'github', projects: false },
    routes: { '/api/standup': [200, reply] },
  });
  assert.equal(byId.summary.textContent, 'Repository: 0 done. No highlights (summary-timeout).');
});

// slice #59: the page in Jira mode
test('Jira mode: no call panel, no streams, only /api/config-driven standup requests', async (t) => {
  const p = await projectPage(t, '/', {
    config: { source: 'jira', projects: false },
    routes: { '/api/standup': [200, { ...base, items: [], unknown: [], summary: 'Jira project ABC: 0 done, 0 in progress, 0 blocked, 0 left, 0 unknown.', destination: 'the server' }] },
  });
  assert.equal(p.byId.call.hidden, true);
  assert.deepEqual(p.requests, [['POST', '/api/standup']]);
  await p.click('run');
  assert.deepEqual(p.requests, [['POST', '/api/standup'], ['POST', '/api/standup']]);
  assert.equal(p.streams.length, 0);
});

test('Jira reply in Jira mode renders the five lists, Jira texts, no links, and hostile text as textContent', async (t) => {
  const now = Date.parse('2026-11-28T12:00:00Z');
  const reply = (over) => ({
    fetched_at: '2026-11-28T11:59:30Z',
    newest_update: '2026-11-27T12:00:00Z',
    items: [
      { id: 'ABC-1', title: '<img src=x onerror=1>', url: 'https://github.com/o/r/issues/1', state: 'done', source_state: 'Done', evidence: [] },
      { id: 'ABC-2', title: 'two', url: '', state: 'in_progress', source_state: 'In Progress', evidence: [] },
      { id: 'ABC-3', title: 'three', url: '', state: 'blocked', source_state: 'Waiting', evidence: [] },
      { id: 'ABC-4', title: 'four', url: '', state: 'left', source_state: 'To Do', evidence: [] },
      { id: 'ABC-5', title: 'five', url: '', state: 'unknown', source_state: '<b>x</b>', evidence: [] },
    ],
    unknown: [{ id: 'ABC-5', title: 'five', url: '', state: 'unknown', source_state: '<b>x</b>', evidence: [] }],
    counts: {},
    truncated: false,
    summary: 'Jira project ABC: 1 done, 1 in progress, 1 blocked, 1 left, 1 unknown.',
    summary_error: null,
    destination: 'the server',
    ...over,
  });

  const jiraPage = await projectPage(t, '/', {
    config: { source: 'jira', projects: false },
    routes: { '/api/standup': [200, reply()] },
  });
  render(jiraPage.doc, reply(), now);
  for (const s of ['done', 'in_progress', 'blocked', 'left', 'unknown']) {
    assert.ok(jiraPage.byId[s].all().some((n) => n.tag === 'li' && n.textContent !== 'None'), s);
  }
  for (const s of ['now', 'missing', 'next', 'issues']) assert.equal(jiraPage.byId[s].hidden, true, s);
  assert.match(jiraPage.byId.age.textContent, /^As of .+ \(just now\) · newest issue update .+, 1 day ago$/);
  assert.equal(jiraPage.byId.summary.textContent, 'Jira project ABC: 1 done, 1 in progress, 1 blocked, 1 left, 1 unknown.');
  assert.equal(jiraPage.byId.destination.textContent, 'Summary by the server; counts are taken from Jira.');

  // No <a> even when the URL matches ISSUE_URL. The browser test checks HTML parsing.
  assert.equal(jiraPage.byId.done.all().filter((n) => n.tag === 'a').length, 0);
  assert.ok(jiraPage.byId.done.textContent.includes('<img src=x onerror=1>'));
  assert.ok(jiraPage.byId.unknown.textContent.includes('<b>x</b>'));

  // Without newest_update and with summary_error
  render(jiraPage.doc, reply({ newest_update: null, summary: null, summary_error: 'bad' }), now);
  assert.match(jiraPage.byId.age.textContent, /^As of .+ \(just now\) · no issue updates$/);
  assert.equal(jiraPage.byId.summary.textContent, 'No summary (bad). The list above is still current.');

  // Same reply in GitHub mode and with no mode keeps today's texts
  const ghPage = await projectPage(t, '/', {
    config: { source: 'github', projects: false },
    routes: { '/api/standup': [200, reply()] },
  });
  const noMode = shim();
  for (const id of ['stale', 'summary-card']) noMode.byId[id] = new Node('x');
  for (const [doc, byId] of [[ghPage.doc, ghPage.byId], [noMode.doc, noMode.byId]]) {
    render(doc, reply(), now);
    assert.match(byId.age.textContent, /^As of .+ \(just now\) · newest card update .+, 1 day ago$/);
    assert.equal(byId.destination.textContent, 'Summary by the server; card keys, states and counts are checked against the board.');
    render(doc, reply({ newest_update: null, summary: null, summary_error: 'bad' }), now);
    assert.match(byId.age.textContent, /^As of .+ \(just now\) · no card updates$/);
    assert.equal(byId.summary.textContent, 'No summary (bad). The board above is still current.');
  }
});

// slice S3 (#2): the page in GitLab mode
test('GitLab mode: no call panel, no streams, only /api/config-driven standup requests', async (t) => {
  const p = await projectPage(t, '/', {
    config: { source: 'gitlab', projects: false },
    routes: { '/api/standup': [200, { ...base, items: [], unknown: [], summary: 'GitLab group/project: 0 done, 0 in progress, 0 blocked, 0 left, 0 unknown.', destination: 'the server' }] },
  });
  assert.equal(p.byId.call.hidden, true);
  assert.deepEqual(p.requests, [['POST', '/api/standup']]);
  await p.click('run');
  assert.deepEqual(p.requests, [['POST', '/api/standup'], ['POST', '/api/standup']]);
  assert.equal(p.streams.length, 0);
});

test('GitLab reply in GitLab mode renders the five lists, hostile titles as text, and links only strict gitlab.com URLs', async (t) => {
  const reply = {
    ...base,
    items: [
      { id: 'group/project#1', title: '<img src=x onerror=1>', url: 'https://gitlab.com/group/project/-/issues/1', state: 'done', source_state: 'closed', evidence: [] },
      { id: 'org/sub/team/project!42', title: 'nested MR', url: 'https://gitlab.com/org/sub/team/project/-/merge_requests/42', state: 'in_progress', source_state: 'opened', evidence: [] },
      { id: 'group/project#2', title: 'js url', url: 'javascript:alert(1)', state: 'blocked', source_state: 'blocked', evidence: [] },
      { id: 'group/project#3', title: 'http url', url: 'http://gitlab.com/group/project/-/issues/3', state: 'left', source_state: 'opened', evidence: [] },
      { id: 'group/project#4', title: 'query url', url: 'https://gitlab.com/group/project/-/issues/4?x=1', state: 'left', source_state: 'opened', evidence: [] },
      { id: 'group/project#5', title: 'foreign url', url: 'https://evil.example/group/project/-/issues/5', state: 'left', source_state: 'opened', evidence: [] },
      { id: 'group/project#6', title: 'github url', url: 'https://github.com/o/r/issues/6', state: 'unknown', source_state: 'status::weird', evidence: [] },
    ],
    unknown: [
      { id: 'group/project#6', title: 'github url', url: 'https://github.com/o/r/issues/6', state: 'unknown', source_state: 'status::weird', evidence: [] },
    ],
    counts: {},
    truncated: false,
    summary: 'GitLab group/project: 1 done, 1 in progress, 1 blocked, 3 left, 1 unknown.',
    summary_error: null,
    destination: 'the server',
  };

  const glPage = await projectPage(t, '/', {
    config: { source: 'gitlab', projects: false },
    routes: { '/api/standup': [200, reply] },
  });
  for (const s of ['done', 'in_progress', 'blocked', 'left', 'unknown']) {
    assert.ok(glPage.byId[s].all().some((n) => n.tag === 'li' && n.textContent !== 'None'), s);
  }
  for (const s of ['now', 'missing', 'next', 'issues']) assert.equal(glPage.byId[s].hidden, true, s);
  assert.equal(glPage.byId.summary.textContent, reply.summary);
  assert.ok(!glPage.byId.done.all().some((n) => n.tag === 'img'));
  assert.ok(glPage.byId.done.textContent.includes('<img src=x onerror=1>'));

  const hrefs = ['done', 'in_progress', 'blocked', 'left', 'unknown']
    .flatMap((s) => glPage.byId[s].querySelector('ul').all().filter((n) => n.tag === 'a').map((n) => n.attrs.href));
  assert.deepEqual(hrefs, [
    'https://gitlab.com/group/project/-/issues/1',
    'https://gitlab.com/org/sub/team/project/-/merge_requests/42',
  ]);

  // Outside GitLab mode, GitLab URLs stay inert and only GitHub issue URLs link.
  const ghPage = await projectPage(t, '/', {
    config: { source: 'github', projects: false },
    routes: { '/api/standup': [200, reply] },
  });
  const ghHrefs = ['done', 'in_progress', 'blocked', 'left', 'unknown']
    .flatMap((s) => ghPage.byId[s].querySelector('ul').all().filter((n) => n.tag === 'a').map((n) => n.attrs.href));
  assert.deepEqual(ghHrefs, ['https://github.com/o/r/issues/6']);
});

test('notes repository publication: capability gate, explicit selection, preview, duplicate-click guard, outcomes, HTTPS link validation, and stale project guard', async (t) => {
  const { doc, byId } = notesShim();
  for (const id of [
    'status', 'call-project', 'call-projects', 'call-join', 'call-leave', 'call-state-text', 'call-mic',
    'call-voice', 'call-error', 'call-log', 'call-link', 'call-listen', 'project-info', 'run',
    'actions', 'actions-pending', 'actions-history', 'actions-count', 'history',
    'call-readiness', 'call-hearing', 'call-state', 'share-progress', 'project-board-link', 'share', 'share-list', 'investigation', 'investigation-list', 'stale', 'summary-card',
  ]) byId[id] = new Node('x');
  const list = byId['notes-list'];
  const hostile = '<img src=x onerror=alert(1)>';
  const approvedBase = {
    id: 'set-pub',
    project: { id: 'proj-a', name: 'Alpha' },
    started_at: '2026-11-29T09:00:00Z',
    ended_at: '2026-11-29T09:30:00Z',
    state: 'approved',
    approved_by: 'approver@example.test',
    notes: [],
  };

  const calls = [];
  let notesResponse = { sets: [approvedBase], can_approve: true };
  let confirmGate = null;
  let confirmResult = { ok: true, status: 200, body: { outcome: 'unconfirmed', text: `Pending check ${hostile}` } };
  let statusResult = { ok: true, status: 200, body: { outcome: 'succeeded', pull_request_url: 'https://github.com/org/repo/pull/42', text: 'PR #42 opened.' } };
  let activeSlug = 'alpha';
  let existingPublication, cfConfirm, cfStatus;

  const realFetch = global.fetch;
  const realInterval = global.setInterval;
  t.after(() => { global.fetch = realFetch; global.setInterval = realInterval; });
  global.setInterval = () => 0;
  global.fetch = async (url, options = {}) => {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : null;
    calls.push({ url, method, headers: options.headers || null, body });
    if (url === '/api/projects') return { ok: true, status: 200, json: async () => [{ id: 'proj-a', slug: 'alpha', name: 'Alpha', repositories: [{ path: 'org/repo' }] }, { id: 'proj-b', slug: 'beta', name: 'Beta', repositories: [{ path: 'org/other' }] }] };
    if (url.startsWith('/api/projects/resolve')) {
      return activeSlug === 'alpha'
        ? { ok: true, status: 200, json: async () => ({ id: 'proj-a', slug: 'alpha', name: 'Alpha', repositories: [{ path: 'org/repo' }] }) }
        : { ok: true, status: 200, json: async () => ({ id: 'proj-b', slug: 'beta', name: 'Beta', repositories: [{ path: 'org/other' }] }) };
    }
    if (url.startsWith('/api/standup')) return { ok: true, status: 200, json: async () => ({ ...base, items: [], unknown: [] }) };
    if (url.startsWith('/api/review') || url.startsWith('/api/actions') || url.startsWith('/api/shares') || url.startsWith('/api/investigations')) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    if (url.startsWith('/api/notes?')) return { ok: true, status: 200, json: async () => notesResponse };
    if (url.includes('/set-pub/confluence/preview')) return Response.json({operation_id:'op',hash:'hash',
      title:'Standup 2026-11-29 set-pub',site:'https://example.atlassian.net',space_id:'20',parent_page_id:'10',
      markdown:hostile,audience:'Readers follow Confluence permissions. RFactory has not verified the audience.'});
    if (url.includes('/set-pub/confluence/confirm')) return cfConfirm || Response.json({outcome:'uncertain'});
    if (url.includes('/set-pub/confluence/status')) return cfStatus || Response.json({outcome:'succeeded',page_id:'30',
      link:'https://example.atlassian.net/wiki/pages/viewpage.action?pageId=30'});
    if (url.startsWith('/api/notes/set-pub/publication?')) {
      return { ok: true, status: 200, json: async () => ({ repositories: [{ id: 'r1', name: 'org/repo' }, { id: 'r2', name: `org/second ${hostile}` }] }) };
    }
    if (url.startsWith('/api/notes/set-pub/publication/preview?')) {
      if (existingPublication) return { ok: false, status: 409, json: async () => existingPublication };
      return {
        ok: true,
        status: 200,
        json: async () => ({
          operation_id: `op-${body.repository_id}`,
          repository_id: body.repository_id,
          repository: body.repository_id === 'r1' ? 'org/repo' : `org/second ${hostile}`,
          visibility: 'private',
          path: 'standups/2026-11-29.md',
          markdown: `# Standup ${hostile}`,
          hash: `hash-${body.repository_id}`,
        }),
      };
    }
    if (url.startsWith('/api/notes/set-pub/publication/confirm?')) {
      if (confirmGate) await confirmGate;
      return { ok: confirmResult.ok, status: confirmResult.status, json: async () => confirmResult.body };
    }
    if (url.startsWith('/api/notes/set-pub/publication/status?')) {
      return { ok: statusResult.ok, status: statusResult.status, json: async () => statusResult.body };
    }
    return { ok: false, status: 404, json: async () => ({ error: 'not-found' }) };
  };

  await openPage(doc, { pathname: '/p/alpha' }, Promise.resolve({ projects: true }));

  // Without can_publish:true, Repository publication is absent while Download and Discard remain
  const btnTexts = () => list.all().filter((n) => n.tag === 'button').map((n) => n.textContent);
  assert.ok(!btnTexts().includes('Repository publication'));
  assert.ok(list.all().some((n) => n.tag === 'a' && n.textContent === 'Download' && n.attrs.href === '/api/notes/set-pub/download?project=proj-a'));
  assert.ok(btnTexts().includes('Discard'));

  const cfButton = label => list.all().find(n => n.tag === 'button' && n.textContent === label);
  assert.ok(!cfButton('Publish to Confluence'));
  notesResponse.sets = [{...approvedBase,can_confluence:true,project:{id:'proj-b'}}];
  await loadNotes(doc);
  assert.ok(!cfButton('Publish to Confluence'));
  notesResponse.sets = [{...approvedBase,can_confluence:true}];
  await loadNotes(doc);
  notesResponse.can_approve = false;
  await loadNotes(doc);
  assert.ok(!cfButton('Publish to Confluence'));
  notesResponse.can_approve = true;
  await loadNotes(doc);
  for (const [status,body] of [[403,{error:'forbidden'}],[409,{outcome:'refused'}]]) {
    await cfButton('Publish to Confluence').listeners.click();
    cfConfirm = Response.json(body,{status});
    await cfButton('Confirm Confluence publication').listeners.click();
    assert.ok(cfButton('Publish to Confluence'));
    assert.ok(!cfButton('Check Confluence status'));
  }
  cfConfirm = null;
  await cfButton('Publish to Confluence').listeners.click();
  await cfButton('Confirm Confluence publication').listeners.click();
  cfStatus = Response.json({error:'not-found'},{status:404});
  await cfButton('Check Confluence status').listeners.click();
  assert.ok(cfButton('Publish to Confluence'));
  cfStatus = null;
  await cfButton('Publish to Confluence').listeners.click();
  assert.ok(list.all().some(n => n.tag === 'pre' && n.textContent === hostile));
  for (const text of ['Standup 2026-11-29 set-pub','https://example.atlassian.net','Space ID 20','Parent page ID 10',
    'Readers follow Confluence permissions. RFactory has not verified the audience.']) assert.ok(list.textContent.includes(text));
  assert.deepEqual(calls.at(-1).body,{});
  await cfButton('Confirm Confluence publication').listeners.click();
  assert.ok(list.textContent.includes('Confluence publication could not be confirmed.'));
  assert.deepEqual(calls.at(-1).body,{operation_id:'op',hash:'hash'});
  await cfButton('Check Confluence status').listeners.click();
  assert.equal(calls.at(-1).url,'/api/notes/set-pub/confluence/status?operation_id=op&project=proj-a');
  assert.ok(list.all().some(n => n.tag === 'a' && n.attrs.href === 'https://example.atlassian.net/wiki/pages/viewpage.action?pageId=30'));

  notesResponse = {sets:[],can_approve:true,confluence_recovery:[{set_id:'set-pub',project_id:'proj-a',operation_id:'restored',
    title:'Standup 2026-11-29 set-pub',site:'https://example.atlassian.net'}]};
  await loadNotes(doc);
  assert.ok(!cfButton('Publish to Confluence') && !cfButton('Confirm Confluence publication'));
  cfStatus = Response.json({outcome:'refused'},{status:403});
  await cfButton('Check Confluence status').listeners.click();
  assert.ok(!cfButton('Check Confluence status'));
  await loadNotes(doc);
  assert.ok(cfButton('Check Confluence status'), 'a fresh owner listing restores status after 403');

  let finishStatus;
  cfStatus = new Promise(resolve => { finishStatus = resolve; });
  const checking = cfButton('Check Confluence status').listeners.click();
  assert.equal(calls.at(-1).method,'GET');
  assert.equal(calls.at(-1).url,'/api/notes/set-pub/confluence/status?operation_id=restored&project=proj-a');
  const verified = {page_id:'30',link:'https://example.atlassian.net/wiki/pages/viewpage.action?pageId=30'};
  Object.assign(notesResponse.confluence_recovery[0], verified);
  await loadNotes(doc);
  const hasVerifiedLink = () => list.all().some(n => n.tag === 'a' && n.attrs.href === verified.link);
  assert.ok(hasVerifiedLink(), 'poll after journal success shows the verified link while status is in flight');
  finishStatus(Response.json({outcome:'succeeded',...verified}));
  await checking;
  await loadNotes(doc);
  assert.ok(hasVerifiedLink());
  notesResponse.confluence_recovery = [];
  await loadNotes(doc);
  assert.ok(!hasVerifiedLink());
  // With can_publish:true, Repository publication appears and loads repositories on click
  notesResponse = { sets: [{ ...approvedBase, can_publish: true }], can_approve: true };
  await loadNotes(doc);
  assert.ok(btnTexts().includes('Repository publication'));
  await list.all().find((n) => n.tag === 'button' && n.textContent === 'Repository publication').listeners.click();
  assert.ok(calls.some((c) => c.method === 'GET' && c.url === '/api/notes/set-pub/publication?project=proj-a'));

  const select = () => list.all().find((n) => n.tag === 'select');
  const previewBtn = () => list.all().find((n) => n.tag === 'button' && n.textContent === 'Preview');
  assert.equal(select().value, '');
  assert.equal(previewBtn().disabled, true);

  // Selecting r1 enables Preview; Preview posts with same-origin headers and renders destination fields + markdown as textContent
  select().value = 'r1';
  select().listeners.change();
  assert.equal(previewBtn().disabled, false);
  await previewBtn().listeners.click();
  const previewCall = calls.findLast((c) => c.method === 'POST' && c.url.includes('/publication/preview'));
  assert.deepEqual(previewCall, {
    url: '/api/notes/set-pub/publication/preview?project=proj-a',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' },
    body: { repository_id: 'r1' },
  });
  assert.ok(list.textContent.includes('Repository: org/repo'));
  assert.ok(list.textContent.includes('Visibility: private'));
  assert.ok(list.textContent.includes('Path: standups/2026-11-29.md'));
  assert.ok(list.all().some((n) => n.tag === 'pre' && n.textContent === `# Standup ${hostile}`));
  assert.ok(!list.all().some((n) => n.tag === 'img'));

  // Changing destination clears the previous preview
  select().value = 'r2';
  select().listeners.change();
  assert.ok(!list.all().some((n) => n.tag === 'button' && n.textContent === 'Confirm publication'));
  await previewBtn().listeners.click();

  // Duplicate clicks on Confirm publication while in-flight send only once
  let releaseConfirm;
  confirmGate = new Promise((r) => { releaseConfirm = r; });
  const confirmBtn = list.all().find((n) => n.tag === 'button' && n.textContent === 'Confirm publication');
  const p1 = confirmBtn.listeners.click();
  const p2 = confirmBtn.listeners.click();
  await loadNotes(doc); // The regular refresh must preserve the in-flight confirmation result.
  releaseConfirm();
  await Promise.all([p1, p2]);
  confirmGate = null;
  const confirmCalls = calls.filter((c) => c.url.includes('/publication/confirm'));
  assert.equal(confirmCalls.length, 1);
  assert.deepEqual(confirmCalls[0].body, { operation_id: 'op-r2', repository_id: 'r2', hash: 'hash-r2' });

  // Unconfirmed shows Check status (no blind retry of confirm) and hostile text stays text; Check status uses ?operation_id=...&project=...
  assert.ok(list.textContent.includes(`Pending check ${hostile}`));
  assert.ok(!list.all().some((n) => n.tag === 'img'));
  assert.ok(!list.all().some((n) => n.tag === 'button' && n.textContent === 'Confirm publication'));
  const statusBtn = list.all().find((n) => n.tag === 'button' && n.textContent === 'Check status');
  await statusBtn.listeners.click();
  assert.ok(calls.some((c) => c.method === 'GET' && c.url === '/api/notes/set-pub/publication/status?operation_id=op-r2&project=proj-a'));
  const prLink = list.all().find((n) => n.tag === 'a' && n.textContent === 'View pull request');
  assert.equal(prLink.attrs.href, 'https://github.com/org/repo/pull/42');

  // A fresh page rediscovers an earlier operation, then checks status without sending another confirmation.
  existingPublication = { operation_id: 'op-r2', outcome: 'unconfirmed' };
  const reopened = notesShim();
  for (const id of Object.keys(byId)) reopened.byId[id] ||= new Node('x');
  await openPage(reopened.doc, { pathname: '/p/alpha' }, Promise.resolve({ projects: true }));
  const onReopened = (text) => reopened.byId['notes-list'].all().find((n) => n.tag === 'button' && n.textContent === text);
  await onReopened('Repository publication').listeners.click();
  const reopenedSelect = reopened.byId['notes-list'].all().find((n) => n.tag === 'select');
  reopenedSelect.value = 'r2';
  reopenedSelect.listeners.change();
  await onReopened('Preview').listeners.click();
  await onReopened('Check status').listeners.click();
  assert.equal(calls.at(-1).url, '/api/notes/set-pub/publication/status?operation_id=op-r2&project=proj-a');
  assert.equal(calls.filter((c) => c.url.includes('/publication/confirm')).length, 1);
  existingPublication = null;

  // Non-HTTPS or unsafe pull_request_url is never turned into a link; conflict/refused/no-write render plain text without links
  for (const [outcome, url, expectedText] of [
    ['succeeded', 'javascript:alert(1)', 'Done'],
    ['succeeded', 'http://github.com/org/repo/pull/1', 'Done'],
    ['conflict', 'https://github.com/org/repo/pull/99', `Already exists ${hostile}`],
    ['refused', undefined, 'Not allowed'],
    ['no-write', undefined, 'No write'],
  ]) {
    select().value = 'r1';
    select().listeners.change();
    await previewBtn().listeners.click();
    confirmResult = { ok: outcome === 'succeeded', status: outcome === 'succeeded' ? 200 : 409, body: { outcome, pull_request_url: url, text: expectedText } };
    await list.all().find((n) => n.tag === 'button' && n.textContent === 'Confirm publication').listeners.click();
    assert.ok(list.textContent.includes(expectedText));
    assert.ok(!list.all().some((n) => n.tag === 'a' && n.textContent === 'View pull request'));
    assert.ok(!list.all().some((n) => n.tag === 'img'));
  }

  // Stale project click: capture button under proj-a, switch doc to proj-b, click stale button -> never sends under proj-b
  select().value = 'r1';
  select().listeners.change();
  await previewBtn().listeners.click();
  const staleConfirmBtn = list.all().find((n) => n.tag === 'button' && n.textContent === 'Confirm publication');
  activeSlug = 'beta';
  notesResponse = { sets: [], can_approve: true };
  await openPage(doc, { pathname: '/p/beta' }, Promise.resolve({ projects: true }));
  const beforeCount = calls.length;
  await staleConfirmBtn.listeners.click();
  assert.equal(calls.length, beforeCount);
});

test('project meeting links show only workspace URLs and hide when unavailable', async (t) => {
  const { doc, byId } = shim();
  byId['call-meetings'] = new Node('section');
  byId['active-meeting'] = new Node('a');
  byId['recent-meetings'] = new Node('ul');
  const href = '/meetings/21016611-348b-423b-b081-aac3a9fba397';
  const date = '2026-12-08T12:00:00Z';
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({
      active_href: href,
      meetings: [{ href, state: 'in-call', started_at: date }, { href: '//example.com' }],
    }),
  }));
  await loadMeetings(doc, 'repo:1');
  assert.equal(fetch.mock.calls[0].arguments[0], '/api/meetings?project=repo%3A1');
  assert.equal(byId['call-meetings'].hidden, false);
  assert.equal(byId['active-meeting'].attrs.href, href);
  assert.deepEqual(byId['recent-meetings'].all().filter((node) => node.tag === 'a').map((node) => node.attrs.href), [href]);
  fetch.mock.mockImplementation(async () => ({ ok: false }));
  await loadMeetings(doc, 'repo:1');
  assert.equal(byId['call-meetings'].hidden, true);
});

test('card share panel names the approved key, project and repository while running', () => {
  const { doc, byId } = shareShim();
  handleCall(doc, { type: 'share-updated', share: { id: 's', view: 'card', state: 'running',
    project: 'Alpha', repository_id: 2, card_key: 'FCT-12' } });
  assert.match(byId['share-list'].textContent, /CFactory card FCT-12 in Alpha \(repository #2\)/);
});

test('Jira follow-ups: note controls appear only for opted-in eligible notes, and action previews render exact targets, distinct approvers, member view, and safe results', async (t) => {
  const realFetch = global.fetch;
  t.after(() => { global.fetch = realFetch; });

  const hostile = '<img src=x onerror=alert(1)>';
  const baseSet = {
    id: 'set-jira',
    generation: 1,
    project: { id: 'p-jira', name: 'Alpha' },
    jira_project: 'RFT',
    writable: true,
    intake: true,
    started_at: '2026-12-12T09:00:00Z',
    ended_at: null,
    state: 'open',
    notes: [
      { id: 'n-act', kind: 'action', text: 'Write a guide.', cards: [], unknown_cards: [], redacted: false },
      { id: 'n-done', kind: 'decision', text: 'RFT-9 is done.', cards: [], unknown_cards: ['RFT-9'], redacted: false },
      { id: 'n-foreign', kind: 'decision', text: 'RFX-9 is done.', cards: [], unknown_cards: ['RFX-9'], redacted: false },
      { id: 'n-ambig', kind: 'decision', text: 'RFT-9 might be done.', cards: [], unknown_cards: ['RFT-9'], redacted: false },
      { id: 'n-multi', kind: 'decision', text: 'RFT-9 is done.', cards: [], unknown_cards: ['RFT-9', 'RFT-8'], redacted: false },
      { id: 'n-email', kind: 'action', text: 'Ask user@example.test', cards: [], unknown_cards: [], redacted: false },
      { id: 'n-long', kind: 'action', text: 'A'.repeat(201), cards: [], unknown_cards: [], redacted: false },
      { id: 'n-red', kind: 'action', text: 'Check [redacted]', cards: [], unknown_cards: [], redacted: true },
    ],
    proposals: [
      { id: 'pr-1', note_id: 'n-act', what: 'jira', action: 'jira_create', state: 'done', issue_key: 'RFT-12' },
      { id: 'pr-2', note_id: 'n-done', what: 'jira', action: 'jira_transition', state: 'failed', issue_key: 'https://evil.example/RFT-9' },
    ],
  };

  // Foreign / non-opted-in project has no Jira controls
  const foreign = notesShim();
  const foreignLabels = () => foreign.byId['notes-list'].all().filter((n) => n.tag === 'button').map((n) => n.textContent);
  global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ sets: [{ ...baseSet, jira_project: undefined }], can_approve: true }) });
  await loadNotes(foreign.doc);
  assert.ok(!foreignLabels().some((l) => l.includes('Jira')));

  // Member on opted-in project sees notes and zero buttons
  const member = notesShim();
  global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ sets: [baseSet], can_approve: false }) });
  await loadNotes(member.doc);
  assert.deepEqual(member.byId['notes-list'].all().filter((n) => n.tag === 'button'), []);

  // Approver on opted-in project sees Jira controls only on eligible notes, and clicking sends exact 2-key propose payload
  const approver = notesShim();
  const list = approver.byId['notes-list'];
  const posted = [];
  global.fetch = async (url, options = {}) => {
    if (options.method === 'POST') {
      posted.push([url, options.headers, JSON.parse(options.body)]);
      return { ok: true, status: 202, json: async () => ({ text: 'Proposed.' }) };
    }
    return { ok: true, status: 200, json: async () => ({ sets: [baseSet], can_approve: true }) };
  };
  await loadNotes(approver.doc);
  const jiraButtons = list.all().filter((n) => n.tag === 'button' && n.textContent.includes('Jira'));
  assert.deepEqual(jiraButtons.map((b) => b.textContent), ['Propose Jira transition', 'Propose Jira issue']);
  assert.ok(list.textContent.includes('jira_create RFT-12: done'));
  assert.ok(!list.textContent.includes('https://evil.example/RFT-9'));
  assert.equal(list.all().filter((n) => n.tag === 'a').length, 0);

  await jiraButtons.find((b) => b.textContent === 'Propose Jira issue').listeners.click();
  await jiraButtons.find((b) => b.textContent === 'Propose Jira transition').listeners.click();
  assert.deepEqual(posted, [
    ['/api/notes/set-jira/n-act/propose', { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' }, { what: 'jira', operation: 'create' }],
    ['/api/notes/set-jira/n-done/propose', { 'Content-Type': 'application/json', 'X-RFactory-Action': '1' }, { what: 'jira', operation: 'transition' }],
  ]);

  // Ended, non-writable, or closed-intake sets show zero Jira propose buttons
  for (const closed of [
    { ...baseSet, ended_at: '2026-12-12T09:30:00Z' },
    { ...baseSet, writable: false },
    { ...baseSet, intake: false },
  ]) {
    handleCall(approver.doc, { type: 'notes', set: closed });
    assert.ok(!list.all().some((n) => n.tag === 'button' && n.textContent.includes('Jira')));
  }

  // Action previews for create and transition, two distinct approvers, member vs approver, hostile text, and traps
  const createAction = {
    id: 'ja-create',
    action: 'jira_create',
    operation: 'create',
    args: {
      cloud_id: '11111111-2222-3333-4444-555555555555',
      project: 'RFT',
      issue_type_id: '10001',
      transition_id: '31',
      destination_status_id: '10002',
      summary: `Ship docs ${hostile}`,
      url: 'https://evil.example/create',
      token: 'jira-secret-token',
    },
    effects: { stages: [], startsWork: false, github: false, jira: true, text: 'Create a Jira issue in RFT.' },
    attribution_prefix: 'Approved in RFactory by ',
    attribution_placement: 'description',
    proposed_by: 'olivia@example.test',
    proposed_at: '2026-12-12T09:05:00Z',
    expires_at: new Date(Date.now() + 600000).toISOString(),
    state: 'pending',
    description: 'Create a Jira issue in RFT. Approve it on the RFactory page.',
  };
  const transitionAction = {
    id: 'ja-trans',
    action: 'jira_transition',
    operation: 'transition',
    args: {
      cloud_id: '11111111-2222-3333-4444-555555555555',
      project: 'RFT',
      issue_type_id: '10001',
      transition_id: '31',
      destination_status_id: '10002',
      key: 'RFT-9',
      issue_id: '100',
      updated: '2026-12-12T01:00:00Z',
      status_id: '7',
      status: `Ready ${hostile}`,
      transition: `Complete ${hostile}`,
      destination_status: `Done ${hostile}`,
      url: 'https://evil.example/trans',
    },
    effects: { stages: [], startsWork: false, github: false, jira: true, text: 'Transition RFT-9 to Done.' },
    attribution_prefix: 'Approved in RFactory by ',
    attribution_placement: 'comment',
    proposed_by: 'olivia@example.test',
    proposed_at: '2026-12-12T09:06:00Z',
    expires_at: new Date(Date.now() + 600000).toISOString(),
    state: 'pending',
    description: 'Transition RFT-9 to Done. Approve it on the RFactory page.',
  };

  function actionShim() {
    const s = shim();
    for (const id of ['actions-pending', 'actions-history']) s.byId[id] = new Node('ul');
    s.byId['actions-count'] = new Node('span');
    s.byId.actions = new Node('section');
    s.byId.history = new Node('section');
    s.byId['actions-status'] = new Node('p');
    return s;
  }

  // Two distinct approvers see their own attribution line and post only their own decision hash
  const olivia = actionShim();
  const sam = actionShim();
  const decisions = [];
  for (const [view, name, hash] of [
    [olivia, `Olivia ${hostile}`, 'hash-olivia'],
    [sam, 'Sam', 'hash-sam'],
  ]) {
    const pending = [
      { ...createAction, attribution: `Approved in RFactory by ${name}`, hash: `${hash}-c` },
      { ...transitionAction, attribution: `Approved in RFactory by ${name}`, hash: `${hash}-t` },
    ];
    global.fetch = async () => ({ ok: true, json: async () => ({ pending, history: [], can_approve: true }) });
    await loadActions(view.doc);
    const box = view.byId['actions-pending'];
    const text = box.textContent;
    assert.ok(!text.includes('new card'));
    assert.ok(!text.includes('jira-secret-token'));
    assert.ok(!text.includes('https://evil.example'));
    assert.ok(!box.all().some((n) => ['img', 'script', 'a', 'pre'].includes(n.tag)));
    assert.ok(text.includes('11111111-2222-3333-4444-555555555555'));
    assert.ok(text.includes('RFT'));
    assert.ok(text.includes('10001'));
    assert.ok(text.includes(`Ship docs ${hostile}`));
    assert.ok(text.includes('RFT-9'));
    assert.ok(text.includes(`Ready ${hostile}`));
    assert.ok(text.includes(`Complete ${hostile} (31)`));
    assert.ok(text.includes(`Done ${hostile} (10002)`));
    assert.ok(text.includes(`Attribution (description): Approved in RFactory by ${name}`));
    assert.ok(text.includes(`Attribution (comment): Approved in RFactory by ${name}`));

    global.fetch = async (url, options) => {
      decisions.push([url, JSON.parse(options.body)]);
      return { ok: true, status: 200, json: async () => ({ text: 'Updated Jira issue RFT-12.' }) };
    };
    const approveBtns = box.all().filter((n) => n.tag === 'button' && n.textContent === 'Approve');
    const rejectBtns = box.all().filter((n) => n.tag === 'button' && n.textContent === 'Reject');
    assert.equal(approveBtns.length, 2);
    assert.equal(rejectBtns.length, 2);
    await approveBtns[0].listeners.click();
    await rejectBtns[1].listeners.click();
  }
  assert.deepEqual(decisions, [
    ['/api/actions/ja-create/approve', { hash: 'hash-olivia-c' }],
    ['/api/actions/ja-trans/reject', { hash: 'hash-olivia-t' }],
    ['/api/actions/ja-create/approve', { hash: 'hash-sam-c' }],
    ['/api/actions/ja-trans/reject', { hash: 'hash-sam-t' }],
  ]);

  // Member sees exact target/operation as text, no attribution line, and no buttons
  const memberView = actionShim();
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      pending: [{ ...createAction, hash: null }],
      history: [
        { ...createAction, id: 'ja-done', state: 'done', issue_key: 'RFT-12', detail: 'raw-body-leak', url: 'https://evil.example/done' },
        { ...transitionAction, id: 'ja-fail', state: 'failed', detail: 'HTTP 500 raw upstream jira-secret-token', url: 'https://evil.example/fail' },
        { ...transitionAction, id: 'ja-unc', state: 'uncertain', detail: 'raw-timeout-body' },
      ],
      can_approve: false,
    }),
  });
  await loadActions(memberView.doc);
  assert.deepEqual(memberView.byId['actions-pending'].all().filter((n) => n.tag === 'button'), []);
  assert.ok(!memberView.byId['actions-pending'].textContent.includes('Approved in RFactory by'));
  assert.ok(memberView.byId['actions-pending'].textContent.includes('10001'));
  const histText = memberView.byId['actions-history'].textContent;
  assert.ok(histText.includes('RFT-12'));
  assert.ok(histText.includes('failed'));
  assert.ok(histText.includes('uncertain'));
  assert.ok(!histText.includes('raw-body-leak'));
  assert.ok(!histText.includes('HTTP 500 raw upstream'));
  assert.ok(!histText.includes('jira-secret-token'));
  assert.ok(!histText.includes('raw-timeout-body'));
  assert.ok(!histText.includes('https://evil.example'));
  assert.equal(memberView.byId['actions-history'].all().filter((n) => n.tag === 'a').length, 0);

  // Approver without a configured display name (hash: null) gets no Approve/Reject buttons
  const noName = actionShim();
  global.fetch = async () => ({ ok: true, json: async () => ({ pending: [{ ...createAction, hash: null }], history: [], can_approve: true }) });
  await loadActions(noName.doc);
  assert.deepEqual(noName.byId['actions-pending'].all().filter((n) => n.tag === 'button'), []);
  assert.ok(noName.byId['actions-pending'].textContent.includes('display name'));
});

test('unavailable or unauthorized config leaves all panels unwired and shows an error', async (t) => {
  for (const config of [null, { error: 'unauthorized' }]) {
    const p = await projectPage(t, '/', { config });
    assert.deepEqual(p.urls(), []);
    assert.equal(p.streams.length, 0);
    assert.equal(p.byId.call.hidden, true);
    assert.equal(p.byId.run.disabled, true);
    assert.match(p.byId.age.textContent, /configuration/i);
  }
});

test('elevated actions: refused code_card/run_card proposals and approvals show "Needs elevation" with no Approve button', async (t) => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history']) byId[id] = new Node('ul');
  for (const id of ['actions-count']) byId[id] = new Node('span');
  for (const id of ['actions-status']) byId[id] = new Node('p');
  for (const id of ['actions', 'history']) byId[id] = new Node('section');
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ pending: [], history: [], can_approve: true }),
  }));
  await loadActions(doc);
  const detail = 'Needs elevation: active branch-write grant required.';
  handleCall(doc, {
    type: 'action-updated',
    action: { id: 'e1', action: 'code_card', card_key: 'C-1', state: 'refused', detail, proposed_by: 'user' },
  });
  assert.equal(byId['actions-pending'].textContent, 'None');
  assert.ok(byId['actions-history'].textContent.includes('Needs elevation'));
  assert.equal(byId['actions-history'].all().filter((n) => n.tag === 'button').length, 0);

  handleCall(doc, {
    type: 'action-pending',
    action: {
      id: 'e2', action: 'run_card', card_key: 'C-2', state: 'pending', hash: 'h2',
      expires_at: new Date(Date.now() + 600000).toISOString(), proposed_by: 'user',
    },
  });
  const approveBtn = byId['actions-pending'].all().find((n) => n.tag === 'button' && n.textContent === 'Approve');
  assert.ok(approveBtn);
  fetchMock.mock.mockImplementation(async () => ({
    ok: false,
    status: 403,
    json: async () => ({ text: detail }),
  }));
  await approveBtn.listeners.click();
  assert.equal(byId['actions-status'].textContent, detail);
});

test('initial and live description previews show literal complete texts before approval', async t => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history', 'actions-count', 'actions', 'history', 'actions-status']) byId[id] = new Node('div');
  const action = { id: 'update', state: 'pending', action: 'update_card', hash: 'reviewed-hash',
    prior_description: ' Old\n\t<b>body</b> ', args: { description: ' New\n\t<script>text</script> ' },
    issue_ref: 'team/project#9', effects: { text: 'CFactory can update the linked issue if GitHub or GitLab sync is enabled.' },
    expires_at: new Date(Date.now() + 600000).toISOString() };
  const original = global.fetch;
  t.after(() => { global.fetch = original; });
  global.fetch = async () => ({ ok: true, json: async () => ({ history: [], pending: [action], can_approve: true }) });
  await loadActions(doc);
  for (const live of [false, true]) {
    if (live) handleCall(doc, { type: 'action-pending', action });
    const box = byId['actions-pending'];
    const nodes = box.all();
    const button = nodes.find(n => n.textContent === 'Approve' && n.tag === 'button');
    for (const value of [action.prior_description, action.args.description]) {
      const index = nodes.findIndex(n => n.tag === 'pre' && n.textContent === value);
      assert.ok(index >= 0 && index < nodes.indexOf(button));
    }
    for (const label of ['Current description', 'Proposed description', action.issue_ref, 'whole visible issue body', '90 days', action.effects.text])
      assert.ok(box.textContent.includes(label));
    assert.ok(!nodes.some(n => ['b', 'script'].includes(n.tag)));
    let body;
    global.fetch = async (_url, opts) => { body = JSON.parse(opts.body); return { ok: true, json: async () => ({}) }; };
    await button.listeners.click();
    assert.deepEqual(body, { hash: action.hash });
  }
  handleCall(doc, { type: 'action-pending', action: { ...action, prior_description: null } });
  assert.ok(byId['actions-pending'].textContent.includes('(empty)'));
});


test('Linear standalone page shows workflow names as text, source, issue freshness and truncation', async t => {
  const items = ['done', 'in_progress', 'left', 'unknown'].map((state, n) => ({
    id: 'LIN-' + n, state, source_state: '<b>Status ' + n + '</b>', title: '<img src=x>',
    url: 'https://github.com/o/r/issues/1', evidence: [],
  }));
  const reply = { ...base, items, unknown: [items[3]], newest_update: '2026-11-27T12:00:00Z', destination: 'the server',
    truncated: true, summary: 'Linear team: 1 done. The team has more issues than were read.' };
  const p = await projectPage(t, '/', { config: { source: 'linear', projects: false },
    routes: { '/api/standup': [200, reply] } });
  assert.equal(p.byId.call.hidden, true);
  assert.deepEqual(p.requests, [['POST', '/api/standup']]);
  assert.equal(p.streams.length, 0);
  assert.match(p.byId.destination.textContent, /Counts are taken from Linear issue workflow states/);
  for (const item of items) {
    const list = p.byId[item.state];
    assert.ok(list.textContent.includes(item.source_state));
    assert.ok(list.textContent.includes(item.title));
    assert.ok(!list.all().some(n => ['a', 'b', 'img'].includes(n.tag)));
  }
  assert.match(p.byId.age.textContent, /newest issue update/);
  assert.equal(p.byId.summary.textContent, reply.summary);
  render(p.doc, { ...reply, newest_update: null, summary: null, summary_error: 'unavailable' });
  assert.match(p.byId.age.textContent, /no issue updates/);
  assert.match(p.byId.summary.textContent, /issue list/);
});

test('approved note previews the exact card description and proposes only the fixed operation', async t => {
  const { doc, byId } = notesShim();
  for (const id of ['actions-pending', 'actions-history', 'actions-count', 'actions', 'history', 'actions-status']) byId[id] = new Node('div');
  const note = { id: 'note', kind: 'action', text: 'Exact title', owner: '<b>Ada</b>' };
  const set = { id: 'set', state: 'approved', ended_at: '2026-12-12', notes: [note], proposals: [] };
  const description = 'Owner: <b>Ada</b>\nFrom the standup notes of 2026-12-12.';
  const retention = 'Proposing keeps this text in the action record for 90 days.';
  const action = { id: 'action', action: 'create_card', state: 'pending', origin: 'approved_note',
    args: { title: note.text, status: 'backlog', description }, hash: 'decision',
    repository_path: 'owner/board', effects: { text: 'The description is on the card only.' } };
  let canApprove = true, pending = [];
  const posts = [];
  t.mock.method(global, 'fetch', async (url, opts) => {
    if (opts) {
      posts.push([url, JSON.parse(opts.body)]);
      pending = url.includes('/propose') ? [action] : [];
    }
    return { ok: true, json: async () => url === '/api/actions' ? { can_approve: true, pending, history: [] } :
      { can_approve: canApprove, sets: [set] } };
  });
  const notes = byId['notes-list'];
  const button = () => notes.all().find(n => n.tag === 'button' && n.textContent === 'Propose backlog card');
  const assertNoDescription = () => {
    assert.ok(!notes.textContent.includes(description));
    assert.ok(!notes.textContent.includes(retention));
  };
  await loadNotes(doc);
  assert.equal(button(), undefined);
  note.can_propose_agreed_card = true;
  await loadNotes(doc);
  assert.ok(button());
  assertNoDescription();
  note.agreed_card_description = description;
  canApprove = false;
  await loadNotes(doc);
  assert.equal(button(), undefined);
  assertNoDescription();
  canApprove = true;
  set.state = 'open';
  await loadNotes(doc);
  assert.equal(button(), undefined);
  set.state = 'approved';
  await loadNotes(doc);
  const row = notes.all().find(n => n.children.includes(button()));
  const descriptionBlock = row.children[row.children.indexOf(button()) + 1];
  assert.equal(descriptionBlock?.tag, 'pre');
  assert.equal(descriptionBlock.textContent, description);
  assert.equal(row.children[row.children.indexOf(descriptionBlock) + 1]?.textContent, retention);
  assert.equal(notes.querySelector('b'), null);
  await button().listeners.click();
  assert.deepEqual(posts, [['/api/notes/set/note/propose', { what: 'agreed_card' }]]);
  const preview = byId['actions-pending'];
  for (const value of [note.text, action.repository_path, action.effects.text, '90 days']) assert.ok(preview.textContent.includes(value));
  const previewNodes = preview.all();
  const label = previewNodes.findIndex(n => n.textContent === 'Proposed description');
  assert.ok(label >= 0);
  assert.equal(previewNodes[label + 1].tag, 'pre');
  assert.equal(previewNodes[label + 1].textContent, description);
  assert.equal(preview.querySelector('b'), null);
  await preview.all().find(n => n.tag === 'button' && n.textContent === 'Approve').listeners.click();
  assert.deepEqual(posts[1], ['/api/actions/action/approve', { hash: 'decision' }]);
  assert.equal(preview.textContent, 'None');
});

test('actions timer refreshes remotely only on an agreed-items page and renders the countdown otherwise', async t => {
  const url = '/api/actions?project=id-a';
  for (const enabled of [false, true]) {
    const page = await projectPage(t, '/p/alpha', { routes: {
      '/api/projects/resolve?slug=alpha': [200, { ...ALPHA, agreed_items_enabled: enabled }],
      [url]: [200, { pending: [], history: [] }],
    } });
    page.byId['actions-count'].textContent = 'unrendered';
    for (const tick of page.panelTimers) await tick();
    assert.equal(page.urls().filter(u => u === url).length, enabled ? 2 : 1);
    assert.equal(page.byId['actions-count'].textContent, '0');
  }
});

test('post-call action refresh removes stale approved-note rows and preserves live call updates', async t => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history', 'actions-count', 'actions', 'history']) byId[id] = new Node('div');
  const stale = { id: 'stale', origin: 'approved_note', state: 'pending', args: { title: 'Stale approved note' } };
  let pending = [stale], history = [{ ...stale, id: 'old-result', state: 'done', args: { title: 'Old approved result' } }];
  t.mock.method(global, 'fetch', async () => ({ ok: true, json: async () => ({ pending, history }) }));
  await loadActions(doc);
  const live = { id: 'live', state: 'pending', args: { title: 'Live call update' } };
  handleCall(doc, { type: 'action-pending', action: live });
  assert.match(byId['actions-pending'].textContent, /Stale approved note/);
  assert.match(byId['actions-history'].textContent, /Old approved result/);
  pending = [{ ...live, args: { title: 'Older call snapshot' } }];
  history = [{ ...stale, state: 'done', args: { title: 'Fresh approved result' } }];
  await loadActions(doc, true);
  assert.match(byId['actions-pending'].textContent, /Live call update/);
  assert.doesNotMatch(byId['actions-pending'].textContent, /Stale approved note|Older call snapshot/);
  assert.match(byId['actions-history'].textContent, /Fresh approved result/);
  assert.doesNotMatch(byId['actions-history'].textContent, /Old approved result/);
});

for (const outcome of ['terminal result', 'deadline']) {
  test('a project that lost its repository polls through an empty snapshot until the ' + outcome, async t => {
    const url = '/api/actions?project=id-a';
    let now = Date.now();
    t.mock.method(Date, 'now', () => now);
    const deadline = now + 60000;
    const card = { id: 'agreed', origin: 'approved_note', state: 'pending', hash: 'hash', args: { title: 'Check logs' },
      expires_at: new Date(deadline).toISOString() };
    const snapshot = { pending: [card], history: [], can_approve: true };
    const page = await projectPage(t, '/p/alpha', { routes: { [url]: [200, snapshot] } });
    const pending = page.byId['actions-pending'];
    const tick = async () => { for (const timer of page.panelTimers) await timer(); };
    const requests = () => page.urls().filter(u => u === url).length;
    assert.ok(pending.all().some(n => n.tag === 'button' && n.textContent === 'Approve'));
    snapshot.pending = [];
    await tick();
    assert.equal(requests(), 2);
    assert.equal(pending.textContent, 'None');
    if (outcome === 'terminal result') {
      snapshot.history.push({ ...card, state: 'done' });
      await tick();
      assert.equal(requests(), 3);
      assert.match(page.byId['actions-history'].textContent, /done/);
    } else {
      await tick();
      assert.equal(requests(), 3);
      now = deadline;
      await tick();
      assert.equal(requests(), 4);
    }
    await tick();
    assert.equal(requests(), outcome === 'deadline' ? 4 : 3);
  });
}

for (const firstRefresh of ['failed request', 'late pending response']) {
  test('an agreed card reaches its expired result after a ' + firstRefresh, async t => {
    const url = '/api/actions?project=id-a';
    let now = Date.now();
    t.mock.method(Date, 'now', () => now);
    const deadline = now + 60000;
    const card = { id: 'agreed', origin: 'approved_note', state: 'pending', hash: 'hash', args: { title: 'Check logs' },
      expires_at: new Date(deadline).toISOString() };
    const pendingSnapshot = { pending: [card], history: [], can_approve: true };
    const response = [200, pendingSnapshot];
    const page = await projectPage(t, '/p/alpha', { routes: { [url]: response } });
    const pending = page.byId['actions-pending'];
    const tick = async () => { for (const timer of page.panelTimers) await timer(); };
    const requests = () => page.urls().filter(u => u === url).length;
    assert.deepEqual(pending.all().filter(n => n.tag === 'button').map(n => n.textContent), ['Approve', 'Reject']);
    if (firstRefresh === 'failed request') {
      now = deadline + 1000;
      response[0] = 502;
      await tick();
    } else {
      now = deadline - 1000;
      let release;
      response[1] = new Promise(resolve => { release = resolve; });
      const refresh = tick();
      await settle();
      assert.equal(requests(), 2);
      now = deadline + 1000;
      release(pendingSnapshot);
      await refresh;
    }
    assert.equal(requests(), 2);
    assert.match(pending.textContent, /Check logs/);
    assert.equal(pending.all().filter(n => n.tag === 'button').length, 0);
    response[0] = 200;
    response[1] = { pending: [], history: [{ ...card, state: 'expired' }], can_approve: true };
    await tick();
    assert.equal(requests(), 3);
    assert.equal(pending.textContent, 'None');
    assert.match(page.byId['actions-history'].textContent, /expired/);
    await tick();
    assert.equal(requests(), 3);
  });
}

test('busy retires Stop despite late share reads and retired stream messages', async (t) => {
  let finish;
  const share = { id: 'old', state: 'running' };
  const p = await projectPage(t, '/p/alpha', { status: { running: true, starting: false, busy: false, generation: 1 },
    routes: { '/api/shares?project=id-a': [200, new Promise(resolve => { finish = resolve; })] } });
  const stream = p.streams[0];
  stream.send({ type: 'share-updated', share });
  stream.send({ type: 'replay-complete' });
  assert.match(p.byId['share-list'].textContent, /Stop/);
  p.status = { running: false, starting: false, busy: true };
  await p.poll();
  assert.doesNotMatch(p.byId['share-list'].textContent, /Stop/);
  stream.send({ type: 'share-updated', share });
  finish({ running: share, pending: [], can_approve: true });
  await settle();
  assert.doesNotMatch(p.byId['share-list'].textContent, /Stop/);
  assert.equal(stream.closed, true);
});

test('stale-generation closes A before replay and B requires fresh confirmation', async (t) => {
  const p = await projectPage(t, '/p/alpha', { status: { running: true, starting: false, busy: false, generation: 1 } });
  const a = p.streams[0];
  p.status = { ...p.status, generation: 2 };
  a.send({ type: 'stale-generation' });
  assert.equal(a.closed, true);
  await settle();
  const b = p.streams[1];
  assert.equal(b.url, '/api/call/events?project=id-a&generation=2');
  a.send({ type: 'hearing', state: 'own', dropped: 0 });
  b.send({ type: 'state', state: 'in-call' });
  b.send({ type: 'share-updated', share: { id: 'b', state: 'running' } });
  assert.equal(p.byId['call-leave'].disabled, true);
  assert.doesNotMatch(p.byId['share-list'].textContent, /Stop/);
  b.send({ type: 'replay-complete' });
  assert.match(p.byId['call-readiness'].textContent, /Checking hearing/);
  assert.equal(p.byId['call-leave'].disabled, false);
  assert.match(p.byId['share-list'].textContent, /Stop/);
});

test('project admission uses hearing evidence from its stream in either order', async t => {
  for (const replay of [false, true]) for (const seed of ['own', 'captions', 'captions-off']) {
    const p = await projectPage(t, '/p/alpha', { status: { running: true, starting: false, busy: false, generation: 1 } });
    const send = e => p.streams[0].send(e);
    const text = () => p.byId['call-readiness'].textContent;
    assert.equal(p.streams[0].url, '/api/call/events?project=id-a&generation=1');
    if (!replay) send({ type: 'replay-complete' });
    if (replay) send({ type: 'hearing', state: seed });
    send({ type: 'state', state: 'in-call' });
    if (!replay) send({ type: 'hearing', state: seed });
    if (replay) send({ type: 'replay-complete' });
    assert.match(text(), { own: /Checking hearing.*speak/, captions: /Captions mode.*Hey Factory/, 'captions-off': /Checking captions.*Own transcription/ }[seed]);
    const admitted = text();
    for (const e of [{ type: 'mic', muted: false }, { type: 'greeting', result: 'done' }, { type: 'hearing', state: 'bad' }]) send(e);
    assert.equal(text(), admitted);
    send({ type: 'hearing', state: 'captions-off', notConfigured: true });
    assert.doesNotMatch(text(), /Own transcription/);
    send({ type: 'hearing', state: 'no-audio' });
    assert.match(text(), /Unable to hear.*microphone.*Captions/);
    send({ type: 'hearing', state: 'own', dropped: 0 });
    send({ type: 'hearing', state: 'notice-failed' });
    assert.match(text(), /Ready for questions.*notice failed/);
    send({ type: 'state', state: 'lobby' });
    assert.match(text(), /Waiting for admission/);
    send({ type: 'state', state: 'joining' });
    assert.match(text(), /Connecting/);
    send({ type: 'state', state: 'error', code: 'blocked-by-admin' });
    send({ type: 'state', state: 'stopped' });
    p.status = { running: false, starting: false, busy: false };
    send({ type: 'ended' });
    await settle();
    assert.match(text(), /Call ended.*guest access/);
  }
});

test('share replay retains a historical failure alongside pending B in either live order', async t => {
  for (const failureLast of [false, true]) {
    const p = await projectPage(t, '/p/alpha', { status: { running: true, starting: false, busy: false, generation: 1 },
      routes: { '/api/shares?project=id-a': [200, { can_approve: true }] } });
    const text = () => p.byId['share-progress'].textContent;
    const share = (stream, id, state, extra) => stream.send({ type: 'share-updated', share: { id, state, ...extra } });
    const a = p.streams[0];
    a.send({ type: 'replay-complete' });
    share(a, 'A', 'proposed');
    if (failureLast) share(a, 'B', 'proposed');
    share(a, 'A', 'failed', { reason: 'no desktop' });
    if (!failureLast) share(a, 'B', 'proposed');
    assert.equal(text().includes('Board share failed'), failureLast);
    a.onerror();
    assert.match(p.byId['call-readiness'].textContent, /unavailable/);
    await p.poll();
    const b = p.streams[1];
    share(b, 'A', 'failed');
    share(b, 'B', 'proposed', { hash: 'h' });
    b.send({ type: 'state', state: 'in-call' });
    b.send({ type: 'hearing', state: 'notice-failed' });
    b.send({ type: 'replay-complete' });
    assert.match(p.byId['call-readiness'].textContent, /Checking hearing.*notice failed/);
    assert.match(text(), /An earlier board share failed or was unavailable.*Awaiting approval/);
    assert.deepEqual(buttons(p.byId), ['Approve', 'Reject']);
    for (const extra of [{ generation: 17 }, { project_id: BETA.id }]) share(b, 'other', 'running', extra);
    assert.deepEqual(buttons(p.byId), ['Approve', 'Reject']);
    share(b, 'B', 'proposed', { hash: 'h' });
    assert.equal(text(), 'Awaiting approval');
    for (const [state, label] of [['approved', 'Starting share'], ['starting', 'Starting share'], ['running', 'Sharing board'], ['stopping', 'Stopping share'], ['stopped', '']]) {
      share(b, 'B', state);
      assert.equal(text(), label);
    }
    b.send({ type: 'share-unavailable', share: { reason: 'temporary' } });
    assert.match(text(), /Board share unavailable.*Try again/);
  }
});

test('a reservation holds both controls until the next scoped status', async t => {
  for (const running of [true, false]) {
    const p = await projectPage(t, '/p/alpha', { status: { running: false, starting: true, busy: false } });
    assert.match(p.byId['call-readiness'].textContent, /A call is starting/);
    assert.deepEqual([p.byId['call-join'].disabled, p.byId['call-leave'].disabled], [true, true]);
    assert.equal(p.streams.length, 0);
    p.status = { running, starting: false, busy: false, ...(running && { generation: 2 }) };
    await p.poll();
    assert.equal(p.byId['call-join'].disabled, running);
    assert.equal(p.streams.length, Number(running));
  }
});

test('a superseded status poll cannot reopen the old generation', async t => {
  const p = await projectPage(t, '/p/alpha');
  let release;
  p.status = new Promise(resolve => { release = resolve; });
  const slow = p.poll();
  await settle();
  p.status = { running: false, starting: false, busy: true };
  await p.poll();
  release({ running: true, starting: false, busy: false, generation: 1 });
  await slow;
  assert.match(p.byId['call-readiness'].textContent, /another project/);
  assert.equal(p.streams.length, 0);
});

test('only a successful project board read exposes the shortcut', async t => {
  const reply = [200, { ...base, items: [], unknown: [] }];
  const p = await projectPage(t, '/p/alpha', { routes: { '/api/standup?project=id-a': reply } });
  assert.equal(p.byId['project-board-link'].hidden, false);
  reply[0] = 403;
  await p.click('run');
  assert.equal(p.byId['project-board-link'].hidden, true);
});

test('scoped approver decisions use the latest hash and members retain Stop only', async t => {
  for (const can_approve of [true, false]) {
    const p = await projectPage(t, '/p/alpha', { status: { running: true, starting: false, busy: false, generation: 1 },
      routes: { '/api/shares?project=id-a': [200, { can_approve }] } });
    p.byId['share-status'] = new Node('p');
    const stream = p.streams[0];
    const share = (state, hash) => stream.send({ type: 'share-updated', share: { id: 's', state, hash } });
    stream.send({ type: 'replay-complete' });
    share('proposed', 'old');
    share('proposed', 'latest');
    assert.deepEqual(buttons(p.byId), can_approve ? ['Approve', 'Reject'] : []);
    for (const button of p.byId['share-list'].all().filter(n => n.tag === 'button')) {
      await button.listeners.click();
      assert.deepEqual(p.requests.at(-1), ['POST', '/api/shares/s/' + button.textContent.toLowerCase() + '?project=id-a', { hash: 'latest' }]);
    }
    share('approved');
    const stop = p.byId['share-list'].all().find(n => n.tag === 'button');
    share('running');
    assert.equal(stop, p.byId['share-list'].all().find(n => n.tag === 'button'));
    await stop.listeners.click();
    assert.deepEqual(p.requests.at(-1), ['POST', '/api/shares/stop?project=id-a', { id: 's' }]);
  }
});

test('a status response slower than the polling interval still enables Join', async t => {
  const p = await projectPage(t, '/p/alpha', { status: { running: false, starting: true, busy: false } });
  let releaseFirst, releaseSecond;
  p.status = new Promise(resolve => { releaseFirst = resolve; });
  const first = p.poll();
  await settle();
  p.status = new Promise(resolve => { releaseSecond = resolve; });
  const second = p.poll();
  await settle();
  const idle = { running: false, starting: false, busy: false };
  releaseFirst(idle);
  await first;
  assert.equal(p.byId['call-join'].disabled, false);
  releaseSecond(idle);
  await second;
});

test('SSE loss retires controls and attempts reconnection only on a poll tick', async t => {
  const running = { running: true, starting: false, busy: false, generation: 7 };
  const p = await projectPage(t, '/p/alpha', { status: running });
  for (let i = 0; i < 3; i++) {
    const stream = p.streams[i];
    stream.send({ type: 'replay-complete' });
    assert.equal(p.byId['call-leave'].disabled, false);
    let release;
    p.status = new Promise(resolve => { release = resolve; });
    const pending = p.poll();
    await settle();
    const before = p.urls().filter(url => url.startsWith('/api/call/status')).length;
    p.status = running;
    stream.onerror();
    assert.equal(stream.closed, true);
    assert.equal(p.byId['call-leave'].disabled, true);
    release(running);
    await pending;
    assert.equal(p.urls().filter(url => url.startsWith('/api/call/status')).length, before);
    assert.equal(p.streams.length, i + 1);
    await p.poll();
    assert.equal(p.streams.length, i + 2);
  }
});

test('stale Leave explains the changed call and refreshes its generation', async t => {
  const status = { running: true, starting: false, busy: false, generation: 7 };
  const p = await projectPage(t, '/p/alpha', { status, routes: { call: [409, { error: 'stale-generation' }] } });
  p.streams[0].send({ type: 'replay-complete' });
  p.status = { ...status, generation: 8 };
  await p.click('call-leave');
  assert.match(p.byId['call-error'].textContent, /call changed.*review.*status/i);
  assert.equal(p.streams.at(-1).url, '/api/call/events?project=id-a&generation=8');
});

test('local Git renders inert branch text and runs only the standup', async t => {
  const item = { id: 'branch:x', kind: 'branch', title: '<img src=x>', url: 'https://github.com/o/r/issues/1',
    evidence: ['<script>tip</script>'], state: 'done' };
  const reply = { ...base, items: [item], unknown: [], newest_update: '2026-01-01T00:00:00Z', destination: 'the server',
    summary: 'Branches: 1 done. No tracker data. Branch activity is inferred.' };
  const p = await projectPage(t, '/', { config: { projects: false, source: 'local-git' },
    routes: { '/api/standup': [200, reply] } });
  assert.deepEqual(p.requests, [['POST', '/api/standup']]);
  await p.click('run');
  assert.deepEqual(p.requests, [['POST', '/api/standup'], ['POST', '/api/standup']]);
  assert.equal(p.byId.call.hidden, true);
  assert.equal(p.streams.length, 0);
  assert.match(p.byId.age.textContent, /newest branch update/);
  assert.equal(p.byId['done-count'].textContent, '1');
  for (const state of ['in_progress', 'left', 'blocked', 'unknown']) assert.equal(p.byId[state + '-count'].textContent, '0');
  assert.match(p.byId.destination.textContent, /inferred/);
  assert.equal(p.byId.summary.textContent, reply.summary);
  assert.match(p.byId.done.textContent, /<img src=x>/);
  assert.match(p.byId.done.textContent, /<script>tip<\/script>/);
  assert.ok(!p.byId.done.all().some(n => ['a', 'script', 'img'].includes(n.tag)));
});

test('local Git shows branch freshness without updates and fixed source errors', async t => {
  const response = [200, { ...base, items: [], unknown: [] }];
  const p = await projectPage(t, '/', { config: { projects: false, source: 'local-git' },
    routes: { '/api/standup': response } });
  assert.match(p.byId.age.textContent, /no branch updates/);
  for (const error of ['source-error', 'source-timeout']) {
    response.splice(0, 2, 502, { error });
    await p.click('run');
    assert.equal(p.byId.status.textContent, 'Failed: ' + error);
  }
});

const CAVEAT = 'These runs can include ones from other cards with the same issue key in this repository, or claimed by none.';
const reviewData = (over) => ({ card_key: 'X-1', title: 'T', stages: [], acceptance_criteria: [], discussion: { comments: [] }, not_in_card_data: ['test cases'], ...over });
const run = (over) => ({ task_id: 't', status: 'done', observed_at: null, branch: '', pr_ref: '', tests_passed: null, tests_failed: null,
  failing_tests: [], failing_tests_omitted: 0, findings: [], findings_omitted: 0, approval_pending: false, ...over });

test('card review lists attempts as plain text under their own sections, with the caveat', () => {
  const { doc, byId } = shim();
  renderReviewCard(doc, reviewData({ attempts_caveat: CAVEAT, attempts_omitted: { plan: 0, code: 2, test: 0 }, attempts: {
    plan: [run({ task_id: 'p1', approval_pending: true, findings: [{ lens: 'security', severity: 'high', title: '<img src=x>', detail: 'why' }], findings_omitted: 4 })],
    code: [run({ task_id: 'c1', branch: 'javascript:alert(1)', pr_ref: 'https://github.com/o/r/pull/1' })],
    test: [run({ task_id: 't1', tests_passed: 0, tests_failed: 0, failing_tests: ['<script>x</script>'], failing_tests_omitted: 3 })],
  } }));
  const body = byId['review-card-body'];
  for (const text of ['plan attempts', 'build attempts', 'test attempts', 'approval pending', 'security · high: <img src=x>', 'why', '4 more findings not shown',
    'branch: javascript:alert(1)', 'pr: https://github.com/o/r/pull/1', '2 older attempts not shown', 'tests: 0 passed, 0 failed', '<script>x</script>', '3 more failing tests not shown']) {
    assert.ok(body.textContent.includes(text), text);
  }
  assert.ok(body.all().some((n) => n.text === CAVEAT));
  assert.ok(!body.all().some((n) => n.attrs.href || ['img', 'script'].includes(n.tag)));
});

test('card review shows only the attempts note when nothing was read, and nothing extra without attempts', () => {
  const { doc, byId } = shim();
  renderReviewCard(doc, reviewData({ attempts_note: 'Attempts are unavailable right now.' }));
  assert.ok(byId['review-card-body'].textContent.includes('Attempts are unavailable right now.'));
  assert.ok(!/attempts$|build attempts|claimed by none/.test(byId['review-card-body'].textContent));
  renderReviewCard(doc, reviewData({}));
  assert.ok(!/attempts|claimed by none/i.test(byId['review-card-body'].textContent));
});

// #208: standalone source writes
const sourceAction = (over) => ({ id: 'a1', hash: 'h1', action: 'issue_comment', source_kind: 'github', origin: 'page',
  repository_path: 'demo/repo', args: { number: 5, body: '<img src=x onerror=1>' }, issue_title: '<b>Old</b>',
  proposed_by: 'owner@example.com', expires_at: '2999-01-01T00:00:00Z', state: 'pending', description: 'Comment on issue #5 in demo/repo.',
  effects: { stages: [], text: 'Comment on issue #5 in demo/repo.' }, ...over });
const sourcePage = (t, list, config = { source: 'github', projects: false, writes: true }) => projectPage(t, '/', {
  config, routes: { '/api/standup': [200, { ...base, items: [], unknown: [] }], '/api/actions': [200, list],
    '/api/actions/a1/approve': [200, { text: 'The source confirmed the write.' }] } });

test('source writes: the form is visible on an empty list and posts only the fields of the operation', async (t) => {
  const list = { pending: [], history: [], can_approve: true };
  const p = await sourcePage(t, list);
  assert.equal(p.byId.actions.hidden, false);
  assert.equal(p.byId.propose.hidden, false);
  const set = (id, value) => { p.byId[id].value = value; };
  set('propose-op', 'issue_close');
  p.byId['propose-op'].listeners.change();
  assert.deepEqual(['number', 'title', 'body'].map((f) => p.byId[`propose-${f}-field`].hidden), [false, true, true]);
  set('propose-number', '5');
  set('propose-title', 'ignored');
  set('propose-body', 'ignored');
  await p.byId.propose.listeners.submit({ preventDefault() {} });
  await settle();
  const i = p.requests.findIndex(([method, url]) => method === 'POST' && url === '/api/actions');
  assert.deepEqual(p.requests[i][2], { action: 'issue_close', args: { number: 5 } });
  assert.equal(p.headers[i]['x-rfactory-action'], '1');
  assert.ok(p.requests.slice(i + 1).some(([method, url]) => method === 'GET' && url === '/api/actions'));
  assert.deepEqual(['number', 'title', 'body'].map((f) => p.byId[`propose-${f}`].value), ['', '', '']);
  set('propose-op', 'issue_create');
  p.byId['propose-op'].listeners.change();
  assert.deepEqual(['number', 'title', 'body'].map((f) => p.byId[`propose-${f}-field`].hidden), [true, false, false]);
});

test('source writes: a proposal renders as text, moves to history on approve and arrives by timer', async (t) => {
  const list = { pending: [], history: [], can_approve: true };
  const p = await sourcePage(t, list);
  list.pending = [sourceAction()];
  await p.panelTimers[0]();
  await settle();
  const pending = p.byId['actions-pending'];
  for (const text of ['#5', '<b>Old</b>', '<img src=x onerror=1>', 'demo/repo', 'Proposed by owner@example.com']) {
    assert.ok(pending.textContent.includes(text), text);
  }
  assert.ok(!pending.all().some((n) => n.tag === 'img' || n.tag === 'b'));
  list.pending = [];
  list.history = [sourceAction({ state: 'done', detail: 'The source confirmed the write.' })];
  await pending.all().find((n) => n.tag === 'button' && n.textContent === 'Approve').listeners.click();
  await settle();
  assert.ok(p.byId['actions-history'].textContent.includes('done: The source confirmed the write.'));
});

test('source writes: a card the server no longer holds is removed by the timer', async (t) => {
  const list = { pending: [sourceAction()], history: [], can_approve: true };
  const p = await sourcePage(t, list);
  assert.ok(p.byId['actions-pending'].textContent.includes('#5'));
  list.pending = []; // the server restarted: the proposal is in neither list
  await p.panelTimers[0]();
  await settle();
  assert.ok(!p.byId['actions-pending'].textContent.includes('#5'));
});

test('source writes: a member sees no form and a page without writes reads nothing new', async (t) => {
  const member = await sourcePage(t, { pending: [], history: [], can_approve: false });
  assert.equal(member.byId.propose.hidden, true);
  const off = await sourcePage(t, {}, { source: 'github', projects: false });
  assert.deepEqual(off.requests, [['POST', '/api/standup']]);
  assert.equal(off.panelTimers.length, 0);
});

test('a pending comment shows its whole body as text, with its issue and retention', async t => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history', 'actions-count', 'actions', 'history', 'actions-status']) byId[id] = new Node('div');
  const body = 'The build is red.\n<script>x</script> please look.';
  const action = { id: 'c', state: 'pending', action: 'comment_card', hash: 'h', card_key: 'FCT-9', issue_ref: 'team/project#9',
    args: { card_key: 'FCT-9', body }, effects: { text: 'Add a comment.' }, expires_at: new Date(Date.now() + 600000).toISOString() };
  const original = global.fetch;
  t.after(() => { global.fetch = original; });
  global.fetch = async () => ({ ok: true, json: async () => ({ history: [], pending: [action], can_approve: true }) });
  await loadActions(doc);
  const nodes = byId['actions-pending'].all();
  const at = nodes.findIndex(n => n.tag === 'pre' && n.textContent === body);
  assert.ok(at >= 0 && at < nodes.findIndex(n => n.textContent === 'Approve' && n.tag === 'button'));
  assert.equal(nodes.filter(n => n.tag === 'pre' && n.textContent.includes('please look')).length, 1);
  for (const text of ['Comment', 'Posts to team/project#9.', 'RFactory retains the comment in the action record for 90 days.'])
    assert.ok(nodes.some(n => n.textContent === text), text);
});

test('#218: a pending plan change shows the change, the plan and the whole new text, as text', async t => {
  const { doc, byId } = shim();
  for (const id of ['actions-pending', 'actions-history', 'actions-count', 'actions', 'history', 'actions-status']) byId[id] = new Node('div');
  const change = 'add a rollback step\n<script>x</script>';
  const note = "The new plan is made from the card's text, not from the plan's own text.";
  const original = global.fetch;
  t.after(() => { global.fetch = original; });
  for (const [text, card_description, issue_ref] of [['Plan\n<b>text</b>', 'Card\ntext', 'team/project#9'], ['Card\ntext', 'Card\ntext', null], ['', null, null]]) {
    const description = `${card_description ? `${card_description}\n\n` : ''}Requested plan change: ${change}`;
    const action = { id: 'p', state: 'pending', action: 'revise_plan', hash: 'h', card_key: 'FCT-9', args: { card_key: 'FCT-9', change },
      plan: { repository_id: 1, run_id: 'r', revision: 3, version: 'v1', status: 'processed', text, card_description, issue_ref, description },
      effects: { text: 'Change the plan.' }, expires_at: new Date(Date.now() + 600000).toISOString() };
    global.fetch = async () => ({ ok: true, json: async () => ({ history: [], pending: [action], can_approve: true }) });
    await loadActions(doc);
    const nodes = byId['actions-pending'].all();
    const approve = nodes.findIndex(n => n.textContent === 'Approve' && n.tag === 'button');
    for (const [title, value] of [['Requested change', change], ['The plan now', text || '(empty)'], ['New card description', description]]) {
      const at = nodes.findIndex(n => n.textContent === title);
      assert.ok(at >= 0 && at < approve, title);
      assert.deepEqual([nodes[at + 1].tag, nodes[at + 1].textContent], ['pre', value]);
    }
    assert.equal(nodes.filter(n => n.tag === 'pre' && n.textContent.includes('rollback')).length, 2, 'not repeated in the JSON');
    assert.equal(nodes.some(n => n.textContent === note), text !== (card_description ?? ''));
    assert.equal(nodes.some(n => n.textContent === 'CFactory can replace the whole visible body of its linked issue team/project#9 if sync is enabled.'), !!issue_ref);
    assert.ok(nodes.some(n => n.textContent === 'RFactory retains the change, the plan and the description in the action record for 90 days.'));
  }
});
