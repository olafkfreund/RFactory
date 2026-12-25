'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadScope, resolveListen, projectProviders } = require('../src/scope.js');
const { destinationHash } = require('../src/brains/destination.js');
const { makeRedactor } = require('../src/redact.js');
const portraits = require('../../bot/avatars/manifest.json').portraits;

const key = `cfk_${'A'.repeat(16)}`;

function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-cfactory-scope-'));
  const file = path.join(dir, 'scope.json');
  const keyFile = path.join(dir, 'key');
  fs.writeFileSync(keyFile, `${key}\n`, { mode: 0o600 });
  const scope = {
    name: 'aifactory-demo',
    source: { kind: 'cfactory', mcp_url: 'https://cfactory.example/mcp', repository_id: 2, key_file: keyFile },
    brain: { kind: 'claude-cli', home: dir, approved_hash: '', destination: 'third-party' },
    writes_enabled: false,
  };
  const load = (secrets = [], env = {}, extras = {}) => {
    fs.writeFileSync(file, JSON.stringify(scope));
    return loadScope(file, env, secrets, extras);
  };
  return { scope, keyFile, load, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

test('loads CFactory and Claude CLI scope, collecting the key for redaction', () => {
  const f = fixture();
  try {
    const secrets = [];
    assert.deepEqual(f.load(secrets), f.scope);
    assert.deepEqual(secrets, [key]);
    assert.equal(JSON.stringify(f.scope).includes(key), false);
    assert.equal(makeRedactor(secrets).toModel(`card title ${key}`), 'card title [redacted]');
    f.scope.source.mcp_url = 'http://127.0.0.1:4180/mcp';
    f.scope.brain.approved_hash = 'a'.repeat(64);
    assert.deepEqual(f.load([]), f.scope);
  } finally { f.cleanup(); }
});

test('stage stop requires a boolean and a writable CFactory source', t => {
  const f = fixture();
  t.after(f.cleanup);
  const env = { RFACTORY_WRITES: 'on' };
  f.scope.stage_stop_enabled = 'true';
  assert.throws(() => f.load(), /^Error: stage-stop-enabled$/);
  f.scope.stage_stop_enabled = true;
  assert.throws(() => f.load(), /^Error: stage-stop-enabled$/);
  f.scope.writes_enabled = true;
  f.scope.source.write_key_file = f.keyFile;
  assert.equal(f.load([], env).stage_stop_enabled, true);
  f.scope.source.kind = 'github';
  assert.throws(() => f.load([], env), /^Error: stage-stop-enabled$/);
  f.scope.source.kind = 'linear';
  assert.throws(() => f.load([], env), /^Error: invalid-scope$/);
});

test('review attempts switch is a boolean for a CFactory source only', t => {
  const f = fixture();
  t.after(f.cleanup);
  f.scope.review_attempts_enabled = 'true';
  assert.throws(() => f.load(), /^Error: review-attempts-enabled$/);
  f.scope.review_attempts_enabled = true;
  assert.equal(f.load().review_attempts_enabled, true);
  f.scope.source.kind = 'github';
  assert.throws(() => f.load(), /^Error: review-attempts-enabled$/);
});

test('summary brain: switch mismatch, unsupported pair, key, URL credentials and hash mismatch are refused', t => {
  const f = fixture();
  t.after(f.cleanup);
  const on = { RFACTORY_SUMMARY_BRAIN: 'on' };
  const fails = (env, message) => assert.throws(() => f.load([], env), { message });
  fails(on, 'summary-brain-enabled-env');
  f.scope.summary_brain_enabled = false;
  fails({ RFACTORY_SUMMARY_BRAIN: '' }, 'summary-brain-enabled-env');
  assert.deepEqual(f.load([], { RFACTORY_SUMMARY_BRAIN: 'off' }), f.scope);
  f.scope.summary_brain_enabled = 'true';
  fails(on, 'summary-brain-enabled');
  f.scope.summary_brain_enabled = true;
  fails({}, 'summary-brain-enabled');

  const brain = { kind: 'ollama', base_url: 'http://localhost:11434/v1', model: 'demo/model:1', destination: 'rfactory-host' };
  brain.approved_hash = destinationHash(brain);
  f.scope.brain = brain;
  fails(on, 'invalid-summary-brain'); // CFactory source
  const id = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  for (const source of [
    { kind: 'github', owner: 'demo', repo: 'repo' },
    { kind: 'gitlab', project: 'demo/repo', token_file: f.keyFile },
    { kind: 'jira', project: 'DEMO', cloud_id: id, email: 'user@example.test', token_file: f.keyFile },
    { kind: 'linear', team_id: id, token_file: f.keyFile },
    { kind: 'local-git', repo_path: '/demo/repo' },
  ]) {
    f.scope.source = source;
    assert.deepEqual(f.load([], on), f.scope);
  }
  for (const override of [
    { kind: 'openai-compat' }, { api_key_env: '' }, { key_file: null }, { destination: 'third-party' },
    { model: 'invalid model' }, { model: 123 }, { model: 'a'.repeat(81) },
    ...['invalid', 'ftp://example.test', 'http://demo@example.test', 'https://:demo@example.test',
      'https://example.test/?x=1', 'https://example.test/#part', 'https://example.test/?', 'https://example.test/#']
      .map(base_url => ({ base_url })),
  ]) {
    f.scope.brain = { ...brain, ...override };
    f.scope.brain.approved_hash = destinationHash(f.scope.brain);
    fails(on, 'invalid-summary-brain');
  }
  f.scope.brain = { ...brain, base_url: 'https://example.test/v1', destination: 'other-machine' };
  fails(on, 'invalid-summary-brain');
  f.scope.brain.approved_hash = destinationHash(f.scope.brain);
  assert.deepEqual(f.load([], on), f.scope);
});

test('summary brain: remote kind needs a private key file', t => {
  const f = fixture(); t.after(f.cleanup);
  const on = { RFACTORY_SUMMARY_BRAIN: 'on' };
  const dir = path.dirname(f.keyFile);
  const put = (file, value, mode = 0o600) => { fs.writeFileSync(file, value); fs.chmodSync(file, mode); return file; };
  const brainKey = 'remote-key-0123456789';
  const sourceKey = 'source-token-0123456789';
  const keyFile = put(path.join(dir, 'brain-key'), `${brainKey}\n`);
  const source = { kind: 'gitlab', project: 'demo/repo', token_file: put(path.join(dir, 'token'), sourceKey) };
  const base = { kind: 'openai-compat', base_url: 'https://llm.example/v1', model: 'demo-model', destination: 'other-machine', key_file: keyFile };
  f.scope.source = source;
  f.scope.summary_brain_enabled = true;
  const load = (override = {}, secrets = [], extras = {}) => {
    f.scope.brain = { ...base, ...override };
    if (!Object.hasOwn(override, 'approved_hash')) f.scope.brain.approved_hash = destinationHash(f.scope.brain);
    return f.load(secrets, on, extras);
  };
  const secrets = [], extras = {};
  assert.deepEqual(load({}, secrets, extras), f.scope);
  assert.equal(extras.summaryKey, brainKey);
  assert.ok(secrets.includes(brainKey));
  const refused = (override, error, note) => assert.throws(() => load(override), { message: error }, note ?? JSON.stringify(override));
  const link = path.join(dir, 'link');
  fs.symlinkSync(keyFile, link);
  refused({ key_file: link }, 'summary-key-file');
  refused({ key_file: path.join(dir, 'missing') }, 'summary-key-file');
  refused({ key_file: put(path.join(dir, 'open'), brainKey, 0o644) }, 'summary-key-file-mode');
  refused({ key_file: dir }, 'summary-key-file-mode');
  refused({ key_file: put(path.join(dir, 'short'), 'short') }, 'invalid-summary-key');
  refused({ key_file: put(path.join(dir, 'spaced'), 'two words here') }, 'invalid-summary-key');
  refused({ key_file: put(path.join(dir, 'long'), 'k'.repeat(513)) }, 'invalid-summary-key');
  refused({ key_file: 'brain-key' }, 'invalid-summary-brain');
  refused({ key_file: undefined }, 'invalid-summary-brain');
  refused({ base_url: 'http://127.0.0.1:1/v1' }, 'invalid-summary-brain');
  refused({ api_key_env: 'KEY' }, 'invalid-summary-brain');
  refused({ kind: 'openai' }, 'invalid-summary-brain');
  refused({ key_file: put(path.join(dir, 'reused'), sourceKey) }, 'invalid-summary-brain');
  refused({ base_url: `https://llm.example/${sourceKey}` }, 'invalid-summary-brain');
  refused({ model: sourceKey }, 'invalid-summary-brain');
  refused({ model: brainKey }, 'invalid-summary-brain');
  refused({ approved_hash: 'a'.repeat(64) }, 'invalid-summary-brain');
  refused({ kind: 'ollama' }, 'invalid-summary-brain', 'ollama with key_file');
  f.scope.summary_brain_enabled = false;
  f.scope.brain = { ...base, key_file: path.join(dir, 'missing') };
  const off = {};
  assert.deepEqual(f.load([], {}, off), f.scope);
  assert.equal(off.summaryKey, undefined);
});

test('provider choices are project-specific, destination approved and backed by a private key file', (t) => {
  const f = fixture(); t.after(f.cleanup);
  const keyFile = path.join(path.dirname(f.keyFile), 'broker-openai');
  const credential = 'sk-' + 'k'.repeat(32);
  fs.writeFileSync(keyFile, credential, { mode: 0o600 });
  const openAi = { provider: 'openai', model: 'gpt-5-mini', base_url: 'https://api.openai.com/v1', key_file: keyFile,
    input_usd_per_million: 1, output_usd_per_million: 5 };
  openAi.approved_hash = destinationHash({ ...openAi, kind: 'openai' });
  const claude = { provider: 'anthropic', model: 'claude-sonnet-4-6' };
  claude.approved_hash = destinationHash({ kind: 'anthropic', base_url: 'https://api.anthropic.com', model: claude.model });
  f.scope.lookups_enabled = true;
  const entry = { id: 'repo:2', providers: [claude, openAi] };
  f.scope.projects = { allow: [entry, { id: 'repo:3' }] };
  const secrets = [], extras = {};
  const scope = f.load(secrets, {}, extras);
  assert.deepEqual(projectProviders(scope, 'repo:2'), [claude, openAi]);
  assert.deepEqual(projectProviders(scope, 'repo:3'), [{ provider: 'anthropic', model: 'default' }]);
  assert.deepEqual(secrets, [key, credential]);
  assert.equal(extras.openAiKeys.get(keyFile), credential);
  assert.equal(makeRedactor(secrets).toModel(credential), '[redacted]');

  for (const [providers, error] of [
    [[openAi, openAi], /invalid-providers/],
    [[{ ...openAi, key_file: 'relative' }], /invalid-providers/],
    [[{ ...openAi, model: 'another' }], /destination-changed/],
    [[{ ...openAi, base_url: 'https://wrong.example/v1' }], /destination-changed/],
    [[{ ...openAi, output_usd_per_million: 0 }], /invalid-providers/],
    [[{ ...claude, model: 'claude-other' }], /destination-changed/],
  ]) {
    entry.providers = providers;
    assert.throws(() => f.load(), error);
  }
  entry.providers = [claude, openAi];
  for (const name of ['OPENAI_API_KEY', 'OPENAI_BASE_URL', 'https_proxy', 'NODE_USE_ENV_PROXY']) {
    assert.throws(() => f.load([], { [name]: '' }), /destination-override/);
  }
  assert.throws(() => f.load([], { NODE_TLS_REJECT_UNAUTHORIZED: '0' }), /destination-override/);
  assert.deepEqual(f.load([], { NODE_EXTRA_CA_CERTS: '/etc/ssl/local.pem', NODE_TLS_REJECT_UNAUTHORIZED: '1' }), f.scope);
  fs.chmodSync(keyFile, 0o644);
  assert.throws(() => f.load(), /openai-key-file-mode/);
});

test('a project approves a Gemini destination with a broker key and refuses changed or overridden ones', (t) => {
  const f = fixture(); t.after(f.cleanup);
  const keyFile = f.keyFile + '-google';
  const credential = 'g'.repeat(32);
  fs.writeFileSync(keyFile, credential, { mode: 0o600 });
  const approve = (config) => ({ ...config, approved_hash: destinationHash({ ...config, kind: config.provider }) });
  const gemini = approve({ provider: 'google', model: 'gemini-2.5-flash',
    base_url: 'https://generativelanguage.googleapis.com/v1beta', key_file: keyFile,
    input_usd_per_million: 1, output_usd_per_million: 5 });
  const primary = { id: 'repo:2', providers: [gemini] };
  const secondary = { id: 'repo:3', providers: [gemini] };
  f.scope.lookups_enabled = true;
  f.scope.projects = { allow: [primary] };

  const secrets = [], extras = {};
  assert.deepEqual(projectProviders(f.load(secrets, { OPENAI_API_KEY: '' }, extras), primary.id), [gemini]);
  assert.equal(extras.googleKeys.get(keyFile), credential);
  assert.equal(makeRedactor(secrets).toModel(`credential ${credential}`), 'credential [redacted]');

  for (const [providers, message] of [
    [[gemini, gemini], 'invalid-providers'],
    [[{ ...gemini, key_file: 'relative' }], 'invalid-providers'],
    [[{ ...gemini, output_usd_per_million: 0 }], 'invalid-providers'],
    [[{ ...gemini, model: 'gemini-2.5-pro' }], 'destination-changed'],
    [[approve({ ...gemini, base_url: 'https://wrong.example/v1beta' })], 'destination-changed'],
    ...['gemini-a..b', 'gemini-a/b', 'gpt-5-mini', 'gemini-' + 'a'.repeat(74)].map((model) =>
      [[approve({ ...gemini, model })], 'destination-changed']),
  ]) {
    primary.providers = providers;
    assert.throws(() => f.load(), { message });
  }
  primary.providers = [gemini];
  for (const name of ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_GENAI_USE_VERTEXAI', 'GOOGLE_GEMINI_BASE_URL',
    'HTTP_PROXY', 'https_proxy', 'ALL_PROXY', 'NODE_USE_ENV_PROXY']) {
    assert.throws(() => f.load([], { [name]: '' }), { message: 'destination-override' });
  }
  assert.throws(() => f.load([], { NODE_TLS_REJECT_UNAUTHORIZED: '0' }), { message: 'destination-override' });

  fs.chmodSync(keyFile, 0o644);
  assert.throws(() => f.load(), { message: 'google-key-file-mode' });
  fs.chmodSync(keyFile, 0o600);
  fs.writeFileSync(keyFile, 'g'.repeat(5));
  assert.throws(() => f.load(), { message: 'invalid-google-key' });

  const shared = 'sk-' + 's'.repeat(32);
  fs.writeFileSync(keyFile, shared);
  const openAi = approve({ ...gemini, provider: 'openai', model: 'gpt-5-mini', base_url: 'https://api.openai.com/v1' });
  for (const providers of [[openAi, gemini], [gemini, openAi]]) {
    primary.providers = providers;
    assert.throws(() => f.load(), { message: 'invalid-providers' });
  }
  const linkedFile = keyFile + '-link';
  fs.symlinkSync(keyFile, linkedFile);
  primary.providers = [openAi];
  secondary.providers = [{ ...gemini, key_file: linkedFile }];
  for (const allow of [[primary, secondary], [secondary, primary]]) {
    f.scope.projects.allow = allow;
    assert.throws(() => f.load(), { message: 'invalid-providers' });
  }
  f.scope.projects.allow = [primary, secondary];
  primary.providers = secondary.providers = [gemini];
  const sharedExtras = {};
  assert.deepEqual(f.load([], {}, sharedExtras), f.scope);
  assert.equal(sharedExtras.googleKeys.get(keyFile), shared);

  f.scope.projects.allow = [primary];
  const sourceLink = f.keyFile + '-link';
  fs.symlinkSync(f.keyFile, sourceLink);
  for (const key_file of [f.keyFile, sourceLink]) {
    primary.providers = [{ ...gemini, key_file }];
    assert.throws(() => f.load(), { message: 'provider-credential-reuse' });
  }

  primary.providers = [{ provider: 'anthropic', model: 'default' }, openAi];
  const openAiExtras = {};
  assert.deepEqual(f.load([], { GEMINI_API_KEY: '' }, openAiExtras), f.scope);
  assert.equal(Object.hasOwn(openAiExtras, 'googleKeys'), false);
});

test('avatar accepts anchored ids, non-empty choices and random, and rejects invalid values', () => {
  const f = fixture();
  try {
    for (const avatar of ['m04', 'f20', ['m04', 'f20'], 'random']) {
      f.scope.avatar = avatar;
      assert.deepEqual(f.load().avatar, avatar);
    }
    for (const avatar of ['missing', [], ['m04', 'missing'], null, 42, {}, ['random']]) {
      f.scope.avatar = avatar;
      assert.throws(() => f.load(), /invalid-avatar/);
    }
    const anchors = portraits.m04.anchors;
    try {
      portraits.m04.anchors = null;
      f.scope.avatar = 'm04';
      assert.throws(() => f.load(), /invalid-avatar/);
    } finally { portraits.m04.anchors = anchors; }
    delete f.scope.avatar;
    assert.equal(Object.hasOwn(f.load(), 'avatar'), false);
  } finally { f.cleanup(); }
});

test('rejects non-local HTTP, malformed CFactory and Claude CLI fields', () => {
  const f = fixture();
  try {
    for (const [field, value] of [
      ['mcp_url', 'http://cfactory.example/mcp'],
      ['mcp_url', 'http://localhost/mcp'],
      ['repository_id', '2'],
      ['key_file', 'relative/key'],
    ]) {
      const previous = f.scope.source[field];
      f.scope.source[field] = value;
      assert.throws(() => f.load(), /invalid-scope/);
      f.scope.source[field] = previous;
    }
    for (const [field, value] of [['home', 'relative/home'], ['approved_hash', 'bad']]) {
      const previous = f.scope.brain[field];
      f.scope.brain[field] = value;
      assert.throws(() => f.load(), /invalid-scope/);
      f.scope.brain[field] = previous;
    }
  } finally { f.cleanup(); }
});

test('rejects a pasted CFactory key anywhere in the scope', () => {
  const f = fixture();
  try {
    for (const place of [f.scope, f.scope.source, f.scope.brain]) {
      place.extra = `pasted ${key}`;
      assert.throws(() => f.load(), /scope-credential/);
      delete place.extra;
    }
  } finally { f.cleanup(); }
});

test('rejects readable key files and malformed keys', () => {
  const f = fixture();
  try {
    for (const mode of [0o644, 0o620, 0o602]) {
      fs.chmodSync(f.keyFile, mode);
      assert.throws(() => f.load(), /key-file-mode/);
    }
    fs.chmodSync(f.keyFile, 0o600);
    assert.deepEqual(f.load(), f.scope);
    fs.writeFileSync(f.keyFile, 'cfk_short\n');
    assert.throws(() => f.load(), /invalid-key/);
  } finally { f.cleanup(); }
});

test('write-enabled scope requires both switches and a write key file', () => {
  const f = fixture();
  try {
    f.scope.writes_enabled = true;
    assert.throws(() => f.load(), /writes-enabled/);
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'off' }), /writes-enabled/);
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /invalid-scope/);
    f.scope.source.write_key_file = 'relative/write-key';
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /invalid-scope/);
    f.scope.source.write_key_file = path.join(path.dirname(f.keyFile), 'missing-write-key');
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /ENOENT/);
  } finally { f.cleanup(); }
});

test('write key must be a 600-mode file and loadScope never opens it', () => {
  const f = fixture();
  const readFileSync = fs.readFileSync;
  try {
    const writeFile = path.join(path.dirname(f.keyFile), 'write-key');
    f.scope.writes_enabled = true;
    f.scope.source.write_key_file = writeFile;
    fs.writeFileSync(writeFile, 'not a key', { mode: 0o600 });
    for (const mode of [0o644, 0o400, 0o700]) {
      fs.chmodSync(writeFile, mode);
      assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /write-key-file-mode/);
    }
    fs.chmodSync(writeFile, 0o600);
    fs.readFileSync = (file, ...args) => {
      if (file === writeFile) throw new Error('write key was opened');
      return readFileSync(file, ...args);
    };
    assert.deepEqual(f.load([], { RFACTORY_WRITES: 'on' }), f.scope);
  } finally {
    fs.readFileSync = readFileSync;
    f.cleanup();
  }
});

test('write key settings are ignored when writes are disabled', () => {
  const f = fixture();
  try {
    f.scope.source.write_key_file = path.join(path.dirname(f.keyFile), 'missing-write-key');
    assert.deepEqual(f.load(), f.scope);
    assert.deepEqual(f.load([], { RFACTORY_WRITES: 'off' }), f.scope);
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /writes-enabled-env/);
  } finally { f.cleanup(); }
});

test('shares_enabled needs both switches and the env alone cannot turn shares on', () => {
  const f = fixture();
  try {
    assert.deepEqual(f.load([], { RFACTORY_SHARES: 'off' }), f.scope); // absent means off
    assert.throws(() => f.load([], { RFACTORY_SHARES: 'on' }), /shares-enabled-env/);
    f.scope.shares_enabled = true;
    assert.throws(() => f.load(), /shares-enabled/);
    assert.throws(() => f.load([], { RFACTORY_SHARES: 'off' }), /shares-enabled/);
    assert.deepEqual(f.load([], { RFACTORY_SHARES: 'on' }), f.scope);
    f.scope.shares_enabled = false;
    assert.throws(() => f.load([], { RFACTORY_SHARES: 'on' }), /shares-enabled-env/);
    assert.deepEqual(f.load([], { RFACTORY_SHARES: 'off' }), f.scope);
    f.scope.shares_enabled = 'yes';
    assert.throws(() => f.load(), /shares-enabled/);
  } finally { f.cleanup(); }
});

test('investigations_enabled needs both switches and writes; the env alone cannot turn investigations on', () => {
  const f = fixture();
  try {
    assert.deepEqual(f.load([], { RFACTORY_INVESTIGATIONS: 'off' }), f.scope); // absent means off
    assert.throws(() => f.load([], { RFACTORY_INVESTIGATIONS: 'on' }), /investigations-enabled-env/);
    f.scope.investigations_enabled = true;
    assert.throws(() => f.load(), /investigations-enabled/);
    assert.throws(() => f.load([], { RFACTORY_INVESTIGATIONS: 'off' }), /investigations-enabled/);
    assert.throws(() => f.load([], { RFACTORY_INVESTIGATIONS: 'on' }), /investigations-need-writes/);
    f.scope.writes_enabled = true;
    f.scope.source.write_key_file = f.keyFile;
    assert.deepEqual(f.load([], { RFACTORY_WRITES: 'on', RFACTORY_INVESTIGATIONS: 'on' }), f.scope);
    f.scope.investigations_enabled = false;
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on', RFACTORY_INVESTIGATIONS: 'on' }), /investigations-enabled-env/);
    f.scope.investigations_enabled = 'yes';
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /investigations-enabled/);
  } finally { f.cleanup(); }
});

test('elevated_commands_enabled is a boolean that needs investigations', () => {
  const f = fixture();
  try {
    f.scope.elevated_commands_enabled = 'yes';
    assert.throws(() => f.load(), /elevated-commands-enabled/);
    f.scope.elevated_commands_enabled = false;
    assert.deepEqual(f.load(), f.scope);
    f.scope.elevated_commands_enabled = true;
    assert.throws(() => f.load(), /elevated-commands-need-investigations/);
    f.scope.investigations_enabled = true;
    f.scope.writes_enabled = true;
    f.scope.source.write_key_file = f.keyFile;
    assert.deepEqual(f.load([], { RFACTORY_WRITES: 'on', RFACTORY_INVESTIGATIONS: 'on' }), f.scope);
  } finally { f.cleanup(); }
});

test('elevated_builds_enabled needs both switches and writes; the env alone cannot turn elevated-builds on', () => {
  const f = fixture();
  try {
    assert.deepEqual(f.load([], { RFACTORY_ELEVATED_BUILDS: 'off' }), f.scope); // absent means off
    assert.deepEqual(f.load([], { RFACTORY_ELEVATED_BUILDS: '' }), f.scope);
    assert.throws(() => f.load([], { RFACTORY_ELEVATED_BUILDS: 'on' }), /elevated-builds-enabled-env/);
    f.scope.elevated_builds_enabled = true;
    assert.throws(() => f.load(), /elevated-builds-enabled/);
    assert.throws(() => f.load([], { RFACTORY_ELEVATED_BUILDS: 'off' }), /elevated-builds-enabled/);
    assert.throws(() => f.load([], { RFACTORY_ELEVATED_BUILDS: 'on' }), /elevated-builds-need-writes/);
    f.scope.writes_enabled = true;
    f.scope.source.write_key_file = f.keyFile;
    assert.deepEqual(f.load([], { RFACTORY_WRITES: 'on', RFACTORY_ELEVATED_BUILDS: 'on' }), f.scope);
    f.scope.elevated_builds_enabled = false;
    assert.deepEqual(f.load([], { RFACTORY_WRITES: 'on', RFACTORY_ELEVATED_BUILDS: '' }), f.scope);
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on', RFACTORY_ELEVATED_BUILDS: 'on' }), /elevated-builds-enabled-env/);
    f.scope.elevated_builds_enabled = 'yes';
    assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /elevated-builds-enabled/);
  } finally { f.cleanup(); }
});

test('notes_enabled needs the env and a Claude brain; the env alone cannot turn notes on', () => {
  const f = fixture();
  try {
    assert.deepEqual(f.load([], { RFACTORY_NOTES: 'off' }), f.scope); // absent means off
    assert.throws(() => f.load([], { RFACTORY_NOTES: 'on' }), /notes-enabled-env/);
    f.scope.notes_enabled = true;
    assert.throws(() => f.load(), /notes-enabled/);
    assert.throws(() => f.load([], { RFACTORY_NOTES: 'off' }), /notes-enabled/);
    assert.deepEqual(f.load([], { RFACTORY_NOTES: 'on' }), f.scope); // no writes needed
    f.scope.brain.kind = 'openai-compat';
    assert.throws(() => f.load([], { RFACTORY_NOTES: 'on' }), /notes-need-claude-brain/);
    f.scope.notes_enabled = false;
    assert.throws(() => f.load([], { RFACTORY_NOTES: 'on' }), /notes-enabled-env/);
    f.scope.notes_enabled = 'yes';
    assert.throws(() => f.load(), /notes-enabled/);
  } finally { f.cleanup(); }
});

test('listen and language are validated', () => {
  const f = fixture();
  try {
    assert.deepEqual(f.load(), f.scope); // both optional
    for (const listen of ['auto', 'platform', 'audio']) { f.scope.listen = listen; assert.deepEqual(f.load(), f.scope); }
    f.scope.listen = 'both';
    assert.throws(() => f.load(), /invalid-listen/);
    delete f.scope.listen;
    for (const language of ['en', 'en-GB', 'yue', 'de-CH']) { f.scope.language = language; assert.deepEqual(f.load(), f.scope); }
    for (const language of ['xx', '', 'tlh-US', 5]) { f.scope.language = language; assert.throws(() => f.load(), /unsupported-language/); }
  } finally { f.cleanup(); }
});

test('resolveListen follows the platform and whether transcription is configured', () => {
  for (const platform of ['meet', 'teams', 'zoom', 'slack']) {
    const audioWhenAuto = platform === 'meet' ? 'platform' : 'audio';
    assert.equal(resolveListen({ platform, sttConfigured: true }), audioWhenAuto); // listen defaults to auto
    assert.equal(resolveListen({ listen: 'auto', platform, sttConfigured: true }), audioWhenAuto);
    assert.equal(resolveListen({ listen: 'auto', platform, sttConfigured: false }), 'platform');
    assert.equal(resolveListen({ listen: 'platform', platform, sttConfigured: true }), 'platform');
    assert.equal(resolveListen({ listen: 'platform', platform, sttConfigured: false }), 'platform');
    assert.equal(resolveListen({ listen: 'audio', platform, sttConfigured: true }), 'audio');
    assert.throws(() => resolveListen({ listen: 'audio', platform, sttConfigured: false }), /stt-not-configured/);
  }
  assert.throws(() => resolveListen({ listen: 'x', platform: 'meet', sttConfigured: true }), /invalid-listen/);
});

test('lookup fields: defaults untouched, booleans and budget range checked', () => {
  const f = fixture();
  try {
    assert.equal(Object.hasOwn(f.load(), 'lookups_enabled'), false);
    for (const value of [0.1, 2, 20]) {
      Object.assign(f.scope, { lookups_enabled: true, lookup_budget_usd: value });
      assert.deepEqual(f.load(), f.scope);
    }
    for (const value of [0.09, 20.5, '2', null]) {
      f.scope.lookup_budget_usd = value;
      assert.throws(() => f.load(), /lookup-budget/);
    }
    delete f.scope.lookup_budget_usd;
    f.scope.lookups_enabled = 'true';
    assert.throws(() => f.load(), /lookups-enabled/);
  } finally { f.cleanup(); }
});

test('github_read: 600-mode token is read after the CFactory key, into extras and secrets', () => {
  const f = fixture();
  try {
    const tokenFile = path.join(path.dirname(f.keyFile), 'github-token');
    const token = 'read-only-token-value';
    fs.writeFileSync(tokenFile, `${token}\n`, { mode: 0o600 });
    const good = { owner: 'olaf', repo: 'demo.repo', token_file: tokenFile };
    f.scope.source.github_read = { ...good, token_file: `${tokenFile}-missing` };
    for (const off of [{}, { lookups_enabled: false }]) {
      Object.assign(f.scope, off);
      const secrets = [], extras = {};
      assert.deepEqual(f.load(secrets), f.scope); // off: a missing token mount must not stop start-up
      assert.deepEqual([secrets, extras], [[key], {}]);
    }
    f.scope.lookups_enabled = true;
    f.scope.source.github_read = good;
    const file = path.join(path.dirname(f.keyFile), 'scope.json');
    const secrets = [], extras = {};
    fs.writeFileSync(file, JSON.stringify(f.scope));
    loadScope(file, {}, secrets, extras);
    assert.deepEqual(secrets, [key, token]);
    assert.deepEqual(extras, { githubToken: token });
    for (const bad of [{ ...good, owner: 'a/b' }, { ...good, repo: '' }, { ...good, owner: '..' }, { ...good, repo: '.' }, { ...good, token_file: 'relative' }, null]) {
      f.scope.source.github_read = bad;
      assert.throws(() => f.load(), /invalid-scope/);
    }
    f.scope.source.github_read = good;
    fs.chmodSync(tokenFile, 0o400);
    assert.throws(() => f.load(), /github-token-file-mode/);
    fs.chmodSync(tokenFile, 0o600);
    fs.writeFileSync(tokenFile, 'short');
    assert.throws(() => f.load(), /invalid-github-token/);
    f.scope.source = { kind: 'github', owner: 'o', repo: 'r', github_read: good };
    assert.throws(() => f.load(), /invalid-scope/);
  } finally { f.cleanup(); }
});

test('GitHub token_file loads into secrets and extras after checking the file', () => {
  const f = fixture();
  const file = path.join(path.dirname(f.keyFile), 'scope.json');
  const tokenFile = path.join(path.dirname(f.keyFile), 'github-token');
  const token = 'synthetic-read-token';
  const load = (secrets = [], extras = {}) => {
    fs.writeFileSync(file, JSON.stringify(f.scope));
    return loadScope(file, {}, secrets, extras);
  };
  try {
    f.scope.source = { kind: 'github', owner: 'o', repo: 'r', token_file: tokenFile };
    fs.writeFileSync(tokenFile, `${token}\n`, { mode: 0o600 });
    const secrets = [], extras = {};
    assert.deepEqual(load(secrets, extras), f.scope);
    assert.deepEqual(secrets, [token]);
    assert.deepEqual(extras, { githubToken: token });

    f.scope.source.token_file = 'relative/token';
    assert.throws(() => load(), /invalid-scope/);
    f.scope.source.token_file = tokenFile;
    fs.chmodSync(tokenFile, 0o640);
    const readFileSync = fs.readFileSync;
    try {
      fs.readFileSync = (name, ...args) => {
        if (name === tokenFile) throw new Error('token read before mode check');
        return readFileSync(name, ...args);
      };
      assert.throws(() => load(), /github-token-file-mode/);
    } finally { fs.readFileSync = readFileSync; }
    f.scope.source.token_file = path.dirname(tokenFile);
    assert.throws(() => load(), /github-token-file-mode/);
    f.scope.source.token_file = tokenFile;
    fs.chmodSync(tokenFile, 0o600);
    for (const bad of ['1234567', 'token with space']) {
      fs.writeFileSync(tokenFile, bad);
      assert.throws(() => load(), /invalid-github-token/);
    }
    delete f.scope.source.token_file;
    const absentSecrets = [], absentExtras = {};
    assert.deepEqual(load(absentSecrets, absentExtras), f.scope);
    assert.deepEqual([absentSecrets, absentExtras], [[], {}]);
    f.scope.elevated_builds_enabled = true;
    assert.throws(() => load(), /invalid-scope/);
    delete f.scope.elevated_builds_enabled;
    f.scope.writes_enabled = true;
    fs.writeFileSync(file, JSON.stringify(f.scope));
    assert.throws(() => loadScope(file, { RFACTORY_WRITES: 'on' }), /invalid-scope/);
  } finally { f.cleanup(); }
});

test('Jira scope validates fields, reads a 0600 token and redacts both credential forms', () => {
  const f = fixture();
  const dir = path.dirname(f.keyFile);
  const file = path.join(dir, 'scope.json');
  const tokenFile = path.join(dir, 'jira-token');
  const token = 'synthetic-jira-read-token';
  const source = { kind: 'jira', cloud_id: '11111111-2222-3333-4444-555555555555', project: 'ABC',
    email: 'rfactory-reader@example.com', token_file: tokenFile, flagged_field: 'customfield_10021' };
  const scope = { name: 'team-abc', source, mapping: { status: { 'Waiting for customer': 'blocked' } },
    brain: { destination: 'rfactory-host' }, writes_enabled: false };
  const load = (config = scope, env = {}, secrets = [], extras = {}) => {
    fs.writeFileSync(file, JSON.stringify(config));
    return loadScope(file, env, secrets, extras);
  };
  const base64 = Buffer.from(source.email + ':' + token).toString('base64');
  const fails = (code, config, env) => assert.throws(() => load(config, env), { message: code });
  try {
    fs.writeFileSync(tokenFile, token + '\n', { mode: 0o600 });
    const secrets = [], extras = {};
    assert.deepEqual(load(scope, {}, secrets, extras), scope);
    assert.deepEqual(secrets, [token, base64]);
    assert.deepEqual(extras, { jiraToken: token });
    for (const value of [token, 'Authorization: Basic ' + base64]) {
      const safe = makeRedactor(secrets).toModel(value);
      assert.ok(!safe.includes(token) && !safe.includes(base64));
    }

    for (const [field, values] of Object.entries({
      cloud_id: ['not-a-uuid', 'AAAAAAAA-2222-3333-4444-555555555555'],
      project: ['abc', 'A', ['ABC']],
      email: ['name:extra@example.com', 'name@\nexample.com', 42],
      token_file: ['relative-token'],
      flagged_field: ['flagged'],
    })) {
      for (const value of values) fails('invalid-scope', { ...scope, source: { ...source, [field]: value } });
    }
    for (const mapping of [{ status: { Waiting: 'closed' } }, { status: [] }, { status: null }, 'bad']) {
      fails('invalid-scope', { ...scope, mapping });
    }

    const off = { ...scope };
    for (const flag of ['writes', 'lookups', 'shares', 'investigations', 'elevated_builds', 'notes']) {
      const field = flag + '_enabled';
      const enabled = { ...scope, [field]: true };
      fails('invalid-scope', enabled);
      fails('invalid-scope', enabled, { ['RFACTORY_' + flag.toUpperCase()]: 'on' });
      off[field] = false;
    }
    fails('invalid-scope', { ...scope, brain: f.scope.brain, notes_enabled: true }, { RFACTORY_NOTES: 'on' });
    assert.deepEqual(load(off), off);
    fails('invalid-projects', { ...scope, projects: { allow: [{ id: 'repo:2' }] } });

    fs.chmodSync(tokenFile, 0o640);
    fails('jira-token-file-mode');
    fails('jira-token-file-mode', { ...scope, source: { ...source, token_file: dir } });
    fails('jira-token-file', { ...scope, source: { ...source, token_file: tokenFile + '-missing' } });
    fs.chmodSync(tokenFile, 0o600);

    const replacement = tokenFile + '-replacement';
    fs.writeFileSync(replacement, 'synthetic-unvalidated-replacement', { mode: 0o644 });
    const fstatSync = fs.fstatSync;
    let checkedFd;
    try {
      fs.fstatSync = (fd) => {
        const stat = fstatSync(fd);
        checkedFd = fd;
        fs.renameSync(replacement, tokenFile);
        return stat;
      };
      const loaded = {};
      load(scope, {}, [], loaded);
      assert.deepEqual(loaded, { jiraToken: token });
    } finally { fs.fstatSync = fstatSync; }
    assert.throws(() => fstatSync(checkedFd), { code: 'EBADF' });
    fs.chmodSync(tokenFile, 0o600);

    for (const value of ['1234567', token + ' extra']) {
      fs.writeFileSync(tokenFile, value);
      fails('invalid-jira-token');
    }
    const readFileSync = fs.readFileSync;
    try {
      fs.readFileSync = (name, ...args) => {
        if (typeof name === 'number') {
          checkedFd = name;
          throw new Error(token);
        }
        return readFileSync(name, ...args);
      };
      fails('jira-token-file');
    } finally { fs.readFileSync = readFileSync; }
    assert.throws(() => fstatSync(checkedFd), { code: 'EBADF' });
  } finally { f.cleanup(); }
});

test('projects.allow: 1 to 50 unique project ids, nothing else', () => {
  const f = fixture();
  try {
    const id = '5d78d4b9-35f9-4445-92c1-78f3ff60a494';
    const many = (n) => Array.from({ length: n }, (_, i) => ({ id: `repo:${i}` }));
    for (const allow of [[{ id }], [{ id }, { id: 'repo:21' }], many(50)]) {
      f.scope.projects = { allow };
      assert.deepEqual(f.load(), f.scope);
    }
    const bad = [null, [], 'x', {}, { allow: {} }, { allow: [] }, { allow: many(51) }, { allow: [{ id }], extra: 1 },
      ...[null, id, {}, { id: 5 }, { id: [id] }, { id: '' }, { id: 'repo:' }, { id: 'repo:x' }, { id: 'aifactory-demo' },
        { id: id.toUpperCase() }, { id: id.slice(1) }, { id: `${id}0` }, { id: '-'.repeat(36) }, { id: '0'.repeat(36) }, { id: ' repo:1' }, { id, github_read: [] }]
        .map((entry) => ({ allow: [entry] })),
      { allow: [{ id }, { id }] }];
    for (const projects of bad) {
      f.scope.projects = projects;
      assert.throws(() => f.load(), /invalid-projects/, JSON.stringify(projects));
    }
    f.scope.projects = { allow: [{ id }] };
    f.scope.source = { kind: 'github', owner: 'o', repo: 'r' };
    assert.throws(() => f.load(), /invalid-projects/); // projects need a CFactory source
  } finally { f.cleanup(); }
});

test('projects.allow build_agents: a non-empty list of known agents, without needing elevated builds', () => {
  const f = fixture();
  try {
    const id = 'repo:2';
    for (const build_agents of [['claude'], ['codex', 'antigravity'], ['claude', 'codex', 'antigravity']]) {
      f.scope.projects = { allow: [{ id, build_agents }] };
      assert.deepEqual(f.load(), f.scope);
      f.scope.elevated_builds_enabled = false;
      assert.deepEqual(f.load(), f.scope);
      delete f.scope.elevated_builds_enabled;
    }
    for (const build_agents of [[], ['codex', 'codex'], ['gemini'], ['Codex'], ['toString'], [1], [['codex']], 'codex', {}, null]) {
      f.scope.projects = { allow: [{ id, build_agents }] };
      assert.throws(() => f.load(), /invalid-projects/, JSON.stringify({ build_agents }));
    }
  } finally { f.cleanup(); }
});

test('MCP write key scope is accepted', () => {
  const f = fixture();
  try {
    const dir = path.dirname(f.keyFile);
    const agentKey = 'rfk_' + 'w'.repeat(32);
    const keyFile = path.join(dir, 'writer');
    fs.writeFileSync(keyFile, agentKey, { mode: 0o600 });
    f.scope.projects = { allow: [{ id: 'repo:2' }] };
    f.scope.agents = [{ name: 'writer', scope: 'write', key_file: keyFile, projects: ['repo:2'] }];
    const file = path.join(dir, 'scope.json');
    fs.writeFileSync(file, JSON.stringify(f.scope));
    const secrets = [], extras = {};
    loadScope(file, { RFACTORY_AGENTS: 'on' }, secrets, extras);
    assert.deepEqual(extras.agents, [{ name: 'writer', scope: 'write', projects: ['repo:2'], key: agentKey }]);
    assert.ok(secrets.includes(agentKey));
  } finally { f.cleanup(); }
});

test('agents: C1 rules, switch and output', () => {
  const f = fixture();
  try {
    const dir = path.dirname(f.keyFile);
    const agentKey = 'rfk_' + 'a'.repeat(32);
    const keyPath = (n, text = agentKey, mode = 0o600) => {
      const p = path.join(dir, `agent-${n}`);
      fs.writeFileSync(p, `${text}\n`, { mode });
      fs.chmodSync(p, mode);
      return p;
    };
    const env = { RFACTORY_AGENTS: 'on' };
    f.scope.projects = { allow: [{ id: 'repo:2' }, { id: 'repo:3' }] };
    const entry = (over = {}) => ({ name: 'claude-code', scope: 'read', key_file: keyPath('claude-code'), projects: ['repo:2'], ...over });
    const fails = (agents, code, e = env) => { f.scope.agents = agents; assert.throws(() => f.load([], e), new RegExp(`^Error: ${code}$`), JSON.stringify(agents)); };

    f.scope.agents = [entry()];
    const secrets = []; const extras = {};
    fs.writeFileSync(path.join(dir, 'scope.json'), JSON.stringify(f.scope));
    const scope = loadScope(path.join(dir, 'scope.json'), env, secrets, extras);
    assert.deepEqual(scope.agents[0].projects, ['repo:2']);
    assert.deepEqual(extras.agents, [{ name: 'claude-code', scope: 'read', projects: ['repo:2'], key: agentKey }]);
    assert.deepEqual(secrets, [key, agentKey]);
    assert.ok(!('key' in scope.agents[0]));

    f.scope.agents = [entry({ meetings: true })];
    fs.writeFileSync(path.join(dir, 'scope.json'), JSON.stringify(f.scope));
    const opted = {};
    const optedScope = loadScope(path.join(dir, 'scope.json'), env, [], opted);
    assert.equal(opted.agents[0].meetings, true);
    assert.equal(optedScope.agents[0].meetings, true);
    assert.ok(!('key' in optedScope.agents[0]));
    f.scope.agents = [entry({ meetings: false })];
    fs.writeFileSync(path.join(dir, 'scope.json'), JSON.stringify(f.scope));
    const off = {};
    loadScope(path.join(dir, 'scope.json'), env, [], off);
    assert.ok(!('meetings' in off.agents[0])); // false adds nothing to the identity
    for (const meetings of ['yes', 1, null]) fails([entry({ meetings })], 'invalid-agents');
    fails([entry({ meetings: true, extra: 1 })], 'invalid-agents');
    f.scope.agents = [entry()];

    const second = keyPath('b', 'rfk_' + 'b'.repeat(32));
    assert.equal(f.load([], env).source.repository_id, 2);
    f.scope.agents = [entry(), entry({ name: 'b', key_file: second, projects: ['repo:3'] })];
    assert.equal(f.load([], env).agents.length, 2);

    for (const bad of [null, [], 'x', {}, Array.from({ length: 11 }, (_, i) => entry({ name: `a${i}` }))]) fails(bad, 'invalid-agents');
    fails([entry({ extra: 1 })], 'invalid-agents');
    fails([{ name: 'x', scope: 'read', key_file: keyPath('x'), projects: ['repo:2'], extra: 1 }].map(({ extra, ...o }) => { delete o.projects; return o; }), 'invalid-agents');
    for (const name of ['', 'A', 'a_b', 'a'.repeat(33), 5]) fails([entry({ name })], 'invalid-agents');
    fails([entry(), entry()], 'invalid-agents');
    fails([entry({ scope: 'admin' })], 'invalid-agents');
    for (const projects of [[], 'repo:2', ['repo:9'], ['repo:2', 'repo:2']]) fails([entry({ projects })], 'invalid-agents');
    fails([entry({ key_file: 'relative' })], 'invalid-agents');
    fails([entry({ key_file: keyPath('loose', agentKey, 0o644) })], 'agent-key-file-mode');
    fails([entry({ key_file: path.join(dir, 'missing-agent-key') })], 'agent-key-file-mode');
    fails([entry({ key_file: dir })], 'agent-key-file-mode');
    fails([entry({ key_file: keyPath('short', 'rfk_' + 'a'.repeat(31)) })], 'invalid-agent-key');
    fails([entry({ key_file: keyPath('cf', key) })], 'invalid-agent-key');
    fails([entry(), entry({ name: 'dup', key_file: keyPath('dup') })], 'invalid-agent-key');
    fails([entry()], 'agents-enabled', {});
    fails([entry()], 'agents-enabled', { RFACTORY_AGENTS: 'off' });

    delete f.scope.agents;
    assert.throws(() => f.load([], { RFACTORY_AGENTS: 'on' }), /agents-enabled-env/);
    assert.ok(f.load([], { RFACTORY_AGENTS: 'off' }));
    assert.ok(f.load([], {}));
    delete f.scope.projects;
    f.scope.agents = [entry()];
    assert.throws(() => f.load([], env), /invalid-agents/); // agents need projects
  } finally { f.cleanup(); }
});

test('projects.allow github_read: per-repository bindings, tokens after the key', () => {
  const f = fixture();
  try {
    const dir = path.dirname(f.keyFile);
    const tf = (n, text = `token-value-${n}`, mode = 0o600) => {
      const file = path.join(dir, `gh-${n}`);
      fs.writeFileSync(file, text, { mode });
      fs.chmodSync(file, mode);
      return file;
    };
    const bind = (n, extra = {}) => ({ repository_id: n, owner: 'olaf', repo: `r${n}`, token_file: tf(n), ...extra });
    const id = '5d78d4b9-35f9-4445-92c1-78f3ff60a494';
    f.scope.lookups_enabled = true;
    f.scope.projects = { allow: [{ id, github_read: [bind(1), bind(3)] }, { id: 'repo:21', github_read: [bind(21)] }, { id: 'repo:9' }] };
    const secrets = [], extras = {};
    fs.writeFileSync(path.join(dir, 'scope.json'), JSON.stringify(f.scope));
    loadScope(path.join(dir, 'scope.json'), {}, secrets, extras);
    assert.deepEqual(secrets, [key, 'token-value-1', 'token-value-3', 'token-value-21']);
    assert.deepEqual(extras, { githubTokens: { 1: 'token-value-1', 3: 'token-value-3', 21: 'token-value-21' } });
    f.scope.projects.allow = [{ github_read: [{ owner: 'olaf', repo: 'r1', repository_id: 1, token_file: tf(1) }], id }];
    assert.deepEqual(f.load(), f.scope);

    const bad = [
      [{ id, github_read: [bind(1)] }, { id: 'repo:5', github_read: [bind(1)] }], // repository twice
      [{ id, github_read: [bind(1), bind(1)] }],
      [{ id, github_read: [bind(2)] }], // the default repository, whose source.github_read is set
      [{ id: 'repo:4', github_read: [bind(5)] }], // repo:<n> entry for another repository
      [{ id, github_read: [] }], [{ id, github_read: Array.from({ length: 21 }, (_, i) => bind(100 + i)) }],
      [{ id, github_read: [bind(1, { extra: 1 })] }], [{ id, github_read: [bind(1, { repository_id: '1' })] }],
      [{ id, github_read: [bind(1, { owner: 'a/b' })] }], [{ id, github_read: [bind(1, { repo: '..' })] }],
      [{ id, github_read: [bind(1, { token_file: 'relative' })] }], [{ id, github_read: [{ repository_id: 1, owner: 'o', repo: 'r' }] }],
    ];
    f.scope.source.github_read = { owner: 'o', repo: 'r', token_file: tf('d') };
    for (const allow of bad) {
      f.scope.projects = { allow };
      assert.throws(() => f.load(), /invalid-projects/, JSON.stringify(allow));
    }
    delete f.scope.source.github_read;
    f.scope.projects = { allow: [{ id, github_read: [bind(2)] }] };
    assert.deepEqual(f.load(), f.scope); // without source.github_read the default repository may be bound here

    f.scope.projects = { allow: [{ id, github_read: [{ ...bind(1), token_file: tf(1, 'token-value-1', 0o644) }] }] };
    assert.throws(() => f.load(), /github-token-file-mode/);
    f.scope.projects = { allow: [{ id, github_read: [{ ...bind(1), token_file: tf(1, 'short') }] }] };
    assert.throws(() => f.load(), /invalid-github-token/);
    // lookups off: a missing token file still loads, and no token is read
    f.scope.lookups_enabled = false;
    f.scope.projects = { allow: [{ id, github_read: [{ ...bind(1), token_file: path.join(dir, 'missing') }] }] };
    const s2 = [], e2 = {};
    fs.writeFileSync(path.join(dir, 'scope.json'), JSON.stringify(f.scope));
    loadScope(path.join(dir, 'scope.json'), {}, s2, e2);
    assert.deepEqual([s2, e2], [[key], {}]);
  } finally { f.cleanup(); }
});

test('the README "Without the Factories" scope file loads', () => {
  const readme = fs.readFileSync(path.join(__dirname, '../../README.md'), 'utf8');
  const block = /## Without the Factories[\s\S]*?```json\n([\s\S]*?)\n```/.exec(readme)[1];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-readme-scope-'));
  try {
    const tokenFile = path.join(dir, 'github-token');
    fs.writeFileSync(tokenFile, 'synthetic-readme-token\n', { mode: 0o600 });
    const scope = JSON.parse(block);
    scope.source.token_file = tokenFile;
    const file = path.join(dir, 'scope.json');
    fs.writeFileSync(file, JSON.stringify(scope));
    const extras = {};
    assert.deepEqual(loadScope(file, {}, [], extras), scope);
    assert.equal(extras.githubToken, 'synthetic-readme-token');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the README Jira scope file loads', () => {
  const readme = fs.readFileSync(path.join(__dirname, '../../README.md'), 'utf8');
  const blocks = [...readme.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
  const scope = blocks.find((b) => b.source?.kind === 'jira');
  assert.ok(scope, 'expected a Jira JSON block in README.md');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-readme-jira-scope-'));
  try {
    const tokenFile = path.join(dir, 'jira-token');
    fs.writeFileSync(tokenFile, 'synthetic-jira-readme-token\n', { mode: 0o600 });
    scope.source.token_file = tokenFile;
    const file = path.join(dir, 'scope.json');
    fs.writeFileSync(file, JSON.stringify(scope));
    const extras = {};
    assert.deepEqual(loadScope(file, {}, [], extras), scope);
    assert.equal(extras.jiraToken, 'synthetic-jira-readme-token');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

for (const kind of ['gitlab', 'linear']) test('the README ' + kind + ' scope file loads', () => {
  const readme = fs.readFileSync(path.join(__dirname, '../../README.md'), 'utf8');
  const blocks = [...readme.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
  const scope = blocks.find((b) => b.source?.kind === kind);
  assert.ok(scope, 'expected a ' + kind + ' JSON block in README.md');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-readme-scope-'));
  try {
    const tokenFile = path.join(dir, 'token');
    fs.writeFileSync(tokenFile, 'synthetic-readme-token\n', { mode: 0o600 });
    scope.source.token_file = tokenFile;
    const file = path.join(dir, 'scope.json');
    fs.writeFileSync(file, JSON.stringify(scope));
    const extras = {};
    assert.deepEqual(loadScope(file, {}, [], extras), scope);
    assert.equal(extras[kind + 'Token'], 'synthetic-readme-token');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('Factory projects validate their Jira binding and keep credentials out of project data', () => {
  const f = fixture();
  const file = path.join(path.dirname(f.keyFile), 'scope.json');
  const tokenFile = path.join(path.dirname(f.keyFile), 'jira-token');
  const token = 'synthetic-project-read-token';
  const jira = { cloud_id: '11111111-2222-3333-4444-555555555555', projects: ['ABC', 'XYZ'],
    email: 'reader@example.com', token_file: tokenFile, mapping: { status: { Parked: 'blocked' } } };
  const project = { id: 'repo:2', jira_read: jira };
  try {
    f.scope.projects = { allow: [project, { id: 'repo:3' }] };
    assert.deepEqual(f.load(), f.scope); // disabled lookups do not require a token mount
    f.scope.lookups_enabled = true;
    fs.writeFileSync(tokenFile, token, { mode: 0o600 });
    fs.writeFileSync(file, JSON.stringify(f.scope));
    const extras = {}, secrets = [];
    const scope = loadScope(file, {}, secrets, extras);
    const encoded = Buffer.from(jira.email + ':' + token).toString('base64');
    assert.deepEqual(extras.jiraTokens, { 'repo:2': token });
    assert.deepEqual(secrets, [key, token, encoded]);
    assert.ok(!JSON.stringify(scope).includes(token));
    assert.equal(makeRedactor(secrets).toModel(token + ' ' + encoded), '[redacted] [redacted]');
    fs.chmodSync(tokenFile, 0o644);
    assert.throws(() => f.load(), /jira-token-file-mode/);
    for (const bad of [{ cloud_id: 'other' }, { projects: [] }, { projects: ['ABC', 'ABC'] }, { projects: ['A/B'] },
      { projects: 'ABC' }, { token_file: 'local' }, { mapping: { status: { Open: 'any' } } }, { token: 'inline' }]) {
      project.jira_read = { ...jira, ...bad };
      assert.throws(() => f.load(), /invalid-(scope|projects)/);
    }
  } finally { f.cleanup(); }
});

test('hearing_capture is an optional boolean on a project entry', (t) => {
  const f = fixture();
  t.after(f.cleanup);
  for (const value of [true, false]) {
    f.scope.projects = { allow: [{ id: 'repo:2', hearing_capture: value }] };
    assert.equal(f.load().projects.allow[0].hearing_capture, value);
  }
  for (const value of ['true', 1, null]) {
    f.scope.projects = { allow: [{ id: 'repo:2', hearing_capture: value }] };
    assert.throws(() => f.load(), { message: 'invalid-projects' });
  }
});

test('workspace grants are project-specific and require a canonical HTTPS origin', (t) => {
  const f = fixture();
  t.after(f.cleanup);
  f.scope.projects = { allow: [{ id: 'repo:2' }] };
  const good = { origin: 'https://factory.example', members: { 'repo:2': ['member@example.com'] } };
  f.scope.meeting_workspaces = good;
  assert.deepEqual(f.load().meeting_workspaces, good);
  for (const bad of [
    { ...good, origin: 'https://factory.example/redirect' },
    { ...good, members: { 'repo:3': ['member@example.com'] } },
    { ...good, members: { 'repo:2': ['MEMBER@example.com'] } },
    { ...good, members: { 'repo:2': ['member@example.com', 'member@example.com'] } },
  ]) {
    f.scope.meeting_workspaces = bad;
    assert.throws(() => f.load(), /invalid-meeting-workspaces/);
  }
});

test('card_shares_enabled is optional, boolean and requires both board switches', () => {
  const f = fixture();
  try {
    f.scope.card_shares_enabled = true;
    assert.throws(() => f.load(), /shares/);
    f.scope.shares_enabled = true;
    assert.throws(() => f.load(), /shares/);
    const env = { RFACTORY_SHARES: 'on' };
    for (const flag of [false, true]) {
      f.scope.card_shares_enabled = flag;
      assert.equal(f.load([], env).card_shares_enabled, flag);
    }
    f.scope.card_shares_enabled = 'on';
    assert.throws(() => f.load([], env), /card-shares/);
  } finally { f.cleanup(); }
});

function jiraWriteFixture(t) {
  const f = fixture(); t.after(f.cleanup);
  const dir = path.dirname(f.keyFile);
  const privateFile = (name, contents) => {
    const file = path.join(dir, name);
    fs.writeFileSync(file, contents + '\n', { mode: 0o600 });
    return file;
  };
  const token = 'synthetic-write-token';
  const email = 'writer@example.com';
  const pair = email + ':' + token;
  const read = { cloud_id: '11111111-2222-3333-4444-555555555555', projects: ['ABC', 'XYZ'],
    email: 'reader@example.com', token_file: privateFile('reader', 'synthetic-read-token') };
  const write = { project: 'ABC', issue_type_id: '10001', transition_id: '21', destination_status_id: '10002',
    token_file: privateFile('writer', pair) };
  const project = { id: 'repo:2', jira_read: read, jira_write: write };
  f.scope.projects = { allow: [project] };
  f.scope.source.write_key_file = privateFile('cf-writer', 'cfk_' + 'B'.repeat(24));
  f.scope.notes_enabled = f.scope.writes_enabled = true;
  const env = { RFACTORY_WRITES: 'on', RFACTORY_NOTES: 'on' };
  return { f, read, write, project, env, pair, token, email };
}

test('an enabled Jira write binding inherits its site and privately loads its own account', (t) => {
  const { f, read, write, env, pair, token, email } = jiraWriteFixture(t);
  const secrets = [], extras = {};
  const scope = f.load(secrets, env, extras);
  const { token_file, ...target } = write;
  assert.deepEqual(extras.jiraWriteBindings, { 'repo:2': { ...target, cloud_id: read.cloud_id, email, token } });
  assert.deepEqual(scope, f.scope);
  assert.equal(extras.jiraTokens, undefined);
  for (const value of [pair, token, Buffer.from(pair).toString('base64')]) {
    assert.equal(makeRedactor(secrets).toModel(value), '[redacted]');
    assert.ok(!JSON.stringify(scope).includes(value));
  }
});

test('Jira write scope checks its exact binding, gates and file-only credential source', (t) => {
  const { f, write, project, env } = jiraWriteFixture(t);
  for (const patch of [
    { project: 'FOREIGN' }, { issue_type_id: 0 }, { transition_id: '2.1' }, { destination_status_id: null },
    { cloud_id: 'elsewhere' }, { token: 'inline' }, { email: 'writer@example.com' }, { token_file: 'relative' },
  ]) {
    project.jira_write = { ...write, ...patch };
    assert.throws(() => f.load([], env), /invalid-projects|scope-credential/);
  }
  project.jira_write = write;
  const read = project.jira_read;
  delete project.jira_read;
  assert.throws(() => f.load([], env), /invalid-projects/);
  project.jira_read = read;
  assert.throws(() => f.load([], { ...env, ATLASSIAN_API_TOKEN: 'synthetic' }), /key-in-environment/);
  f.scope.notes_enabled = false;
  assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), /jira-write-needs-notes/);
  assert.throws(() => f.load([], {}), { message: 'writes-enabled' });
  f.scope.writes_enabled = false;
  assert.throws(() => f.load([], { RFACTORY_WRITES: 'on' }), { message: 'writes-enabled-env' });
  fs.unlinkSync(write.token_file);
  fs.unlinkSync(read.token_file);
  const secrets = [], extras = {};
  assert.deepEqual(f.load(secrets, {}, extras), f.scope);
  assert.deepEqual([secrets, extras], [[key], {}]);
});

test('Jira write credentials reject aliases, copied tokens, malformed pairs and unsafe files', (t) => {
  const { f, read, write, env, pair, email, token } = jiraWriteFixture(t);
  const writerFile = write.token_file;
  for (const other of [read.token_file, f.keyFile, f.scope.source.write_key_file]) {
    const alias = writerFile + '-alias';
    fs.linkSync(other, alias);
    write.token_file = alias;
    assert.throws(() => f.load([], env), { message: 'jira-token-file' });
    fs.unlinkSync(alias);
  }
  write.token_file = writerFile;
  for (const other of [read.token_file, f.keyFile, f.scope.source.write_key_file]) {
    fs.writeFileSync(writerFile, email + ':' + fs.readFileSync(other, 'utf8').trim());
    assert.throws(() => f.load([], env), { message: 'jira-write-credential-reuse' });
  }
  fs.writeFileSync(writerFile, read.email.toUpperCase() + ':' + token);
  assert.throws(() => f.load([], env), { message: 'jira-write-credential-reuse' });
  for (const contents of [token, email + ':', 'user:' + token, pair + ':extra', pair + '\n' + pair, pair + ' ']) {
    fs.writeFileSync(writerFile, contents);
    assert.throws(() => f.load([], env), { message: 'invalid-jira-write-credential' });
  }
  fs.chmodSync(writerFile, 0o640);
  assert.throws(() => f.load([], env), { message: 'jira-token-file-mode' });
  write.token_file = path.dirname(writerFile);
  assert.throws(() => f.load([], env), { message: 'jira-token-file-mode' });
});

for (const reuse of ['alias', 'token']) test('legacy GitHub credential reuse via ' + reuse, t => {
  const { f, write, token, env } = jiraWriteFixture(t);
  const file = write.token_file + '-github';
  if (reuse === 'alias') fs.linkSync(write.token_file, file);
  else fs.writeFileSync(file, token, { mode: 0o600 });
  f.scope.lookups_enabled = reuse === 'token';
  f.scope.source.github_read = { owner: 'org', repo: 'repo', token_file: file };
  assert.throws(() => f.load([], env), /jira-token-file|jira-write-credential-reuse/);
});

for (const reuse of ['account', 'file', 'token']) test('two Jira projects cannot share a write ' + reuse, t => {
  const { f, read, write, token, email, env } = jiraWriteFixture(t);
  const file = write.token_file + '-second';
  if (reuse === 'file') fs.linkSync(write.token_file, file);
  else fs.writeFileSync(file, (reuse === 'account' ? email.toUpperCase() : 'other@example.test') + ':' +
    (reuse === 'token' ? token : 'other-synthetic'), { mode: 0o600 });
  f.scope.projects.allow.push({ id: 'repo:3', jira_read: read, jira_write: { ...write, project: 'XYZ', token_file: file } });
  assert.throws(() => f.load([], env), /jira-write-credential-reuse|jira-token-file/);
});

for (const form of ['source', 'project']) {
  for (const reuse of ['alias', 'copied token']) test('dormant ' + form + ' GitHub credential rejects ' + reuse, t => {
    const { f, project, write, token, env } = jiraWriteFixture(t);
    const file = write.token_file + '-github';
    const read = { owner: 'org', repo: 'repo', token_file: file };
    if (form === 'source') f.scope.source.github_read = read;
    else project.github_read = [{ ...read, repository_id: 2 }];
    f.scope.lookups_enabled = false;
    assert.doesNotThrow(() => f.load([], env)); // absent dormant mount
    if (reuse === 'alias') fs.linkSync(write.token_file, file);
    else fs.writeFileSync(file, token, { mode: 0o600 });
    assert.throws(() => f.load([], env), /jira-token-file|jira-write-credential-reuse/);
  });
}

for (const reuse of ['account', 'file', 'token']) test('different Jira sites with the same key reject shared ' + reuse, t => {
  const { f, read, write, email, token, env } = jiraWriteFixture(t);
  const file = reuse === 'file' ? write.token_file : write.token_file + '-second';
  if (reuse !== 'file') fs.writeFileSync(file, (reuse === 'account' ? email : 'other@example.test') + ':' +
    (reuse === 'token' ? token : 'other-synthetic'), { mode: 0o600 });
  f.scope.projects.allow.push({ id: 'repo:3', jira_read: { ...read, cloud_id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee' },
    jira_write: { ...write, token_file: file } });
  assert.throws(() => f.load([], env), /jira-write-credential-reuse|jira-token-file/);
});

test('Jira writes start with the notes publication mount absent when publication is off', t => {
  const { f, env, token, write } = jiraWriteFixture(t);
  const file = write.token_file + '-publication';
  f.scope.source.notes_publication_key_file = file;
  const off = { ...env, RFACTORY_NOTES_PUBLICATION: 'off' };
  assert.doesNotThrow(() => f.load([], off));
  fs.writeFileSync(file, token, { mode: 0o600 });
  assert.throws(() => f.load([], off), { message: 'jira-write-credential-reuse' });
  for (const mode of ['on', 'drain']) {
    assert.throws(() => f.load([], { ...env, RFACTORY_NOTES_PUBLICATION: mode }), /jira-write-credential-reuse/);
  }
  fs.unlinkSync(file);
  fs.linkSync(write.token_file, file);
  assert.throws(() => f.load([], off), { message: 'jira-token-file' });
});

test('Jira writes start with a sibling read-only mount absent when lookups are off', t => {
  const { f, read, env, token, write } = jiraWriteFixture(t);
  const file = write.token_file + '-sibling';
  f.scope.projects.allow.push({ id: 'repo:3', jira_read: { ...read, token_file: file } });
  f.scope.lookups_enabled = false;
  assert.doesNotThrow(() => f.load([], env));
  fs.writeFileSync(file, token, { mode: 0o600 });
  assert.throws(() => f.load([], env), { message: 'jira-write-credential-reuse' });
  f.scope.lookups_enabled = true;
  assert.throws(() => f.load([], env), /jira-write-credential-reuse/);
  f.scope.lookups_enabled = false;
  fs.unlinkSync(file);
  fs.linkSync(write.token_file, file);
  assert.throws(() => f.load([], env), { message: 'jira-token-file' });
});

test('GitLab scope binds a project and registers its token only in secrets and extras', (t) => {
  const f = fixture();
  t.after(f.cleanup);
  const source = { kind: 'gitlab', project: 'group/project', token_file: f.keyFile };
  const token = 'synthetic-gitlab-token';
  fs.writeFileSync(f.keyFile, token + '\n');
  f.scope.source = source;
  const secrets = [], extras = {};
  assert.deepEqual(f.load(secrets, {}, extras), f.scope);
  assert.deepEqual(secrets, [token]);
  assert.deepEqual(extras, { gitlabToken: token });
  source.project = 'group/sub.group/project_2';
  source.status_label_prefix = 'status::';
  f.scope.mapping = { labels: { 'status::review': 'in_progress' } };
  assert.deepEqual(f.load(), f.scope);
  const fails = (message) => assert.throws(() => f.load(), { message });
  for (const project of ['group', '.', '../repo', 'group/..', 'a.git/b', 'a/b.atom', 'a//b', 'a/b%2fc',
    Array(21).fill('a').join('/'), 'a/' + 'b'.repeat(254), null]) {
    f.scope.source = { ...source, project };
    fails('invalid-scope');
  }
  for (const override of [{ base_url: 'https://example.org' }, { token: 'inline' }, { token_file: 'relative' },
    ...['', null, 'a'.repeat(41), 'status\n'].map((status_label_prefix) => ({ status_label_prefix }))]) {
    f.scope.source = { ...source, ...override };
    fails('invalid-scope');
  }
  f.scope.source = { ...source, token: 'glpat-' + 'a'.repeat(20) };
  fails('scope-credential');
  f.scope.source = source;
  for (const mapping of [null, [], { extra: {} }, { labels: null }, { labels: [] }, { labels: { foo: 'invalid' } }]) {
    f.scope.mapping = mapping;
    fails('invalid-scope');
  }
  delete f.scope.mapping;
  for (const field of ['writes_enabled', 'shares_enabled', 'lookups_enabled', 'notes_enabled', 'investigations_enabled']) {
    f.scope[field] = true;
    fails('invalid-scope');
    f.scope[field] = false;
    assert.deepEqual(f.load(), f.scope);
  }
  for (const [field, value, message] of [
    ['projects', { allow: [{ id: 'repo:1' }] }, 'invalid-projects'],
    ['agents', [], 'invalid-agents'],
    ['meeting_workspaces', { origin: 'https://factory.example', members: {} }, 'invalid-meeting-workspaces'],
  ]) {
    f.scope[field] = value;
    fails(message);
    delete f.scope[field];
  }
});

for (const kind of ['gitlab', 'linear']) test(kind + ' rejects missing, nonregular, incorrectly permissioned or malformed token files', (t) => {
  const f = fixture();
  t.after(f.cleanup);
  const source = f.scope.source = { kind, ...(kind === 'gitlab' ? { project: 'group/project' } : { team_id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee' }), token_file: f.keyFile };
  const fails = (message) => assert.throws(() => f.load(), { message });
  for (const mode of [0o640, 0o644, 0o4600]) {
    fs.chmodSync(f.keyFile, mode);
    fails(kind + '-token-file-mode');
  }
  fs.chmodSync(f.keyFile, 0o600);
  for (const content of ['1234567', 'whitespace inside']) {
    fs.writeFileSync(f.keyFile, content);
    fails('invalid-' + kind + '-token');
  }
  source.token_file = path.dirname(f.keyFile);
  fails(kind + '-token-file-mode');
  source.token_file = f.keyFile + '-fifo';
  fails(kind + '-token-file');
  require('node:child_process').execFileSync('mkfifo', ['-m', '600', source.token_file]);
  const open = fs.openSync;
  t.mock.method(fs, 'openSync', (file, flags, ...args) => {
    if (file === source.token_file && !(flags & fs.constants.O_NONBLOCK)) throw new Error('blocking FIFO open');
    return open(file, flags, ...args);
  });
  fails(kind + '-token-file-mode');
});

test('test watches require an enabled CFactory project scope', () => {
  const f = fixture();
  try {
    assert.equal(f.load().test_watch_enabled, undefined);
    f.scope.test_watch_enabled = false;
    assert.equal(f.load().test_watch_enabled, false);
    for (const value of [null, 1, 'true', true]) {
      f.scope.test_watch_enabled = value;
      assert.throws(() => f.load(), /test-watch-enabled/);
    }
    f.scope.projects = { allow: [{ id: 'repo:2' }] };
    f.scope.lookups_enabled = false;
    assert.deepEqual(f.load(), f.scope);
    f.scope.source.kind = 'github';
    assert.throws(() => f.load(), /test-watch-enabled/);
  } finally { f.cleanup(); }
});

test('Linear loads one UUID binding and registers only the private key', t => {
  const f = fixture();
  t.after(f.cleanup);
  const token = 'synthetic-linear-credential';
  const id = 'abcd1234-1111-2222-3333-444444444444';
  fs.writeFileSync(f.keyFile, token + '\n');
  for (const binding of [{ team_id: id }, { project_id: id }]) {
    f.scope.source = { kind: 'linear', token_file: f.keyFile, ...binding };
    const secrets = [], extras = {};
    assert.deepEqual(f.load(secrets, {}, extras), f.scope);
    assert.deepEqual(secrets, [token]);
    assert.deepEqual(extras, { linearToken: token });
    assert.equal(makeRedactor(secrets).toModel(token), '[redacted]');
  }
  for (const binding of [{}, { team_id: id, project_id: id }, { project_id: id.toUpperCase() },
    { team_id: id, project_id: null }, { team_id: id, token: token }, { project_id: id, token_file: 'relative' }]) {
    f.scope.source = { kind: 'linear', token_file: f.keyFile, ...binding };
    assert.throws(() => f.load(), /invalid-scope/);
  }
  f.scope.source = { kind: 'linear', team_id: id, token_file: f.keyFile };
  f.scope.source.token = 'lin_api_' + 'x'.repeat(32);
  assert.throws(() => f.load(), { message: 'scope-credential' });
  delete f.scope.source.token;
  for (const [field, value] of Object.entries({ mapping: null, projects: {}, agents: [], meeting_workspaces: {},
    writes_enabled: true, lookups_enabled: true, notes_enabled: true, investigations_enabled: true,
    shares_enabled: true, elevated_builds_enabled: true, test_watch_enabled: true })) {
    assert.throws(() => { f.scope[field] = value; f.load(); });
    delete f.scope[field];
    f.scope.writes_enabled = false;
  }
});

test('Confluence loads one isolated token, independently of repository publication', t => {
  const f = fixture(); t.after(f.cleanup);
  const token_file = path.join(path.dirname(f.keyFile), 'notes-token');
  const token = 'synthetic-notes-token';
  fs.writeFileSync(token_file, token, {mode: 0o600});
  const binding = {cloud_id: '00000000-0000-4000-8000-000000000001', site: 'https://example.atlassian.net',
    space_id: '21', parent_page_id: '34', approver_email: 'owner@example.org', token_file};
  f.scope.notes_enabled = true;
  f.scope.projects = {allow: [{id:'repo:2', confluence_notes: binding}]};
  const env = {RFACTORY_NOTES:'on', RFACTORY_CONFLUENCE_NOTES:'on'};
  const secrets = [], extras = {};
  f.load(secrets, env, extras);
  assert.equal(extras.confluenceToken, token);
  const pair = binding.approver_email + ':' + token;
  for (const value of [token, pair, Buffer.from(pair).toString('base64')]) assert.ok(secrets.includes(value));
  f.scope.projects.allow.push({id:'repo:3', confluence_notes: binding});
  assert.throws(() => f.load([], env));
  f.scope.projects.allow.pop();
  for (const [field, invalid] of [['cloud_id','../other'],['site','https://example.atlassian.net/path'],
    ['site','https://example.atlassian.net.evil.org'],['space_id',21],['parent_page_id','0'],
    ['parent_page_id','1'.repeat(21)],['approver_email','OWNER@example.org'],['approver_email','owner@example.org\n'],
    ['token_file','relative']]) {
    const original = binding[field];
    binding[field] = invalid;
    assert.throws(() => f.load([], env));
    binding[field] = original;
  }
  fs.chmodSync(token_file, 0o644);
  assert.throws(() => f.load([], env));
  fs.chmodSync(token_file, 0o600);
  const peer = token_file + '-peer';
  f.scope.source.notes_publication_key_file = peer;
  fs.linkSync(token_file, peer);
  assert.throws(() => f.load([], env));
  fs.unlinkSync(peer); fs.copyFileSync(token_file, peer);
  assert.throws(() => f.load([], env));
  for (const method of ['statSync','realpathSync','openSync','readFileSync']) {
    const original = fs[method];
    t.mock.method(fs, method, function(file, ...args) {
      assert.notEqual(file, token_file);
      return original.call(this, file, ...args);
    });
  }
  f.load([], {RFACTORY_NOTES:'on'});
  binding.token = token;
  assert.throws(() => f.load([], {RFACTORY_NOTES:'on'}));
});

for (const scenario of ['rotated GitHub value','source key hard link']) {
  test('Confluence token isolation rejects ' + scenario, t => {
    const f = fixture(); t.after(f.cleanup);
    const file = f.keyFile + '-confluence';
    f.scope.notes_enabled = true;
    f.scope.projects = {allow:[{id:'repo:2', confluence_notes:{
      ...require('./fixtures/confluence-notes-rest.json').binding, token_file:file}}]};
    const read = fs.readFileSync;
    if (scenario === 'rotated GitHub value') {
      const github = f.keyFile + '-github';
      fs.writeFileSync(github,'synthetic-old-token',{mode:0o600});
      fs.writeFileSync(file,'synthetic-old-token',{mode:0o600});
      f.scope.lookups_enabled = true;
      f.scope.source.github_read = {owner:'org',repo:'repo',token_file:github};
      t.mock.method(fs,'readFileSync',(...args) => {
        const value = read(...args);
        if (args[0] === github) fs.writeFileSync(github,'synthetic-new-token');
        return value;
      });
    } else {
      // The source reader trims whitespace; file identity must reject the alias before token parsing.
      fs.writeFileSync(f.keyFile, ' ' + key + '\r\n');
      fs.linkSync(f.keyFile,file);
    }
    assert.throws(() => f.load([], {RFACTORY_NOTES:'on',RFACTORY_CONFLUENCE_NOTES:'on'}), /credential-reuse|jira-token-file/);
  });
}

test('agreed items require paired opt-in, projects, notes and writes', t => {
  const { f, env } = jiraWriteFixture(t);
  const on = { ...env, RFACTORY_AGREED_ITEMS: 'on' };
  assert.throws(() => f.load([], on), /agreed-items-enabled-env/);
  f.scope.agreed_items_enabled = 'yes';
  assert.throws(() => f.load([], on), /agreed-items-enabled/);
  f.scope.agreed_items_enabled = true;
  assert.throws(() => f.load([], env), /agreed-items-enabled/);
  assert.deepEqual(f.load([], on), f.scope);
  for (const key of ['projects', 'notes_enabled', 'writes_enabled']) {
    const orig = f.scope[key];
    if (key === 'projects') delete f.scope[key];
    else f.scope[key] = false;
    assert.throws(() => f.load([], { ...on, ...(key === 'notes_enabled' ? { RFACTORY_NOTES: 'off' } :
      key === 'writes_enabled' ? { RFACTORY_WRITES: 'off' } : {}) }), /agreed-items-enabled/);
    f.scope[key] = orig;
  }
});

test('agreed card details are optional and require agreed items when enabled', t => {
  const { f, env } = jiraWriteFixture(t);
  f.scope.agreed_items_enabled = true;
  const on = { ...env, RFACTORY_AGREED_ITEMS: 'on' };
  assert.deepEqual(f.load([], on), f.scope);
  f.scope.agreed_card_details_enabled = false;
  assert.deepEqual(f.load([], on), f.scope);
  f.scope.agreed_card_details_enabled = true;
  assert.deepEqual(f.load([], on), f.scope);

  const error = { message: 'agreed-card-details-enabled' };
  f.scope.agreed_card_details_enabled = 'yes';
  assert.throws(() => f.load([], on), error);
  f.scope.agreed_card_details_enabled = true;
  f.scope.agreed_items_enabled = false;
  assert.throws(() => f.load([], env), error);
  delete f.scope.agreed_items_enabled;
  assert.throws(() => f.load([], env), error);
});

test('close PR evidence requires notes, writes, lookups, a CFactory source and github_read', t => {
  const f = fixture(); t.after(f.cleanup);
  const tokenFile = path.join(path.dirname(f.keyFile), 'github-token');
  fs.writeFileSync(tokenFile, 'read-only-token-value\n', { mode: 0o600 });
  Object.assign(f.scope, { notes_enabled: true, writes_enabled: true, lookups_enabled: true });
  f.scope.source.github_read = { owner: 'olaf', repo: 'demo', token_file: tokenFile };
  f.scope.source.write_key_file = path.join(path.dirname(f.keyFile), 'write-key');
  fs.writeFileSync(f.scope.source.write_key_file, 'cfk_syntheticwritekey0001\n', { mode: 0o600 });
  const env = { RFACTORY_NOTES: 'on', RFACTORY_WRITES: 'on' };
  const load = () => f.load([], { ...env, RFACTORY_NOTES: f.scope.notes_enabled ? 'on' : 'off',
    RFACTORY_WRITES: f.scope.writes_enabled ? 'on' : 'off' });
  const error = { message: 'close-pr-evidence-enabled' };
  for (const value of [false, true]) {
    f.scope.close_pr_evidence_enabled = value;
    assert.deepEqual(load(), f.scope);
  }
  f.scope.close_pr_evidence_enabled = 'yes';
  assert.throws(load, error);
  f.scope.close_pr_evidence_enabled = true;
  for (const [object, key, value] of [[f.scope, 'notes_enabled', false], [f.scope, 'writes_enabled', false],
    [f.scope, 'lookups_enabled', false], [f.scope.source, 'kind', 'github'], [f.scope.source, 'github_read', undefined]]) {
    const orig = object[key];
    if (value === undefined) delete object[key]; else object[key] = value;
    assert.throws(load, key === 'kind' ? /close-pr-evidence-enabled|invalid-scope/ : error, key);
    object[key] = orig;
  }
});

test('local Git binds one absolute clone path without opening it', t => {
  const f = fixture();
  t.after(f.cleanup);
  const source = { kind: 'local-git', repo_path: '/missing/clone' };
  f.scope.source = source;
  assert.deepEqual(f.load(), f.scope);
  for (const overrides of [
    ...['relative', '/', '/a/../b', '/a/', '/a:b', '/a\nb'].map(repo_path => ({ repo_path })),
    ...[0, -1, 366, null, 1.5, '7'].map(active_days => ({ active_days })),
    { token_file: f.keyFile }, { extra: false },
  ]) {
    f.scope.source = { ...source, ...overrides };
    assert.throws(() => f.load(), /invalid-scope/);
  }
  f.scope.source = source;
  for (const [field, value] of Object.entries({
    writes_enabled: true, lookups_enabled: true, shares_enabled: true, investigations_enabled: true,
    elevated_builds_enabled: true, notes_enabled: true, projects: {}, agents: [], meeting_workspaces: {},
    test_watch_enabled: true, mapping: {},
  })) {
    f.scope[field] = value;
    assert.throws(() => f.load());
    delete f.scope[field];
    f.scope.writes_enabled = false;
  }
});

test('the README local Git example loads without credentials and refuses a clone token', t => {
  const readme = fs.readFileSync(path.join(__dirname, '../../README.md'), 'utf8');
  const scope = [...readme.matchAll(/```json\n([\s\S]*?)\n```/g)]
    .map(m => JSON.parse(m[1])).find(b => b.source?.kind === 'local-git');
  assert.ok(scope, 'expected a local Git scope in README.md');
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'local-git-example-')));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  scope.source.repo_path = dir;
  const file = path.join(dir, 'scope.json');
  fs.writeFileSync(file, JSON.stringify(scope));
  const secrets = [], extras = {};
  assert.deepEqual(loadScope(file, {}, secrets, extras), scope);
  assert.deepEqual(secrets, []);
  assert.deepEqual(extras, {});
  scope.source.token_file = path.join(dir, 'absent');
  fs.writeFileSync(file, JSON.stringify(scope));
  assert.throws(() => loadScope(file, {}), { message: 'invalid-scope' });
});

function sourceWriteFixture(t, kind) {
  const f = fixture();
  t.after(f.cleanup);
  const dir = path.dirname(f.keyFile);
  const put = (file, value) => { fs.writeFileSync(path.join(dir, file), value + '\n', { mode: 0o600 }); return path.join(dir, file); };
  const read = `synthetic-${kind}-read-token`;
  const write = `synthetic-${kind}-write-token`;
  f.scope.source = { kind, ...(kind === 'gitlab' ? { project: 'demo/repo' } : { owner: 'demo', repo: 'repo' }),
    token_file: put('read', read), write_token_file: put('write', write), write_origin: 'https://standup.example',
    write_identities: { 'owner@example.com': kind === 'gitlab' ? 7 : 'octo-cat' } };
  f.scope.writes_enabled = true;
  return { ...f, dir, put, read, write };
}

for (const kind of ['github', 'gitlab']) {
  test(kind + ' standalone writes load their own credential and register it as a secret', (t) => {
    const f = sourceWriteFixture(t, kind);
    const secrets = [];
    const extras = {};
    f.load(secrets, { RFACTORY_WRITES: 'on' }, extras);
    assert.equal(extras.sourceWriteToken, f.write);
    assert.equal(extras[kind + 'Token'], f.read);
    assert.deepEqual(secrets, [f.read, f.write]);
    assert.ok(!makeRedactor(secrets).toModel('x ' + f.write + ' y').includes(f.write));
  });

  test(kind + ' standalone writes refuse incomplete, malformed or reused configuration', (t) => {
    const on = { RFACTORY_WRITES: 'on' };
    const bad = (change, message = /^Error: invalid-scope$/) => {
      const f = sourceWriteFixture(t, kind);
      change(f.scope.source, f);
      assert.throws(() => f.load([], on), message);
    };
    for (const field of ['write_token_file', 'write_origin', 'write_identities']) bad((s) => { delete s[field]; });
    bad((s) => { s.write_token_file = 'relative'; });
    bad((s) => { s.write_origin = 'https://standup.example/path'; });
    bad((s) => { s.write_origin = 'ftp://standup.example'; });
    bad((s) => { s.write_identities = {}; });
    bad((s) => { s.write_identities = { 'Owner@example.com': kind === 'gitlab' ? 7 : 'octo' }; });
    bad((s) => { s.write_identities = { 'owner@example.com': kind === 'gitlab' ? '7' : 'no/slash' }; });
    bad((s) => { s.write_identities = { 'owner@example.com': kind === 'gitlab' ? 0 : 7 }; });
    if (kind === 'github') {
      bad((s) => { s.repo = '..'; });
      // projects and agents are refused by their own CFactory-only checks; the other two by the write rule
      for (const [key, value, env, message] of [['projects', [], {}, 'invalid-projects'], ['agents', [], {}, 'invalid-agents'],
        ['investigations_enabled', true, { RFACTORY_INVESTIGATIONS: 'on' }, 'invalid-scope'],
        ['notes_enabled', true, { RFACTORY_NOTES: 'on' }, 'invalid-scope']]) {
        const f = sourceWriteFixture(t, kind);
        f.scope[key] = value;
        assert.throws(() => f.load([], { ...on, ...env }), new RegExp(`^Error: ${message}$`), key);
      }
    }
    bad((s) => fs.chmodSync(s.write_token_file, 0o640), new RegExp('^Error: ' + kind + '-write-token-file-mode$'));
    bad((s) => { s.write_token_file = s.token_file; }, /^Error: source-write-credential-reuse$/);
    bad((s, f) => { s.write_token_file = f.put('copy', f.read); }, /^Error: source-write-credential-reuse$/);
  });

  test(kind + ' standalone writes off never reads the write file', (t) => {
    const f = sourceWriteFixture(t, kind);
    f.scope.writes_enabled = false;
    f.scope.source.write_token_file = path.join(f.dir, 'missing');
    const extras = {};
    f.load([], {}, extras);
    assert.equal(extras.sourceWriteToken, undefined);
  });
}
