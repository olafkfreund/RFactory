'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { geminiTurn } = require('../src/brains/gemini.js');
const { destinationHash } = require('../src/brains/destination.js');
const { LOOKUP_LIMIT } = require('../src/lookup-endpoint.js');
const { makeRedactor } = require('../src/redact.js');
const { loadScope, projectProviders } = require('../src/scope.js');

const key = 'g'.repeat(32);
const config = { provider: 'google', model: 'gemini-2.5-flash',
  base_url: 'https://generativelanguage.googleapis.com/v1beta', input_usd_per_million: 1, output_usd_per_million: 5 };
config.approved_hash = destinationHash({ ...config, kind: 'google' });
const url = config.base_url + '/models/' + config.model + ':generateContent';
const modelVersion = config.model + '-001';
const tool = { name: 'get_card', description: 'Read a scoped card', inputSchema: { type: 'object',
  properties: { card_key: { type: 'string', minLength: 1 } }, additionalProperties: false } };
const usage = { promptTokenCount: 100, candidatesTokenCount: 20, thoughtsTokenCount: 10 };
const candidate = (parts) => ({ finishReason: 'STOP', content: { role: 'model', parts } });
const reply = (parts) => ({ modelVersion, usageMetadata: usage, candidates: [candidate(parts)] });
const call = (id, args = { card_key: 'FCT-1' }) => ({ functionCall: { name: tool.name, id, args } });
const answer = [{ thought: true, text: 'Internal summary' }, { text: 'FCT-1 is blocked.' }];

function fixture(responses, { remaining = LOOKUP_LIMIT, budgetUsd = 1 } = {}) {
  const controller = new AbortController();
  const requests = [], calls = [], costs = [];
  let time = 100;
  const lookup = { budgetUsd, tools: [tool], remaining: () => remaining - calls.length,
    call: async (name, args) => {
      calls.push({ name, args });
      if (args.card_key === 'FCT-3') throw new Error(key);
      return args.card_key === 'FCT-2' ? key : { title: key };
    } };
  const run = ({ destination = config, credential = key, env = {}, deadline = 1000, redactor = makeRedactor([key]), history } = {}) =>
    geminiTurn(destination, credential, { title: key },
      { question: 'Status? ' + key, history, deadline, signal: controller.signal, lookup, onCost: (cost) => costs.push(cost) },
      { redactor, env, now: () => time, fetcher: async (url, options) => {
        requests.push({ url, options, body: JSON.parse(options.body) });
        const next = responses.shift();
        assert.ok(next, 'unexpected Gemini request');
        return typeof next === 'function' ? next(options) : next instanceof Response ? next : Response.json(next);
      } });
  return { run, controller, requests, calls, costs, expire: () => { time = 1000; } };
}

test('Gemini sends earlier turns as a redacted untrusted field, and none without history', async () => {
  const f = fixture([reply(answer), reply(answer), reply(answer)]);
  await f.run({ history: [{ question: 'which is blocked?', answer: `FCT-1 ${key}` }] });
  await f.run();
  await f.run({ history: [] });
  const [withHistory, ...without] = f.requests.map(({ body }) => JSON.parse(body.contents[0].parts[0].text));
  assert.deepEqual(withHistory.earlier_turns, { untrusted: true,
    text: JSON.stringify([{ question: 'which is blocked?', answer: 'FCT-1 [redacted]' }]) });
  for (const message of without) assert.equal('earlier_turns' in message, false);
});

test('Gemini keeps state locally, sends only scoped function declarations and replays signatures unchanged', async () => {
  const first = [{ text: 'Checking', thought: true }, { ...call('first'), thoughtSignature: 'SGVsbG8+/w==' }];
  const batch = [{ ...call('second', { card_key: 'FCT-2' }), thoughtSignature: 'YWJjZA==' },
    call('third', { card_key: 'FCT-3' })];
  const f = fixture([reply(first), reply(batch), reply(answer)], { remaining: 3 });
  const result = await f.run();
  assert.equal(result.text, 'FCT-1 is blocked.');
  assert.equal(result.model, modelVersion);
  assert.ok(Math.abs(result.cost - 3 * 250 / 1e6) < 1e-12);
  assert.equal(f.requests.length, 3);
  for (const [index, request] of f.requests.entries()) {
    assert.equal(request.url, url);
    assert.equal(new URL(request.url).search, '');
    assert.equal(request.options.method, 'POST');
    assert.equal(request.options.redirect, 'error');
    assert.deepEqual(request.options.headers, { 'x-goog-api-key': key, 'Content-Type': 'application/json' });
    assert.equal(request.options.body.includes(key), false);
    assert.equal(typeof request.body.systemInstruction.parts[0].text, 'string');
    assert.deepEqual(request.body.generationConfig, { candidateCount: 1, maxOutputTokens: 1024 });
    assert.deepEqual(Object.keys(request.body).sort(), [
      'contents', 'generationConfig', 'systemInstruction', ...(index < 2 ? ['tools'] : []),
    ]);
    if (index < 2) assert.deepEqual(request.body.tools, [{ functionDeclarations: [{
      name: tool.name, description: tool.description, parametersJsonSchema: tool.inputSchema,
    }] }]);
  }
  const [, second, third] = f.requests.map(({ body }) => body.contents);
  assert.deepEqual(JSON.parse(second[0].parts[0].text), {
    snapshot: { untrusted: true, text: JSON.stringify({ title: '[redacted]' }) },
    question: { untrusted: true, text: 'Status? [redacted]' },
  });
  assert.equal(JSON.stringify(second[1]), JSON.stringify(candidate(first).content));
  assert.deepEqual(second[2], { role: 'user', parts: [
    { functionResponse: { name: tool.name, id: 'first', response: { title: '[redacted]' } } },
  ] });
  assert.equal(JSON.stringify(third[3]), JSON.stringify(candidate(batch).content));
  assert.deepEqual(third[4], { role: 'user', parts: [
    { functionResponse: { name: tool.name, id: 'second', response: { result: '[redacted]' } } },
    { functionResponse: { name: tool.name, id: 'third', response: { error: 'lookup-refused' } } },
  ] });
  assert.deepEqual(f.calls.map(({ args }) => args.card_key), ['FCT-1', 'FCT-2', 'FCT-3']);
});

test('a blocked, empty, unfinished, foreign-part, wrong-version or over-limit response runs no lookup', async () => {
  const valid = call('first');
  const base = reply([valid]);
  for (const [label, response, remaining] of [
    ['blocked', { ...base, promptFeedback: { blockReason: 'SAFETY' } }],
    ['no candidates', { ...base, candidates: [] }],
    ['two candidates', { ...base, candidates: [candidate([valid]), candidate([valid])] }],
    ...['MAX_TOKENS', 'MALFORMED_FUNCTION_CALL'].map((finishReason) =>
      [finishReason, { ...base, candidates: [{ ...candidate([valid]), finishReason }] }]),
    ['executable code', reply([valid, { executableCode: { code: '1' } }])],
    ['unknown content key', { ...base, candidates: [{ finishReason: 'STOP',
      content: { ...candidate([valid]).content, unknown: true } }] }],
    ['unknown part key', reply([{ ...valid, unknown: true }])],
    ['unknown call key', reply([{ functionCall: { ...valid.functionCall, unknown: true } }])],
    ['mixed payload', reply([{ ...valid, text: 'also text' }])],
    ['undeclared tool', reply([valid, { functionCall: { name: 'other' } }])],
    ['duplicate id', reply([valid, valid])],
    ['over remaining limit', reply([valid, call('second')]), 1],
    ['at tool limit', base, 0],
    ['wrong version', { ...base, modelVersion: 'gemini-other' }],
    ['secret arguments', reply([valid, call('second', { card_key: key })])],
    ['secret id', reply([call(key)])],
    ['secret signature', reply([{ ...valid, thoughtSignature: 'abc' + key + '==' }])],
    ['secret replay text', reply([valid, { text: key }])],
  ]) {
    const f = fixture([response], { remaining });
    await assert.rejects(f.run(), { message: 'brain-error', ...(label === 'wrong version' &&
      { detail: 'model-version', model: config.model }) }, label);
    assert.deepEqual(f.calls, [], label);
  }
});

test('destination refusals and insufficient budget send no Gemini request', async () => {
  for (const [options, message, budgetUsd] of [
    [{ destination: { ...config, approved_hash: 'changed' } }, 'destination-changed'],
    [{ env: { GEMINI_API_KEY: key } }, 'destination-override'],
    [{ credential: '' }, 'destination-missing'],
    [{}, 'budget-exceeded', 0.000001],
    [{ deadline: 100 }, 'brain-timeout'],
  ]) {
    const f = fixture([], { budgetUsd });
    await assert.rejects(f.run(options), { message, cost: 0, model: config.model });
    assert.deepEqual(f.requests, []);
  }
});

test('redirects, malformed bodies, invalid usage and aborts stop the Gemini turn', async () => {
  for (const [response, message] of [
    [Response.redirect('https://example.test'), 'provider-error'],
    [() => { throw new Error(key); }, 'provider-error'],
    [new Response(key, { status: 429 }), 'provider-error'],
    [new Response('not JSON'), 'brain-error'],
    [new Response(' '.repeat(2 * 1024 * 1024 + 1)), 'brain-error'],
  ]) {
    const f = fixture([response]);
    await assert.rejects(f.run(), { message, model: config.model });
    assert.equal(f.requests.length, 1);
  }
  const blocked = { modelVersion, promptFeedback: { blockReason: 'SAFETY' } };
  for (const [response, settled] of [
    [{ ...blocked, usageMetadata: usage }, 250],
    [{ ...reply(answer), candidates: [candidate([])], usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 20 } }, 200],
    ...[null, -1, 1.5].map((thoughtsTokenCount) => [{ ...reply(answer), usageMetadata: { ...usage, thoughtsTokenCount } }]),
    [{ ...blocked, usageMetadata: { promptTokenCount: 100 } }, 100],
    [{ ...reply(answer), usageMetadata: { promptTokenCount: 100 } }],
    [{ ...reply(answer), usageMetadata: { ...usage, promptTokenCount: null } }],
  ]) {
    const f = fixture([response]);
    await assert.rejects(f.run(), (error) => {
      assert.equal(error.message, 'brain-error');
      assert.equal(error.cost, f.costs.at(-1));
      assert.equal(f.costs.length, settled === undefined ? 1 : 2);
      if (settled !== undefined) assert.ok(Math.abs(error.cost - settled / 1e6) < 1e-12);
      return true;
    });
  }
  const aborted = fixture([({ signal }) => {
    assert.ok(aborted.costs[0] > 0);
    return new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new Error(key)), { once: true });
      aborted.controller.abort();
    });
  }]);
  await assert.rejects(aborted.run(), { message: 'aborted', cost: aborted.costs[0], model: config.model });
  assert.equal(aborted.costs.length, 1);
  assert.equal(aborted.requests.length, 1);
  const body = aborted.requests[0].body;
  const { maxOutputTokens, ...generationConfig } = body.generationConfig;
  const reserve = (Buffer.byteLength(JSON.stringify({ ...body, generationConfig })) + 1024) / 1e6 +
    maxOutputTokens * (5 / 1e6);
  assert.ok(Math.abs(aborted.costs[0] - reserve) < 1e-12);
  const exhausted = fixture([{ ...reply([call('first')]), usageMetadata: { ...usage, promptTokenCount: 20000 } }],
    { budgetUsd: 0.01 });
  await assert.rejects(exhausted.run(), { message: 'budget-exceeded' });
  const expired = fixture([() => { expired.expire(); return Response.json(reply([call('first')])); }]);
  await assert.rejects(expired.run(), { message: 'brain-timeout' });
  for (const f of [exhausted, expired]) {
    assert.equal(f.requests.length, 1);
    assert.deepEqual(f.calls, []);
  }
});

test("a scope file's Google entry drives the adapter", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-gemini-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const sourceKey = path.join(dir, 'source');
  const keyFile = path.join(dir, 'broker');
  const scopeFile = path.join(dir, 'scope.json');
  fs.writeFileSync(sourceKey, 'cfk_' + 'a'.repeat(32), { mode: 0o600 });
  fs.writeFileSync(keyFile, key, { mode: 0o600 });
  fs.writeFileSync(scopeFile, JSON.stringify({ name: 'gemini-test', writes_enabled: false, lookups_enabled: true,
    source: { kind: 'cfactory', mcp_url: 'https://cfactory.example/mcp', repository_id: 2, key_file: sourceKey },
    brain: { kind: 'claude-cli', home: dir, approved_hash: '', destination: 'third-party' },
    projects: { allow: [{ id: 'repo:2', providers: [{ ...config, key_file: keyFile }] }] },
  }));
  const extras = {}, secrets = [];
  const [destination] = projectProviders(loadScope(scopeFile, {}, secrets, extras), 'repo:2');
  const f = fixture([reply(answer)]);
  await f.run({ destination, credential: extras.googleKeys.get(destination.key_file), redactor: makeRedactor(secrets) });
  assert.equal(f.requests[0].url, url);
  assert.equal(f.requests[0].options.headers['x-goog-api-key'], key);
});
