'use strict';
// #208: the only code that changes GitHub or GitLab. One permission read, one re-read, one write, no retry.

const { Readable } = require('node:stream');
const { boundedJson } = require('../sources/github-read.js');
const { previewableText } = require('../actions/allowlist.js');

const FIELDS = { issue_create: ['title', 'body'], issue_comment: ['number', 'body'], issue_close: ['number'], issue_reopen: ['number'] };
const issueNumber = (n) => Number.isSafeInteger(n) && n > 0;
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function cleanText(value, redactor, { min, max, title = false }) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  const length = [...text].length;
  if (length < min || length > max || !previewableText(text, redactor) || redactor.logSafe(text) !== text ||
      /(?!\uFE0F)[\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u.test(text) || (title ? /\p{Cc}/u : /[^\P{Cc}\n\t]/u).test(text) ||
      /^\s*\//m.test(text)) return null; // GitLab runs "/..." lines as quick actions
  return text;
}

function validateSourceOp(input, redactor) {
  if (!plain(input) || Object.keys(input).some((key) => !['action', 'args'].includes(key)) ||
      !Object.hasOwn(FIELDS, input.action) || !plain(input.args)) return null;
  const { action, args } = input;
  const fields = FIELDS[action];
  if (Object.keys(args).length !== fields.length || !fields.every((key) => Object.hasOwn(args, key))) return null;
  const clean = {};
  for (const key of fields) {
    clean[key] = key === 'number' ? (issueNumber(args.number) ? args.number : null)
      : key === 'title' ? cleanText(args.title, redactor, { min: 1, max: 200, title: true })
        : cleanText(args.body, redactor, { min: action === 'issue_comment' ? 1 : 0, max: 4000 });
    if (clean[key] === null) return null;
  }
  return Object.freeze({ action, args: Object.freeze(clean) });
}

const PROVIDERS = {
  github: {
    base: ({ owner, repo }) => `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/`,
    headers: (token) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }),
    number: 'number', url: 'html_url', web: 'https://github.com/', open: 'open',
    permission: (login) => `collaborators/${encodeURIComponent(login)}/permission`,
    allowed: (reply) => ['admin', 'write'].includes(reply?.permission),
    write: (action, { number, title, body }) => ({
      issue_create: ['POST', 'issues', { title, body }],
      issue_comment: ['POST', `issues/${number}/comments`, { body }],
      issue_close: ['PATCH', `issues/${number}`, { state: 'closed' }],
      issue_reopen: ['PATCH', `issues/${number}`, { state: 'open' }],
    })[action],
  },
  gitlab: {
    base: ({ project }) => `https://gitlab.com/api/v4/projects/${encodeURIComponent(project)}/`,
    headers: (token) => ({ 'PRIVATE-TOKEN': token, Accept: 'application/json' }),
    number: 'iid', url: 'web_url', web: 'https://gitlab.com/', open: 'opened',
    permission: (id) => `members/all/${encodeURIComponent(id)}`,
    allowed: (reply) => reply?.state === 'active' && reply.access_level >= 20,
    write: (action, { number, title, body }) => ({
      issue_create: ['POST', 'issues', { title, description: body }],
      issue_comment: ['POST', `issues/${number}/notes`, { body }],
      issue_close: ['PUT', `issues/${number}`, { state_event: 'close' }],
      issue_reopen: ['PUT', `issues/${number}`, { state_event: 'reopen' }],
    })[action],
  },
};

const REFUSED_STATUS = [400, 401, 403, 404, 410, 422, 429];
const result = (outcome, detail, url) => ({ outcome, detail, ...(url ? { url } : {}) });

function createSourceWriter({ kind, owner, repo, project, token, fetch = globalThis.fetch, timeoutMs = 10000 }) {
  const provider = PROVIDERS[kind];
  if (!provider || typeof token !== 'string' || !token) throw new Error('source-write-binding');
  const base = provider.base({ owner, repo, project });
  const headers = provider.headers(token);

  function request(path, method = 'GET', body) {
    const options = { method, headers, redirect: 'error', signal: AbortSignal.timeout(timeoutMs) };
    if (body) {
      options.headers = { ...headers, 'Content-Type': 'application/json' };
      // A stream has no replayable source, so Undici cannot send it twice (HTTP 421).
      options.body = Readable.from([Buffer.from(JSON.stringify(body))]);
      options.duplex = 'half';
    }
    return fetch(base + path, options);
  }

  async function get(path) {
    const response = await request(path);
    if (response.status !== 200) {
      await response.body?.cancel().catch(() => {});
      throw new Error('source-write-http-' + response.status);
    }
    return boundedJson(response, 'source-write');
  }

  async function read(number) {
    // checked again here: fetch would normalise ".." into another repository
    if (!issueNumber(number)) throw new Error('source-write-number');
    const issue = await get('issues/' + number);
    if (issue?.pull_request) throw new Error('source-write-not-issue');
    const state = issue?.state === provider.open ? 'open' : issue?.state === 'closed' ? 'closed' : null;
    if (issue?.[provider.number] !== number || !state || typeof issue.title !== 'string' ||
        typeof issue.updated_at !== 'string') throw new Error('source-write-reply');
    return { number, title: issue.title, state, updated_at: issue.updated_at };
  }

  async function apply(action, args, { updated_at, identity } = {}, isLive) {
    const numbered = action !== 'issue_create';
    if (!Object.hasOwn(FIELDS, action) || (numbered && !issueNumber(args?.number)) || !identity) {
      return result('refused', 'Nothing was sent.');
    }
    try {
      if (!provider.allowed(await get(provider.permission(identity)))) {
        return result('refused', 'The approver may not write to this repository. Nothing was sent.');
      }
    } catch { return result('refused', 'The permission could not be checked. Nothing was sent.'); }
    try {
      if (numbered) {
        const fresh = await read(args.number);
        const required = { issue_close: 'open', issue_reopen: 'closed' }[action];
        if (fresh.updated_at !== updated_at || (required && fresh.state !== required)) {
          return result('expired', 'The issue has changed. Nothing was sent.');
        }
      }
      if (isLive?.() !== true) return result('expired', 'The approval is no longer current. Nothing was sent.');
    } catch { return result('expired', 'The issue could not be read again. Nothing was sent.'); }

    const [method, path, body] = provider.write(action, args);
    const unconfirmed = 'The result could not be confirmed. Check the source before proposing it again.';
    try {
      const response = await request(path, method, body);
      const { status } = response;
      if (REFUSED_STATUS.includes(status)) {
        await response.body?.cancel().catch(() => {});
        return result('failed', `The source refused the write (status ${status}).`);
      }
      const created = action === 'issue_create' || action === 'issue_comment';
      if (status !== (created ? 201 : 200)) {
        await response.body?.cancel().catch(() => {});
        return result('uncertain', `${unconfirmed} (status ${status})`);
      }
      const reply = await boundedJson(response, 'source-write');
      const matches = action === 'issue_create' ? issueNumber(reply?.[provider.number]) && reply.title === args.title
        : action === 'issue_comment' ? issueNumber(reply?.id) && reply.body === args.body
          : reply?.[provider.number] === args.number && reply.state === (action === 'issue_close' ? 'closed' : provider.open);
      if (!matches) return result('uncertain', `${unconfirmed} (status ${status})`);
      const url = reply[provider.url];
      return result('done', `The source confirmed the write (status ${status}).`,
        typeof url === 'string' && url.startsWith(provider.web) ? url : undefined);
    } catch { return result('uncertain', unconfirmed); }
  }

  return { read, apply };
}

module.exports = { validateSourceOp, createSourceWriter };
