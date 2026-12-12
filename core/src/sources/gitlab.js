'use strict';
const { validGitlabProject } = require('../scope.js');
const { mapGitlab } = require('../items.js');
const { boundedJson, validNumber } = require('./github-read.js');

const ORIGIN = 'https://gitlab.com';
const MAX_PAGES = 5, MAX_ROWS = 500, MAX_DETAILS = 30;
const LIST_QUERY = { state: 'all', scope: 'all', per_page: '100', order_by: 'updated_at', sort: 'desc' };
const SAFE_ERROR = /^(?:gitlab-(?:http-\d{3}|body-too-large|paging|bad-reply|binding)|source-timeout)$/;

function createGitlabSource({ scope, token, fetch = globalThis.fetch, timeoutMs = 55000, now = () => new Date() }) {
  const project = scope?.source?.project;
  if (!validGitlabProject(project)) throw new Error('gitlab-binding');
  const root = '/api/v4/projects/' + encodeURIComponent(project);

  async function snapshot() {
    const controller = new AbortController();
    const { signal } = controller;
    let truncated = false;

    async function get(suffix, query) {
      signal.throwIfAborted();
      const url = new URL(ORIGIN + root + suffix);
      if (url.origin !== ORIGIN || (url.pathname !== root && !url.pathname.startsWith(root + '/'))) {
        throw new Error('gitlab-binding');
      }
      url.search = new URLSearchParams(query).toString();
      const response = await fetch(url, { method: 'GET', redirect: 'error', signal,
        headers: { 'PRIVATE-TOKEN': token, Accept: 'application/json' } });
      return { data: await boundedJson(response, 'gitlab'), headers: response.headers };
    }

    async function list(suffix, projectId) {
      const kept = new Map();
      let rows = 0;
      for (let page = 1; page <= MAX_PAGES; page++) {
        const { data, headers } = await get(suffix, { ...LIST_QUERY, page });
        if (!Array.isArray(data)) throw new Error('gitlab-bad-reply');
        const next = headers.get('x-next-page');
        if (next && next !== String(page + 1)) throw new Error('gitlab-paging');
        for (const item of data.slice(0, MAX_ROWS - rows)) {
          if (item?.project_id === projectId && validNumber(item.iid) && !kept.has(item.iid)) kept.set(item.iid, item);
        }
        rows += data.length;
        if (rows > MAX_ROWS || (next && (rows === MAX_ROWS || page === MAX_PAGES))) truncated = true;
        if (!next || rows >= MAX_ROWS) break;
      }
      return [...kept.values()];
    }

    async function collect() {
      const { data: meta } = await get('');
      if (!validNumber(meta?.id) || typeof meta.path_with_namespace !== 'string' ||
          meta.path_with_namespace.toLowerCase() !== project.toLowerCase()) throw new Error('gitlab-binding');
      const issues = await list('/issues', meta.id);
      const mergeRequests = await list('/merge_requests', meta.id);
      const open = mergeRequests.filter(mr => mr.state === 'opened');
      if (open.length > MAX_DETAILS) truncated = true;
      const details = open.slice(0, MAX_DETAILS).values();
      async function readDetails() {
        for (const mr of details) {
          const { data } = await get('/merge_requests/' + mr.iid);
          if (data?.project_id !== meta.id || data.iid !== mr.iid) throw new Error('gitlab-binding');
          mr.head_pipeline = { status: data.head_pipeline?.status };
        }
      }
      await Promise.all(Array.from({ length: Math.min(open.length, 4) }, readDetails));
      const items = mapGitlab({ project, issues, mergeRequests }, scope);
      let newest_update = null;
      for (const { updated_at } of items) {
        if (updated_at && (!newest_update || Date.parse(updated_at) > Date.parse(newest_update))) newest_update = updated_at;
      }
      return { items, fetched_at: now().toISOString(), newest_update, truncated };
    }

    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error('source-timeout'));
      }, timeoutMs);
    });
    try {
      return await Promise.race([collect(), deadline]);
    } catch (error) {
      const timedOut = signal.aborted;
      controller.abort();
      if (timedOut) throw new Error('source-timeout');
      if (typeof error?.message === 'string' && SAFE_ERROR.test(error.message)) throw new Error(error.message);
      throw new Error(error instanceof SyntaxError ? 'gitlab-bad-reply' : 'gitlab-network');
    } finally { clearTimeout(timer); }
  }

  return { kind: 'gitlab', snapshot };
}

module.exports = { createGitlabSource };
