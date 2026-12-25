'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { checkGeminiDestination } = require('./destination.js');
const { LOOKUP_LIMIT } = require('../lookup-endpoint.js');
const { boundedJson } = require('../sources/github-read.js');

const instructions = fs.readFileSync(path.join(__dirname, 'claude-lookup-system-prompt.txt'), 'utf8');
const MAX_OUTPUT = 1024;
const validTokens = (number) => Number.isSafeInteger(number) && number >= 0;
const plain = (value) => value && typeof value === 'object' &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));

async function geminiTurn(config, key, snapshot, { question, history, deadline, signal, lookup, onCost = () => {} },
  { redactor, env = process.env, fetcher = fetch, now = Date.now }) {
  const approvedModel = config.model;
  let cost = 0;
  let model = approvedModel;
  const fail = (message) => Object.assign(new Error(message), { cost, model });
  try { checkGeminiDestination(config, env); }
  catch (error) { throw fail(error.message); }
  if (!key) throw fail('destination-missing');
  if (signal.aborted) throw fail('aborted');
  if (deadline <= now()) throw fail('brain-timeout');
  const turnSignal = AbortSignal.any([signal, AbortSignal.timeout(Math.max(0, deadline - now()))]);
  const declarations = lookup.tools.map(({ name, description, inputSchema }) => ({
    name, description, parametersJsonSchema: inputSchema,
  }));
  const allowed = new Set(declarations.map(({ name }) => name));
  const contents = [{ role: 'user', parts: [{ text: JSON.stringify({
    snapshot: { untrusted: true, text: JSON.stringify(redactor.toModel(snapshot)) },
    question: { untrusted: true, text: redactor.toModel(question) },
    ...(history?.length ? { earlier_turns: { untrusted: true, text: JSON.stringify(redactor.toModel(history)) } } : {}),
  }) }] }];
  const seen = new Set();
  const destination = config.base_url + '/models/' + approvedModel + ':generateContent';
  const inputRate = config.input_usd_per_million / 1e6;
  const outputRate = config.output_usd_per_million / 1e6;

  function progress() {
    if (signal.aborted) throw fail('aborted');
    if (turnSignal.aborted || deadline <= now()) throw fail('brain-timeout');
  }

  for (let round = 0; round <= LOOKUP_LIMIT; round++) {
    progress();
    const offerTools = declarations.length > 0 && lookup.remaining() > 0 && round < LOOKUP_LIMIT;
    const generationConfig = { candidateCount: 1 };
    const body = { systemInstruction: { parts: [{ text: instructions }] }, contents, generationConfig,
      ...(offerTools && { tools: [{ functionDeclarations: declarations }] }) };
    const inputReserve = (Buffer.byteLength(JSON.stringify(body)) + 1024) * inputRate;
    const maxOutputTokens = Math.min(MAX_OUTPUT, Math.floor((lookup.budgetUsd - cost - inputReserve) / outputRate));
    if (maxOutputTokens < 16) throw fail('budget-exceeded');
    generationConfig.maxOutputTokens = maxOutputTokens;
    const serialized = JSON.stringify(body);
    const settledCost = cost;
    cost += inputReserve + maxOutputTokens * outputRate;
    onCost(cost);

    let result;
    try {
      result = await fetcher(destination, { method: 'POST', redirect: 'error', signal: turnSignal,
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' }, body: serialized });
      if (result.redirected || !result.ok) {
        await result.body?.cancel().catch(() => {});
        throw fail('provider-error');
      }
    } catch {
      progress();
      throw fail('provider-error');
    }
    let response;
    try { response = await boundedJson(result, 'gemini'); }
    catch (error) {
      progress();
      throw fail(error instanceof SyntaxError || error.message === 'gemini-body-too-large' ? 'brain-error' : 'provider-error');
    }
    const { usageMetadata: usage, candidates, modelVersion } = response ?? {};
    const noCandidate = candidates === undefined || (Array.isArray(candidates) && candidates.length === 0);
    const { promptTokenCount, candidatesTokenCount, thoughtsTokenCount = 0 } = usage ?? {};
    const answerTokens = noCandidate && candidatesTokenCount === undefined ? 0 : candidatesTokenCount;
    if (![promptTokenCount, answerTokens, thoughtsTokenCount].every(validTokens)) throw fail('brain-error');
    cost = settledCost + promptTokenCount * inputRate + (answerTokens + thoughtsTokenCount) * outputRate;
    onCost(cost);
    progress();
    if (cost > lookup.budgetUsd) throw fail('budget-exceeded');

    if (response?.promptFeedback?.blockReason !== undefined || !Array.isArray(candidates) || candidates.length !== 1)
      throw fail('brain-error');
    const { content, finishReason } = candidates[0] ?? {};
    if (finishReason !== 'STOP' || content?.role !== 'model' || !Array.isArray(content.parts) ||
        !content.parts.length || content.parts.length > 32 || Object.keys(content).some(key => !['role', 'parts'].includes(key)))
      throw fail('brain-error');
    if (!(modelVersion === approvedModel || (typeof modelVersion === 'string' &&
        modelVersion.startsWith(approvedModel) && /^-\d{3}$/.test(modelVersion.slice(approvedModel.length))))) {
      throw Object.assign(fail('brain-error'), { detail: 'model-version', model: approvedModel });
    }
    model = modelVersion;

    const calls = [], messages = [], replayText = [];
    for (const part of content.parts) {
      if (!plain(part)) throw fail('brain-error');
      const hasText = Object.hasOwn(part, 'text');
      const hasCall = Object.hasOwn(part, 'functionCall');
      if (hasText === hasCall || Object.keys(part).some(key => !['text', 'functionCall', 'thought', 'thoughtSignature'].includes(key)))
        throw fail('brain-error');
      const { text, thought, thoughtSignature, functionCall } = part;
      if (thought !== undefined && typeof thought !== 'boolean') throw fail('brain-error');
      if (thoughtSignature !== undefined && (typeof thoughtSignature !== 'string' || thoughtSignature.length > 65536 ||
          !/^[A-Za-z0-9+/_=-]+$/.test(thoughtSignature) || redactor.containsNormalisedSecret(thoughtSignature)))
        throw fail('brain-error');
      if (hasText) {
        if (typeof text !== 'string') throw fail('brain-error');
        replayText.push(text);
        if (!thought) messages.push(text);
        continue;
      }
      if (!offerTools || !plain(functionCall) || Object.keys(functionCall).some(key => !['name', 'args', 'id'].includes(key)))
        throw fail('brain-error');
      const { name, args = {}, id } = functionCall;
      if (!allowed.has(name) || !plain(args)) throw fail('brain-error');
      let safeArgs;
      try {
        const json = JSON.stringify(args);
        safeArgs = Buffer.byteLength(json) <= 8192 && redactor.toModel(json) === json && JSON.stringify(redactor.toModel(args)) === json;
      } catch { throw fail('brain-error'); }
      if (!safeArgs) throw fail('brain-error');
      if (id !== undefined) {
        if (typeof id !== 'string' || !/^[\w-]{1,160}$/.test(id) || seen.has(id) || redactor.toModel(id) !== id)
          throw fail('brain-error');
        seen.add(id);
      }
      calls.push({ name, args, id });
    }
    if (!calls.length) {
      const text = messages.join(' ').trim();
      if (!text) throw fail('brain-error');
      return { text: redactor.toModel(text), model, cost };
    }
    if (calls.length > lookup.remaining() || replayText.some(text => redactor.toModel(text) !== text)) throw fail('brain-error');
    const parts = [];
    for (const { name, args, id } of calls) {
      progress();
      let found;
      try { found = await lookup.call(name, args); }
      catch { found = { error: 'lookup-refused' }; }
      const response = redactor.toModel(plain(found) ? found : { result: found });
      parts.push({ functionResponse: { name, ...(id !== undefined && { id }), response } });
    }
    contents.push(content, { role: 'user', parts });
  }
  throw fail('brain-error');
}

module.exports = { geminiTurn };
