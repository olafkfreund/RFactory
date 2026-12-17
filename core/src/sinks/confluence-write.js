'use strict';

const { Readable } = require('node:stream');
const { createHash } = require('node:crypto');
const { boundedJson } = require('../sources/github-read.js');

function createConfluenceWriter({ binding, token, permission, fetch = globalThis.fetch, timeoutMs = 10000 }) {
  const { cloud_id, site, space_id, parent_page_id, approver_email } = binding;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(cloud_id) ||
      ![space_id, parent_page_id].every(id => typeof id === 'string' && /^[1-9]\d{0,19}$/.test(id)))
    throw new Error('invalid-confluence-binding');
  const root = 'https://api.atlassian.com/ex/confluence/' + cloud_id + '/wiki/api/v2/';
  const headers = { Authorization: 'Basic ' + Buffer.from(approver_email + ':' + token).toString('base64'), Accept:'application/json' };
  const matches = (p, title) => typeof p?.id === 'string' && /^[1-9]\d{0,19}$/.test(p.id) &&
    p.status === 'current' && p.title === title && p.spaceId === space_id && p.parentId === parent_page_id;

  async function perform(title, value, beforeDispatch, isLive, expectedHash) {
    const controller = new AbortController();
    let sent = false, timer;
    const failure = () => ({outcome: sent || expectedHash ? 'uncertain' : 'no-write'});
    const deadline = new Promise((_,reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new Error()); },timeoutMs);
    });
    const bounded = request => Promise.race([request,deadline]);
    async function get(path) {
      controller.signal.throwIfAborted();
      const r = await bounded(fetch(root + path, {method:'GET', headers, redirect:'error', signal:controller.signal}));
      if (r.redirected || r.status !== 200 || r.headers.has('link')) throw new Error();
      const body = await bounded(boundedJson(r,'confluence'));
      if (!body || (body._links !== undefined && (!body._links || typeof body._links !== 'object' ||
          Array.isArray(body._links) || Object.hasOwn(body._links,'next')))) throw new Error();
      return body;
    }
    async function run() {
      if (!expectedHash && (!permission?.operation || !permission.targetType)) return failure();
      const parent = await get('pages/' + parent_page_id);
      if (parent.id !== parent_page_id || parent.spaceId !== space_id || parent.status !== 'current' ||
          new URL(parent._links.base).origin !== site) return failure();
      if (!expectedHash) {
        const allowed = await get('spaces/' + space_id + '/operations');
        if (!Array.isArray(allowed.operations) ||
            !allowed.operations.some(op => op?.operation === permission.operation && op.targetType === permission.targetType)) return failure();
      }
      const params = new URLSearchParams({'space-id':space_id, title, status:'current','body-format':'storage'});
      const {results} = await get('pages?' + params);
      if (!Array.isArray(results)) return failure();
      if (expectedHash) {
        const page = results[0];
        if (results.length !== 1 || !matches(page,title) || typeof page.body?.storage?.value !== 'string' ||
            createHash('sha256').update(page.body.storage.value).digest('hex') !== expectedHash) return failure();
        return {outcome:'succeeded',page_id:page.id};
      }
      if (results.length || controller.signal.aborted || !await beforeDispatch()) return failure();
      const payload = {spaceId:space_id,parentId:parent_page_id,status:'current',title,body:{representation:'storage',value}};
      const options = {method:'POST',headers:{...headers,'Content-Type':'application/json'},redirect:'error',signal:controller.signal,
        duplex:'half',body:Readable.from([Buffer.from(JSON.stringify(payload))])};
      if (controller.signal.aborted || isLive() !== true) return failure();
      sent = true;
      const r = await bounded(fetch(root + 'pages',options));
      if (r.redirected || r.status !== 200) return failure();
      const page = await bounded(boundedJson(r,'confluence'));
      return matches(page,title) ? {outcome:'succeeded',page_id:page.id} : failure();
    }
    try {
      return await run();
    } catch { return failure(); }
    finally { clearTimeout(timer); controller.abort(); }
  }
  return {publish:(title,value,beforeDispatch,isLive) => perform(title,value,beforeDispatch,isLive),
    status:(title,hash) => perform(title,null,null,null,hash)};
}

module.exports = { createConfluenceWriter };
