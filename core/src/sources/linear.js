'use strict';
const { linearBinding } = require('../scope.js');
const { boundedJson } = require('./github-read.js');

const queries = {
  team: `query LinearTeamIssues($id: String!, $after: String) {
  team(id: $id) {
    id
    issues(first: 100, after: $after, orderBy: updatedAt, includeArchived: false, includeSubTeams: false) {
      pageInfo { hasNextPage endCursor }
      nodes { id identifier title updatedAt state { type name } team { id } }
    }
  }
}`,
  project: `query LinearProjectIssues($id: String!, $after: String) {
  project(id: $id) {
    id
    issues(first: 100, after: $after, orderBy: updatedAt, includeArchived: false) {
      pageInfo { hasNextPage endCursor }
      nodes { id identifier title updatedAt state { type name } project { id } }
    }
  }
}`,
};
const states = new Map(Object.entries({
  completed: 'done', started: 'in_progress', triage: 'left', backlog: 'left', unstarted: 'left',
}));
const text = value => typeof value === 'string' && value.trim().length > 0;

function issueItem(issue) {
  const type = issue.state?.type;
  const updated = text(issue.updatedAt) ? Date.parse(issue.updatedAt) : NaN;
  return {
    id: issue.identifier, kind: 'issue', title: text(issue.title) ? issue.title : '', url: '',
    state: states.get(type) ?? 'unknown',
    source_state: text(issue.state?.name) ? issue.state.name : text(type) ? type : '',
    rule: 'linear-workflow-type', basis: 'observed', assignees: [], evidence: [],
    updated_at: Number.isNaN(updated) ? null : new Date(updated).toISOString(),
  };
}

function createLinearSource({ scope, token, fetch = globalThis.fetch, timeoutMs = 55000, now = () => new Date() }) {
  const binding = linearBinding(scope?.source ?? {});
  if (!binding) throw new Error('linear-binding');
  const { kind, id } = binding;

  async function readPages(signal) {
    const items = new Map(), cursors = new Set();
    let after = null, rows = 0, newest_update = null, truncated = false;
    for (let page = 1; page <= 5; page++) {
      if (signal.aborted) throw new Error('source-timeout');
      let reply;
      try {
        const response = await fetch('https://api.linear.app/graphql', {
          method: 'POST', redirect: 'error', signal,
          headers: { Authorization: token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: queries[kind], variables: { id, after } }),
        });
        reply = await boundedJson(response, 'linear');
      } catch (error) {
        if (signal.aborted) throw new Error('source-timeout');
        if (/^linear-(?:http-\d{3}|body-too-large)$/.test(error?.message)) throw new Error(error.message);
        throw new Error(error instanceof SyntaxError ? 'linear-bad-reply' : 'linear-network');
      }
      if (reply?.errors !== undefined && (!Array.isArray(reply.errors) || reply.errors.length)) throw new Error('linear-graphql');
      const parent = reply?.data?.[kind];
      const { nodes, pageInfo } = parent?.issues ?? {};
      if (parent?.id !== id || !Array.isArray(nodes) || typeof pageInfo?.hasNextPage !== 'boolean') throw new Error('linear-bad-reply');
      const { hasNextPage, endCursor } = pageInfo;
      if (hasNextPage && (!text(endCursor) || cursors.has(endCursor))) throw new Error('linear-paging');
      for (const issue of nodes.slice(0, 500 - rows)) {
        if (issue?.[kind]?.id !== id || !text(issue.id) || !text(issue.identifier) || items.has(issue.id)) continue;
        const item = issueItem(issue);
        items.set(issue.id, item);
        if (item.updated_at && (!newest_update || item.updated_at > newest_update)) newest_update = item.updated_at;
      }
      rows += nodes.length;
      if (!hasNextPage || rows >= 500 || page === 5) {
        truncated = rows > 500 || hasNextPage;
        break;
      }
      cursors.add(endCursor);
      after = endCursor;
    }
    return { items: [...items.values()], newest_update, fetched_at: now().toISOString(), truncated };
  }

  async function snapshot() {
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new Error('source-timeout')); }, timeoutMs);
    });
    try { return await Promise.race([readPages(controller.signal), deadline]); }
    finally { clearTimeout(timer); }
  }
  return { kind: 'linear', snapshot };
}

module.exports = { createLinearSource };
