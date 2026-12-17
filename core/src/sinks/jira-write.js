'use strict';

const { Readable } = require('node:stream');
const { boundedJson } = require('../sources/github-read.js');

const numericId = value => typeof value === 'string' && /^[1-9]\d*$/.test(value);
const safeText = value => typeof value === 'string' && !!value.trim() &&
  !/[\x00-\x1f\x7f\x85\u2028\u2029]/u.test(value) && !/[^\s@]+@[^\s@]+/u.test(value);
const failed = () => ({ outcome: 'failed' });
const uncertain = () => ({ outcome: 'uncertain' });

function createJiraWriter({ binding, credentials, fetch = globalThis.fetch, timeoutMs = 10000 }) {
  const { cloud_id, project, issue_type_id, transition_id, destination_status_id } = binding ?? {};
  const { email, token } = credentials ?? {};
  if (typeof cloud_id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(cloud_id) ||
      typeof project !== 'string' || !/^[A-Z][A-Z0-9_]{1,19}$/.test(project) ||
      ![issue_type_id, transition_id, destination_status_id].every(numericId) ||
      typeof email !== 'string' || !/^[^@:\s]+@[^@:\s]+$/.test(email) ||
      typeof token !== 'string' || !token || /\s/.test(token)) throw new Error('jira-binding');
  const base = 'https://api.atlassian.com/ex/jira/' + cloud_id + '/rest/api/3/';
  const headers = { Authorization: 'Basic ' + Buffer.from(email + ':' + token).toString('base64'), Accept: 'application/json' };
  const issueKey = new RegExp('^' + project + '-[1-9]\\d*$');

  async function apply(operation, proposal, { displayName, isLive } = {}) {
    if (proposal?.cloud_id !== cloud_id || proposal.project !== project || !safeText(displayName) ||
        typeof isLive !== 'function') return failed();
    const { summary, issue_id, key, status_id, updated } = proposal;
    const adf = { version: 1, type: 'doc', content: [{ type: 'paragraph', content: [
      { type: 'text', text: 'Approved in RFactory by ' + displayName }] }] };
    const controller = new AbortController();
    let timer;
    let sent = false;
    async function request(path, params, body) {
      controller.signal.throwIfAborted();
      const url = new URL(base + path);
      if (url.href !== base + path) throw new Error('jira-binding');
      url.search = new URLSearchParams(params).toString();
      const options = { signal: controller.signal, redirect: 'error', method: 'GET', headers };
      if (body) {
        options.method = 'POST';
        options.headers = { ...headers, 'Content-Type': 'application/json' };
        // A stream has no replayable source when Undici handles HTTP 421.
        options.body = Readable.from([Buffer.from(JSON.stringify(body))]);
        options.duplex = 'half';
        if (isLive() !== true) throw new Error('jira-inactive');
        sent = true;
      }
      const response = await fetch(url, options);
      if (response.redirected) throw new Error('jira-redirect');
      return response;
    }
    async function get(path, params) {
      const response = await request(path, params);
      if (response.status !== 200) throw new Error('jira-preflight');
      return boundedJson(response, 'jira');
    }
    async function execute() {
      let path;
      let body;
      if (operation === 'create') {
        if (proposal.issue_type_id !== issue_type_id || !safeText(summary) || [...summary].length > 200) return failed();
        const reply = await get('mypermissions', { projectKey: project, permissions: 'BROWSE_PROJECTS,CREATE_ISSUES' });
        if (reply?.permissions?.BROWSE_PROJECTS?.havePermission !== true ||
            reply.permissions.CREATE_ISSUES?.havePermission !== true) return failed();
        path = 'issue';
        body = { fields: { project: { key: project }, issuetype: { id: issue_type_id }, summary, description: adf } };
      } else if (operation === 'transition') {
        if (!numericId(issue_id) || typeof key !== 'string' || !issueKey.test(key) || !numericId(status_id) ||
            typeof updated !== 'string' || !Number.isFinite(Date.parse(updated)) ||
            proposal.transition_id !== transition_id || proposal.destination_status_id !== destination_status_id) return failed();
        async function issueMatches() {
          const issue = await get('issue/' + issue_id, { fields: 'project,status,updated' });
          return issue?.id === issue_id && issue.key === key && issue.fields?.project?.key === project &&
            issue.fields.status?.id === status_id && issue.fields.updated === updated;
        }
        if (!await issueMatches()) return failed();
        path = 'issue/' + issue_id + '/transitions';
        const reply = await get(path);
        if (!Array.isArray(reply?.transitions)) return failed();
        const matches = reply.transitions.filter(t => t?.id === transition_id);
        if (matches.length !== 1 || matches[0].to?.id !== destination_status_id ||
            matches[0].isAvailable === false) return failed();
        if (!await issueMatches()) return failed();
        body = { transition: { id: transition_id }, update: { comment: [{ add: { body: adf } }] } };
      } else return failed();

      const response = await request(path, undefined, body);
      if ([400, 401, 403, 404, 409, 422].includes(response.status)) return failed();
      if (operation === 'transition')
        return response.status === 204 ? { outcome: 'done', key, id: issue_id } : uncertain();
      if (response.status !== 201) return uncertain();
      const result = await boundedJson(response, 'jira');
      if (!numericId(result?.id) || typeof result.key !== 'string' || !issueKey.test(result.key)) return uncertain();
      return { outcome: 'done', key: result.key, id: result.id };
    }

    try {
      const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(new Error('jira-timeout')); }, timeoutMs);
      });
      return await Promise.race([deadline, execute()]);
    } catch {
      return sent ? uncertain() : failed();
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  }

  return { apply };
}

module.exports = { createJiraWriter };
