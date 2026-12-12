'use strict';
// Precedence per plan "State precedence": first match wins.
const STATES = ['done', 'in_progress', 'blocked', 'left', 'unknown'];
const FAIL = new Set(['failure', 'timed_out', 'cancelled', 'action_required']);
const CLOSES = /\b(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?)(?:\s*:)?\s+#(\d+)/gi;
const GITLAB_FAIL = new Set(['failed', 'canceled']);
const GITLAB_ITEM_URL = /^https:\/\/gitlab\.com\/((?:[\w.-]+\/){1,19}[\w.-]+)\/-\/(?:issues|merge_requests)\/\d+$/;

const labelNames = (x) => (x.labels || []).map((l) => (typeof l === 'string' ? l : l.name));
const logins = (x) => (x.assignees || []).map((a) => (typeof a === 'string' ? a : a.login));
// shortcut: GitHub check runs carry no "required" flag; a run counts as required unless marked required:false.
const failing = (runs) => (runs || []).filter((r) => r.required !== false && FAIL.has(r.conclusion));

function mapGithub(raw, mapping = {}) {
  const board = (mapping && mapping.board) || {};
  const pulls = raw.pulls || [];
  const byNum = new Map();
  for (const i of raw.issues || []) byNum.set(i.number, { ...i, isPr: !!i.pull_request });
  // a PR listed in both feeds becomes one item; the pulls entry wins
  for (const p of pulls) byNum.set(p.number, { ...byNum.get(p.number), ...p, isPr: true });

  const links = new Map(); // issue number -> [{ pr, via }]
  const link = (n, pr, via) => {
    const l = links.get(n) || [];
    if (!l.some((x) => x.pr === pr)) l.push({ pr, via });
    links.set(n, l);
  };
  for (const p of pulls) {
    for (const n of p.closingIssuesReferences || []) link(n, p, 'closingIssuesReferences');
    for (const m of (p.body || '').matchAll(CLOSES)) link(Number(m[1]), p, `body "${m[0]}"`);
  }

  const items = [];
  for (const [n, x] of byNum) {
    const evidence = [];
    const prs = x.isPr ? [{ pr: x, via: 'self' }] : links.get(n) || [];
    for (const { pr, via } of prs) if (via !== 'self') evidence.push(`linked PR #${pr.number} via ${via}`);
    const openPr = prs.map((l) => l.pr).find((p) => p.state === 'open' && !p.merged && !p.merged_at);
    const fails = prs.flatMap(({ pr }) => failing(raw.checks && raw.checks[pr.number]).map((r) => `check failing on #${pr.number}: ${r.name}`));
    evidence.push(...fails);
    const merged = !!(x.merged || x.merged_at);
    const hasBoard = raw.projectStatus && Object.hasOwn(raw.projectStatus, n);

    let state, rule, basis, source = x.state;
    if (hasBoard) {
      const s = raw.projectStatus[n];
      source = s;
      [state, rule] = Object.hasOwn(board, s) && STATES.includes(board[s]) ? [board[s], '1'] : ['unknown', '1-unmapped'];
      basis = 'observed';
    } else if (x.state === 'closed' && x.isPr && !merged) {
      [state, rule, basis] = ['unknown', 'closed-unmerged', 'observed']; // not in the plan's table; never counted as done
    } else if (x.state === 'closed' || merged) {
      [state, rule, basis] = ['done', '2', 'observed'];
    } else if (labelNames(x).includes('blocked')) {
      [state, rule, basis] = ['blocked', '3a', 'observed'];
    } else if (openPr && prs.some(({ pr }) => pr.state === 'open' && !pr.merged && !pr.merged_at && failing(raw.checks && raw.checks[pr.number]).length)) {
      [state, rule, basis] = ['blocked', '3b', 'inferred'];
    } else if (openPr) {
      [state, rule, basis] = ['in_progress', '4', 'inferred'];
    } else {
      [state, rule, basis] = ['left', '5', 'observed'];
    }

    items.push({
      id: `${raw.repo || ''}#${n}`, kind: x.isPr ? 'pull_request' : 'issue', title: x.title, url: x.html_url || x.url,
      state, source_state: source, rule, basis, assignees: logins(x), updated_at: x.updated_at, evidence,
    });
  }
  return items;
}

function mapJira(issues, scope) {
  const mapping = scope?.mapping?.status ?? {};
  const flagField = scope?.source?.flagged_field;
  return issues.map((issue) => {
    const fields = issue?.fields;
    const name = fields?.status?.name;
    const category = fields?.status?.statusCategory?.key;
    const flag = flagField && fields?.[flagField];
    let state, rule;
    if (typeof name !== 'string' || !name) {
      [state, rule] = ['unknown', 'J0'];
    } else if (Object.hasOwn(mapping, name) && STATES.includes(mapping[name])) {
      [state, rule] = [mapping[name], 'J1'];
    } else if (category === 'done') {
      [state, rule] = ['done', 'J2'];
    } else if ((category === 'new' || category === 'indeterminate') && Array.isArray(flag) && flag.length) {
      [state, rule] = ['blocked', 'J3'];
    } else if (category === 'indeterminate') {
      [state, rule] = ['in_progress', 'J4'];
    } else if (category === 'new') {
      [state, rule] = ['left', 'J5'];
    } else {
      [state, rule] = ['unknown', 'J6'];
    }
    const displayName = fields?.assignee?.displayName;
    const updated = typeof fields?.updated === 'string' ? Date.parse(fields.updated) : NaN;
    return { id: issue?.key, kind: 'issue', title: fields?.summary, url: '', state, source_state: name, rule, basis: 'observed',
      assignees: typeof displayName === 'string' && displayName ? [displayName] : [],
      updated_at: Number.isNaN(updated) ? null : new Date(updated).toISOString(), evidence: [] };
  });
}

function mapGitlab({ project, issues = [], mergeRequests = [] }, scope) {
  const mapping = scope?.mapping?.labels ?? {};
  const prefix = scope?.source?.status_label_prefix;
  const projectPath = project.toLowerCase();
  const links = new Map();
  for (const mr of mergeRequests) {
    if (typeof mr.description !== 'string') continue;
    for (const match of mr.description.matchAll(CLOSES)) {
      const iid = Number(match[1]);
      const issueLinks = links.get(iid) || [];
      issueLinks.push({ mr, match: match[0] });
      links.set(iid, issueLinks);
    }
  }

  function mapItem(item, kind) {
    const isMr = kind === 'merge_request';
    const issueLinks = isMr ? [] : links.get(item.iid) || [];
    const evidence = issueLinks.map(({ mr, match }) => `linked MR !${mr.iid} via description "${match}"`);
    const relatedMrs = isMr ? [item] : new Set(issueLinks.map(({ mr }) => mr));
    let openMr = false;
    let failingOpenMr = false;
    for (const mr of relatedMrs) {
      const opened = mr.state === 'opened';
      if (opened) openMr = true;
      const status = mr.head_pipeline?.status;
      if (GITLAB_FAIL.has(status)) {
        evidence.push(`pipeline ${status} on !${mr.iid}`);
        if (opened) failingOpenMr = true;
      }
    }

    const labels = Array.isArray(item.labels) ? item.labels.filter((label) => typeof label === 'string') : [];
    const unmapped = prefix ? labels.filter((label) => label.startsWith(prefix) && !Object.hasOwn(mapping, label)) : [];
    const mapped = labels.filter((label) => Object.hasOwn(mapping, label) && STATES.includes(mapping[label]));
    const mappedStates = new Set(mapped.map((label) => mapping[label]));
    let state = 'unknown', rule = 'unknown-state', basis = 'observed';
    let sourceState = typeof item.state === 'string' ? item.state : '';
    if (unmapped.length) {
      rule = '1-unmapped';
      sourceState = unmapped.join(', ');
    } else if (mappedStates.size > 1) {
      rule = '1-conflict';
      sourceState = mapped.join(', ');
    } else if (mapped.length) {
      [state, rule] = [mapping[mapped[0]], '1'];
      sourceState = mapped.join(', ');
    } else if (isMr && item.state === 'closed') {
      rule = 'closed-unmerged';
    } else if (item.state === (isMr ? 'merged' : 'closed')) {
      [state, rule] = ['done', '2'];
    } else if (labels.includes('blocked')) {
      [state, rule] = ['blocked', '3a'];
    } else if (failingOpenMr) {
      [state, rule, basis] = ['blocked', '3b', 'inferred'];
    } else if (openMr) {
      [state, rule, basis] = ['in_progress', '4', 'inferred'];
    } else if (!isMr && item.state === 'opened') {
      [state, rule] = ['left', '5'];
    }

    const urlProject = typeof item.web_url === 'string' ? GITLAB_ITEM_URL.exec(item.web_url)?.[1] : undefined;
    const assignees = Array.isArray(item.assignees)
      ? item.assignees.map((assignee) => assignee?.username).filter((username) => typeof username === 'string')
      : [];
    const updated = typeof item.updated_at === 'string' ? Date.parse(item.updated_at) : NaN;
    return {
      id: `${project}${isMr ? '!' : '#'}${item.iid}`, kind, title: item.title,
      url: urlProject?.toLowerCase() === projectPath ? item.web_url : '',
      state, source_state: sourceState, rule, basis, assignees,
      updated_at: Number.isNaN(updated) ? null : new Date(updated).toISOString(), evidence,
    };
  }

  return [...issues.map((item) => mapItem(item, 'issue')), ...mergeRequests.map((item) => mapItem(item, 'merge_request'))];
}

function summarise(items) {
  const c = Object.fromEntries(STATES.map((s) => [s, 0]));
  for (const i of items) c[i.state]++;
  return c;
}

module.exports = { mapGithub, mapJira, mapGitlab, summarise, STATES };
