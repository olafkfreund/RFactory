'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { STATES } = require('./items.js');
const { makeRedactor } = require('./redact.js');
const { toWhisperLanguage } = require('./stt-languages.js');
const { checkOpenAiDestination, checkGeminiDestination, checkClaudeModel, destinationHash } = require('./brains/destination.js');
const portraits = require('../../bot/avatars/manifest.json').portraits;

const DESTINATIONS = new Set(['third-party', 'rfactory-host', 'other-machine']);
const STANDALONE_SOURCES = new Set(['jira', 'github', 'gitlab', 'linear', 'local-git']);
const LISTEN = new Set(['auto', 'platform', 'audio']);
const name = (v) => typeof v === 'string' && /^(?!\.{1,2}$)[\w.-]+$/.test(v);
const CLAUDE = Object.freeze({ provider: 'anthropic', model: 'default' });

function projectProviders(scope, projectId) {
  return scope?.projects?.allow.find((project) => project.id === projectId)?.providers ?? [CLAUDE];
}

function readProviderKey(file, provider, pattern) {
  let key, identity;
  try {
    const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
    try {
      const stat = fs.fstatSync(fd, { bigint: true });
      if (stat.isFile() && (stat.mode & 0o7777n) === 0o600n) {
        key = fs.readFileSync(fd, 'utf8').trim();
        identity = `${stat.dev}:${stat.ino}`;
      }
    } finally { fs.closeSync(fd); }
  } catch { throw new Error(`${provider}-key-file`); }
  if (key === undefined) throw new Error(`${provider}-key-file-mode`);
  if (!pattern.test(key)) throw new Error(`invalid-${provider}-key`);
  return { key, identity };
}

const remoteBrainShape = (brain) => {
  const url = URL.parse(brain.base_url);
  return typeof brain.key_file === 'string' && path.isAbsolute(brain.key_file) && !Object.hasOwn(brain, 'api_key_env') &&
    url?.protocol === 'https:' && !url.username && !url.password && !/[?#]/.test(url.href);
};

// The key of a remote highlight brain. `secrets` holds every source credential: the key must be none of
// them, and neither the URL nor the model may carry one.
function readSummaryKey(brain, secrets) {
  if (!remoteBrainShape(brain)) throw new Error('invalid-summary-brain');
  let key;
  try {
    const fd = fs.openSync(brain.key_file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK | fs.constants.O_NOFOLLOW);
    try {
      const stat = fs.fstatSync(fd);
      if (stat.isFile() && (stat.mode & 0o7777) === 0o600) key = fs.readFileSync(fd, 'utf8').trim();
    } finally { fs.closeSync(fd); }
  } catch { throw new Error('summary-key-file'); }
  if (key === undefined) throw new Error('summary-key-file-mode');
  if (!/^[\x21-\x7e]{8,512}$/.test(key)) throw new Error('invalid-summary-key');
  const redactor = makeRedactor([...secrets, key]);
  if (secrets.includes(key) || [brain.base_url, String(brain.model)].some((value) => redactor.toModel(value) !== value)) {
    throw new Error('invalid-summary-brain');
  }
  return key;
}

// auto: Meet keeps its captions, the other platforms use own transcription when it is configured.
function resolveListen({ listen = 'auto', platform, sttConfigured }) {
  if (!LISTEN.has(listen)) throw new Error('invalid-listen');
  if (listen === 'audio' && !sttConfigured) throw new Error('stt-not-configured');
  if (listen !== 'auto') return listen;
  return platform !== 'meet' && sttConfigured ? 'audio' : 'platform';
}

const plain = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

function linearBinding(source) {
  const team = Object.hasOwn(source, 'team_id');
  if (team === Object.hasOwn(source, 'project_id')) return null;
  const kind = team ? 'team' : 'project';
  const id = source[kind + '_id'];
  return typeof id === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ? { kind, id } : null;
}

function validGitlabProject(project) {
  if (typeof project !== 'string' || project.length > 255) return false;
  const segments = project.split('/');
  return segments.length >= 2 && segments.length <= 20 &&
    segments.every((segment) => name(segment) && !/\.(git|atom)$/.test(segment));
}

function validateLocalGit(source, mapping) {
  if (!plain(source) || source.kind !== 'local-git' || mapping !== undefined ||
      Object.keys(source).some(key => !['kind', 'repo_path', 'active_days'].includes(key))) throw new Error('invalid-scope');
  const { repo_path, active_days } = source;
  if (typeof repo_path !== 'string' || !path.isAbsolute(repo_path) || path.resolve(repo_path) !== repo_path ||
      repo_path === path.parse(repo_path).root || repo_path.includes(path.delimiter) || /\p{Cc}/u.test(repo_path) ||
      (Object.hasOwn(source, 'active_days') && !(Number.isSafeInteger(active_days) && active_days >= 1 && active_days <= 365))) {
    throw new Error('invalid-scope');
  }
}

const WRITE_KEYS = ['write_token_file', 'write_origin', 'write_identities'];

// #208: standalone writes use their own credential. Returns the token; only called when writes are on.
function loadSourceWrite(scope) {
  const { source } = scope;
  const { kind, token_file, write_token_file, write_origin, write_identities } = source;
  const identity = kind === 'gitlab' ? (v) => Number.isSafeInteger(v) && v > 0
    : (v) => typeof v === 'string' && /^[A-Za-z0-9-]{1,39}$/.test(v);
  const origin = typeof write_origin === 'string' ? URL.parse(write_origin) : null;
  if (typeof write_token_file !== 'string' || !path.isAbsolute(write_token_file) ||
      !origin || !['http:', 'https:'].includes(origin.protocol) || origin.origin !== write_origin ||
      !plain(write_identities) || !Object.keys(write_identities).length ||
      !Object.entries(write_identities).every(([email, id]) =>
        /^[^\s@]+@[^\s@]+$/.test(email) && email === email.toLowerCase() && identity(id)) ||
      (kind === 'github' && (!name(source.owner) || !name(source.repo) ||
        scope.investigations_enabled === true || scope.notes_enabled === true))) throw new Error('invalid-scope');
  const token = readTokenFile(write_token_file, kind + '-write');
  if (token_file !== undefined) {
    const read = fs.statSync(token_file);
    const write = fs.statSync(write_token_file);
    if ((read.dev === write.dev && read.ino === write.ino) || fs.readFileSync(token_file, 'utf8').trim() === token) {
      throw new Error('source-write-credential-reuse');
    }
  }
  return token;
}

function validateGitlab(source, mapping) {
  const { project, token_file, status_label_prefix } = source;
  if (!plain(source) || Object.keys(source).some((key) => !['kind', 'project', 'token_file', 'status_label_prefix', ...WRITE_KEYS].includes(key)) ||
      !validGitlabProject(project) || typeof token_file !== 'string' || !path.isAbsolute(token_file) ||
      (status_label_prefix !== undefined && (typeof status_label_prefix !== 'string' || !status_label_prefix.length ||
       status_label_prefix.length > 40 || /\p{C}/u.test(status_label_prefix)))) throw new Error('invalid-scope');
  if (mapping !== undefined && (!plain(mapping) || Object.keys(mapping).some((key) => key !== 'labels') ||
      (Object.hasOwn(mapping, 'labels') && (!plain(mapping.labels) ||
       !Object.values(mapping.labels).every((state) => STATES.includes(state)))))) throw new Error('invalid-scope');
}

function validateJira({ cloud_id, email, token_file, flagged_field }, projects, mapping) {
  if (typeof cloud_id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(cloud_id) ||
      (!Array.isArray(projects) || !projects.length || projects.length > 50 || new Set(projects).size !== projects.length ||
       !projects.every((project) => typeof project === 'string' && /^[A-Z][A-Z0-9_]{1,19}$/.test(project))) ||
      typeof email !== 'string' || !/^[^\s:@]+@[^\s:@]+$/.test(email) ||
      typeof token_file !== 'string' || !path.isAbsolute(token_file) ||
      (flagged_field !== undefined && (typeof flagged_field !== 'string' || !/^customfield_\d+$/.test(flagged_field)))) {
    throw new Error('invalid-scope');
  }
  if (mapping !== undefined && (!plain(mapping) ||
      (Object.hasOwn(mapping, 'status') && (!plain(mapping.status) ||
       !Object.values(mapping.status).every((state) => STATES.includes(state)))))) throw new Error('invalid-scope');
}

function readPrivateFile(token_file, otherFiles = [], { optional = false } = {}) {
  if (typeof token_file !== 'string' || !path.isAbsolute(token_file)) throw new Error('jira-token-file');
  let contents;
  try {
    // A FIFO must not block startup before fstat can reject it.
    const fd = fs.openSync(token_file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
    try {
      const file = fs.fstatSync(fd);
      if (file.isFile() && (file.mode & 0o7777) === 0o600) {
        if (otherFiles.some((other) => other.dev === file.dev && other.ino === file.ino)) throw new Error();
        contents = { file, text: fs.readFileSync(fd, 'utf8') };
      }
    } finally { fs.closeSync(fd); }
  } catch (error) {
    if (optional && error.code === 'ENOENT') return null;
    throw new Error('jira-token-file');
  }
  if (contents === undefined) throw new Error('jira-token-file-mode');
  return contents;
}

function parseJiraToken(text) {
  const jiraToken = text.trim();
  if (!/^\S{8,}$/.test(jiraToken)) throw new Error('invalid-jira-token');
  return jiraToken;
}

function loadJiraWriteBindings(scope, env, key, githubToken, projectTokens, extras) {
  const { source, projects: { allow: projects } } = scope;
  const readers = projects.filter((p) => p.jira_read);
  const identities = [fs.statSync(source.key_file)];
  const otherTokens = new Set([key, githubToken, ...projectTokens]);
  function registerCredential(tokenFile, optional = false) {
    const credential = readPrivateFile(tokenFile, [], { optional });
    if (credential) {
      identities.push(credential.file);
      otherTokens.add(credential.text.trim());
    }
    return credential;
  }

  registerCredential(source.write_key_file);
  if (source.notes_publication_key_file) {
    registerCredential(source.notes_publication_key_file, !['on', 'drain'].includes(env.RFACTORY_NOTES_PUBLICATION));
  }
  for (const p of readers) {
    const active = scope.lookups_enabled || !!p.jira_write;
    const credential = registerCredential(p.jira_read.token_file, !active);
    if (active) parseJiraToken(credential.text);
  }
  const githubReads = [source.github_read, ...projects.flatMap(p => p.github_read ?? [])];
  for (const read of githubReads) {
    if (typeof read?.token_file === 'string' && path.isAbsolute(read.token_file)) registerCredential(read.token_file, true);
  }
  const writers = [];
  const bindings = {};
  for (const p of projects) {
    if (!p.jira_write) continue;
    const { token_file, project, issue_type_id, transition_id, destination_status_id } = p.jira_write;
    const peers = writers.filter(w => w.cloud_id !== p.jira_read.cloud_id || w.project !== project);
    const { file, text } = readPrivateFile(token_file, identities.concat(peers.map(w => w.file)));
    const pair = text.replace(/\r?\n$/, '');
    const match = /^([^\s:@\x00-\x1f\x7f]+@[^\s:@\x00-\x1f\x7f]+):([^\s:\x00-\x1f\x7f]{8,})$/.exec(pair);
    if (!match) throw new Error('invalid-jira-write-credential');
    const [, email, token] = match;
    if (readers.some((r) => r.jira_read.email.toLowerCase() === email.toLowerCase()) ||
        peers.some(w => w.email === email.toLowerCase() || w.token === token) ||
        otherTokens.has(token) || otherTokens.has(pair)) throw new Error('jira-write-credential-reuse');
    writers.push({ cloud_id: p.jira_read.cloud_id, project, file, email: email.toLowerCase(), token });
    bindings[p.id] = { project, cloud_id: p.jira_read.cloud_id, issue_type_id: String(issue_type_id),
      transition_id: String(transition_id), destination_status_id: String(destination_status_id), email, token };
    projectTokens.push(pair, token, Buffer.from(pair).toString('base64'));
  }
  extras.jiraWriteBindings = bindings;
}

function readTokenFile(token_file, kind) {
  let token;
  try {
    // A FIFO must not block startup before fstat can reject it.
    const fd = fs.openSync(token_file, fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);
    try {
      const file = fs.fstatSync(fd);
      if (file.isFile() && (file.mode & 0o7777) === 0o600) token = fs.readFileSync(fd, 'utf8').trim();
    } finally { fs.closeSync(fd); }
  } catch { throw new Error(`${kind}-token-file`); }
  if (token === undefined) throw new Error(`${kind}-token-file-mode`);
  if (!/^\S{8,}$/.test(token)) throw new Error(`invalid-${kind}-token`);
  return token;
}

const readJiraToken = (file) => readTokenFile(file, 'jira');
const readGitlabToken = (file) => readTokenFile(file, 'gitlab');

function loadScope(file, env = process.env, secrets = [], extras = {}) {
  const text = fs.readFileSync(file, 'utf8');
  if (makeRedactor([]).toModel(text) !== text) throw new Error('scope-credential');
  const scope = JSON.parse(text);
  if (scope.elevated_builds_enabled === true && STANDALONE_SOURCES.has(scope.source?.kind)) throw new Error('invalid-scope');
  if (['jira', 'gitlab', 'linear', 'local-git'].includes(scope.source?.kind) &&
      [scope.writes_enabled && !(scope.source.kind === 'gitlab' && WRITE_KEYS.every((key) => Object.hasOwn(scope.source, key))), scope.lookups_enabled, scope.shares_enabled, scope.investigations_enabled, scope.notes_enabled].includes(true)) {
    throw new Error('invalid-scope');
  }
  if ((Object.hasOwn(scope, 'stage_stop_enabled') && typeof scope.stage_stop_enabled !== 'boolean') ||
      (scope.stage_stop_enabled === true && (scope.source?.kind !== 'cfactory' || scope.writes_enabled !== true)))
    throw new Error('stage-stop-enabled');
  if ((Object.hasOwn(scope, 'review_attempts_enabled') && typeof scope.review_attempts_enabled !== 'boolean') ||
      (scope.review_attempts_enabled === true && scope.source?.kind !== 'cfactory'))
    throw new Error('review-attempts-enabled');
  if (Object.hasOwn(scope, 'avatar')) {
    const validId = (id) => typeof id === 'string' && !!portraits[id]?.anchors;
    if (!(scope.avatar === 'random' || validId(scope.avatar) ||
      (Array.isArray(scope.avatar) && scope.avatar.length > 0 && scope.avatar.every(validId)))) throw new Error('invalid-avatar');
  }
  if (Object.hasOwn(scope, 'listen') && !LISTEN.has(scope.listen)) throw new Error('invalid-listen');
  if (Object.hasOwn(scope, 'language') && !toWhisperLanguage(scope.language)) throw new Error('unsupported-language');
  if (scope.writes_enabled !== false && scope.writes_enabled !== true) throw new Error('writes-enabled');
  if (scope.writes_enabled === true && env.RFACTORY_WRITES !== 'on') throw new Error('writes-enabled');
  if (scope.writes_enabled === false && env.RFACTORY_WRITES && env.RFACTORY_WRITES !== 'off') throw new Error('writes-enabled-env');
  if (Object.hasOwn(scope, 'shares_enabled') && typeof scope.shares_enabled !== 'boolean') throw new Error('shares-enabled');
  if (scope.shares_enabled === true && env.RFACTORY_SHARES !== 'on') throw new Error('shares-enabled');
  if (scope.shares_enabled !== true && env.RFACTORY_SHARES && env.RFACTORY_SHARES !== 'off') throw new Error('shares-enabled-env');
  if (Object.hasOwn(scope, 'summary_brain_enabled') && typeof scope.summary_brain_enabled !== 'boolean') throw new Error('summary-brain-enabled');
  if (scope.summary_brain_enabled === true) {
    if (env.RFACTORY_SUMMARY_BRAIN !== 'on') throw new Error('summary-brain-enabled');
    const { brain } = scope;
    const url = typeof brain?.base_url === 'string' && URL.parse(brain.base_url);
    if (!STANDALONE_SOURCES.has(scope.source?.kind) || !['ollama', 'openai-compat'].includes(brain?.kind) ||
        !url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || /[?#]/.test(url.href) ||
        typeof brain.model !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,79}$/.test(brain.model) ||
        !['rfactory-host', 'other-machine'].includes(brain.destination) ||
        (brain.kind === 'ollama' ? Object.hasOwn(brain, 'api_key_env') || Object.hasOwn(brain, 'key_file') : !remoteBrainShape(brain)) ||
        brain.approved_hash !== destinationHash(brain)) throw new Error('invalid-summary-brain');
  } else if (env.RFACTORY_SUMMARY_BRAIN !== undefined && env.RFACTORY_SUMMARY_BRAIN !== 'off') throw new Error('summary-brain-enabled-env');
  if (Object.hasOwn(scope, 'card_shares_enabled') &&
      (typeof scope.card_shares_enabled !== 'boolean' || (scope.card_shares_enabled && scope.shares_enabled !== true))) throw new Error('card-shares-enabled');
  if (Object.hasOwn(scope, 'elevated_builds_enabled') && typeof scope.elevated_builds_enabled !== 'boolean') throw new Error('elevated-builds-enabled');
  if (scope.elevated_builds_enabled === true) {
    if (env.RFACTORY_ELEVATED_BUILDS !== 'on') throw new Error('elevated-builds-enabled');
    if (!scope.writes_enabled) throw new Error('elevated-builds-need-writes');
  } else if (env.RFACTORY_ELEVATED_BUILDS && env.RFACTORY_ELEVATED_BUILDS !== 'off') throw new Error('elevated-builds-enabled-env');
  if (Object.hasOwn(scope, 'investigations_enabled') && typeof scope.investigations_enabled !== 'boolean') throw new Error('investigations-enabled');
  if (scope.investigations_enabled === true && env.RFACTORY_INVESTIGATIONS !== 'on') throw new Error('investigations-enabled');
  if (scope.investigations_enabled !== true && env.RFACTORY_INVESTIGATIONS && env.RFACTORY_INVESTIGATIONS !== 'off') throw new Error('investigations-enabled-env');
  // an investigation creates a card and a run with the write key, so "writes off" turns it off too
  if (scope.investigations_enabled === true && !scope.writes_enabled) throw new Error('investigations-need-writes');
  if (Object.hasOwn(scope, 'elevated_commands_enabled') && typeof scope.elevated_commands_enabled !== 'boolean') throw new Error('elevated-commands-enabled');
  if (scope.elevated_commands_enabled === true && scope.investigations_enabled !== true) throw new Error('elevated-commands-need-investigations');
  if (Object.hasOwn(scope, 'notes_enabled') && typeof scope.notes_enabled !== 'boolean') throw new Error('notes-enabled');
  if (scope.notes_enabled === true && env.RFACTORY_NOTES !== 'on') throw new Error('notes-enabled');
  if (scope.notes_enabled !== true && env.RFACTORY_NOTES && env.RFACTORY_NOTES !== 'off') throw new Error('notes-enabled-env');
  if (scope.notes_enabled === true && scope.brain?.kind !== 'claude-cli') throw new Error('notes-need-claude-brain');
  if (Object.hasOwn(scope, 'agreed_items_enabled') && typeof scope.agreed_items_enabled !== 'boolean') throw new Error('agreed-items-enabled');
  if (scope.agreed_items_enabled === true) {
    if (env.RFACTORY_AGREED_ITEMS !== 'on' || scope.source?.kind !== 'cfactory' || !scope.projects ||
        !scope.notes_enabled || !scope.writes_enabled) throw new Error('agreed-items-enabled');
  } else if (env.RFACTORY_AGREED_ITEMS && env.RFACTORY_AGREED_ITEMS !== 'off') throw new Error('agreed-items-enabled-env');
  if (Object.hasOwn(scope, 'agreed_card_details_enabled') &&
      (typeof scope.agreed_card_details_enabled !== 'boolean' ||
        (scope.agreed_card_details_enabled === true && scope.agreed_items_enabled !== true))) throw new Error('agreed-card-details-enabled');
  if (Object.hasOwn(scope, 'lookups_enabled') && typeof scope.lookups_enabled !== 'boolean') throw new Error('lookups-enabled');
  if (Object.hasOwn(scope, 'close_pr_evidence_enabled') &&
      (typeof scope.close_pr_evidence_enabled !== 'boolean' || (scope.close_pr_evidence_enabled &&
        !(scope.notes_enabled === true && scope.writes_enabled === true && scope.lookups_enabled === true &&
          scope.source?.kind === 'cfactory' && Object.hasOwn(scope.source, 'github_read'))))) throw new Error('close-pr-evidence-enabled');
  if (Object.hasOwn(scope, 'test_watch_enabled') && typeof scope.test_watch_enabled !== 'boolean') throw new Error('test-watch-enabled');
  if (scope.test_watch_enabled && (scope.source?.kind !== 'cfactory' || !scope.projects)) throw new Error('test-watch-enabled');
  const budget = scope.lookup_budget_usd;
  if (scope.lookups_enabled === true && Object.hasOwn(scope, 'lookup_budget_usd') && !(typeof budget === 'number' && budget >= 0.1 && budget <= 20)) throw new Error('lookup-budget');
  if (Object.hasOwn(scope, 'meeting_workspaces')) {
    if (['gitlab', 'linear', 'local-git'].includes(scope.source?.kind)) throw new Error('invalid-meeting-workspaces');
    const config = scope.meeting_workspaces;
    const projectIds = new Set((Array.isArray(scope.projects?.allow) ? scope.projects.allow : []).map((project) => project?.id));
    const object = (value) => value && typeof value === 'object' && !Array.isArray(value);
    const invalid = () => new Error('invalid-meeting-workspaces');
    if (!object(config) || Object.keys(config).sort().join() !== 'members,origin' ||
        !object(config.members) || typeof config.origin !== 'string') throw invalid();
    let origin;
    try { origin = new URL(config.origin); } catch { throw invalid(); }
    if (origin.protocol !== 'https:' || origin.origin !== config.origin) throw invalid();
    for (const [id, emails] of Object.entries(config.members)) {
      if (!projectIds.has(id) || !Array.isArray(emails) || !emails.length || emails.length > 100 ||
          emails.some((email) => typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email) ||
            email !== email.toLowerCase()) || new Set(emails).size !== emails.length) throw invalid();
    }
  }
  const openAiKeys = new Map();
  const googleKeys = new Map();
  const keyOwners = new Map();
  if (Object.hasOwn(scope, 'projects')) {
    if (scope.source?.kind !== 'cfactory') throw new Error('invalid-projects'); // projects come from CFactory
    const onlyKey = (o, key) => !!o && Object.keys(o).sort().join() === key.split(',').sort().join();
    const allow = scope.projects?.allow;
    if (!onlyKey(scope.projects, 'allow') || !Array.isArray(allow) || allow.length < 1 || allow.length > 50 ||
        !allow.every((p) => p && !Array.isArray(p) && Object.keys(p).every((key) =>
          ['id', 'github_read', 'jira_read', 'jira_write', 'providers', 'confluence_notes', 'hearing_capture', 'build_agents'].includes(key)) && typeof p.id === 'string' &&
          (!Object.hasOwn(p, 'build_agents') || (Array.isArray(p.build_agents) && p.build_agents.length > 0 &&
            new Set(p.build_agents).size === p.build_agents.length &&
            p.build_agents.every((agent) => ['claude', 'codex', 'antigravity'].includes(agent)))) &&
          (!Object.hasOwn(p, 'hearing_capture') || typeof p.hearing_capture === 'boolean') &&
          /^(repo:\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/.test(p.id)) ||
        new Set(allow.map((p) => p.id)).size !== allow.length) throw new Error('invalid-projects');
    if (allow.filter(p => Object.hasOwn(p, 'confluence_notes')).length > 1) throw new Error('invalid-confluence-binding');
    const seen = new Set();
    for (const p of allow) {
      if (Object.hasOwn(p, 'confluence_notes')) {
        const b = p.confluence_notes;
        if (!plain(b) || !onlyKey(b, 'cloud_id,site,space_id,parent_page_id,approver_email,token_file') ||
            typeof b.cloud_id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(b.cloud_id) ||
            typeof b.site !== 'string' || !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.atlassian\.net$/.test(b.site) ||
            ![b.space_id, b.parent_page_id].every(id => typeof id === 'string' && /^[1-9]\d{0,19}$/.test(id)) ||
            typeof b.approver_email !== 'string' || b.approver_email.length > 254 ||
            !/^[^\s:@\p{C}]+@[^\s:@\p{C}]+$/u.test(b.approver_email) || b.approver_email !== b.approver_email.toLowerCase() ||
            typeof b.token_file !== 'string' || !path.isAbsolute(b.token_file)) throw new Error('invalid-confluence-binding');
      }
      if (Object.hasOwn(p, 'providers')) {
        if (scope.lookups_enabled !== true || scope.brain?.kind !== 'claude-cli' || !Array.isArray(p.providers) ||
            !p.providers.length || p.providers.length > 10) throw new Error('invalid-providers');
        const choices = new Set();
        for (const config of p.providers) {
          const id = `${config?.provider}:${config?.model}`;
          if (choices.has(id)) throw new Error('invalid-providers');
          choices.add(id);
          if (config?.provider === CLAUDE.provider) {
            if (!onlyKey(config, config.model === CLAUDE.model ? 'provider,model' : 'provider,model,approved_hash')) throw new Error('invalid-providers');
            checkClaudeModel(config);
            continue;
          }
          if (!onlyKey(config, 'provider,model,base_url,approved_hash,key_file,input_usd_per_million,output_usd_per_million') ||
              !['openai', 'google'].includes(config.provider) || typeof config.key_file !== 'string' || !path.isAbsolute(config.key_file) ||
              ![config.input_usd_per_million, config.output_usd_per_million].every((price) => Number.isFinite(price) && price > 0 && price <= 10000)) throw new Error('invalid-providers');
          if (config.provider === 'google') checkGeminiDestination(config, env);
          else checkOpenAiDestination(config, env);
        }
        for (const { provider, key_file } of p.providers) {
          if (provider === CLAUDE.provider) continue;
          const keys = provider === 'google' ? googleKeys : openAiKeys;
          if (keys.has(key_file)) continue;
          const pattern = provider === 'google' ? /^[A-Za-z0-9_-]{20,200}$/ : /^sk-[A-Za-z0-9_-]{16,}$/;
          const { key, identity } = readProviderKey(key_file, provider, pattern);
          if (keyOwners.has(identity) && keyOwners.get(identity) !== provider) throw new Error('invalid-providers');
          keyOwners.set(identity, provider);
          keys.set(key_file, key);
        }
      }
      if (Object.hasOwn(p, 'jira_read')) {
        const jira = p.jira_read;
        if (!jira || typeof jira !== 'object' || Object.keys(jira).some((k) =>
          !['cloud_id', 'projects', 'email', 'token_file', 'flagged_field', 'mapping'].includes(k))) throw new Error('invalid-projects');
        validateJira(jira, jira.projects, jira.mapping);
      }
      if (Object.hasOwn(p, 'jira_write')) {
        const w = p.jira_write;
        const numericId = (id) => (typeof id === 'string' && /^[1-9][0-9]*$/.test(id)) ||
          (Number.isSafeInteger(id) && id > 0);
        if (!onlyKey(w, 'project,issue_type_id,transition_id,destination_status_id,token_file') ||
            !p.jira_read?.projects.includes(w.project) ||
            ![w.issue_type_id, w.transition_id, w.destination_status_id].every(numericId) ||
            typeof w.token_file !== 'string' || !path.isAbsolute(w.token_file)) throw new Error('invalid-projects');
        if (Object.keys(env).some((k) => /jira|atlassian/i.test(k) && /token|key|secret|password/i.test(k))) {
          throw new Error('key-in-environment');
        }
        if (scope.writes_enabled && !scope.notes_enabled) throw new Error('jira-write-needs-notes');
      }
      if (!Object.hasOwn(p, 'github_read')) continue;
      const reads = p.github_read;
      if (!Array.isArray(reads) || reads.length < 1 || reads.length > 20) throw new Error('invalid-projects');
      for (const r of reads) {
        if (!onlyKey(r, 'repository_id,owner,repo,token_file') || !Number.isInteger(r.repository_id) ||
            !name(r.owner) || !name(r.repo) || typeof r.token_file !== 'string' || !path.isAbsolute(r.token_file) ||
            seen.has(r.repository_id) || (Object.hasOwn(scope.source, 'github_read') && r.repository_id === scope.source.repository_id) ||
            (p.id.startsWith('repo:') && r.repository_id !== Number(p.id.slice(5)))) throw new Error('invalid-projects');
        seen.add(r.repository_id);
      }
    }
  }
  let agents;
  if (Object.hasOwn(scope, 'agents')) {
    const list = scope.agents;
    const allow = new Set(scope.projects?.allow.map((p) => p.id));
    const plain = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
    if (!scope.projects || !Array.isArray(list) || list.length < 1 || list.length > 10) throw new Error('invalid-agents');
    for (const a of list) {
      if (!plain(a) || Object.keys(a).filter((k) => k !== 'meetings').sort().join() !== 'key_file,name,projects,scope' ||
          (Object.hasOwn(a, 'meetings') && typeof a.meetings !== 'boolean') ||
          typeof a.name !== 'string' || !/^[a-z0-9-]{1,32}$/.test(a.name) || !['read', 'write'].includes(a.scope) ||
          typeof a.key_file !== 'string' || !path.isAbsolute(a.key_file) ||
          !Array.isArray(a.projects) || a.projects.length < 1 || new Set(a.projects).size !== a.projects.length ||
          !a.projects.every((id) => allow.has(id))) throw new Error('invalid-agents');
    }
    if (new Set(list.map((a) => a.name)).size !== list.length) throw new Error('invalid-agents');
    agents = list.map((a) => {
      let file;
      try { file = fs.statSync(a.key_file); }
      catch (error) { if (error.code === 'ENOENT') throw new Error('agent-key-file-mode'); throw error; }
      if (!file.isFile() || (file.mode & 0o777) !== 0o600) throw new Error('agent-key-file-mode');
      const agentKey = fs.readFileSync(a.key_file, 'utf8').trim();
      if (!/^rfk_[A-Za-z0-9]{32,}$/.test(agentKey)) throw new Error('invalid-agent-key');
      return { name: a.name, scope: a.scope, projects: a.projects, key: agentKey, ...(a.meetings === true && { meetings: true }) };
    });
    if (new Set(agents.map((a) => a.key)).size !== agents.length) throw new Error('invalid-agent-key');
    if (env.RFACTORY_AGENTS !== 'on') throw new Error('agents-enabled');
  } else if (env.RFACTORY_AGENTS && env.RFACTORY_AGENTS !== 'off') throw new Error('agents-enabled-env');
  if (!DESTINATIONS.has(scope.brain?.destination)) throw new Error('invalid-destination');
  if (typeof scope.name !== 'string' || !scope.name ||
      (scope.source?.kind === 'github' &&
       (typeof scope.source.owner !== 'string' || !scope.source.owner ||
        typeof scope.source.repo !== 'string' || !scope.source.repo))) throw new Error('invalid-scope');
  let key, githubToken, jiraToken, gitlabToken, linearToken;
  const projectTokens = [];
  if (scope.source?.kind === 'cfactory') {
    const source = scope.source;
    if (typeof source.mcp_url !== 'string' || !URL.canParse(source.mcp_url) ||
        !Number.isInteger(source.repository_id) || typeof source.key_file !== 'string' ||
        !path.isAbsolute(source.key_file)) throw new Error('invalid-scope');
    const url = new URL(source.mcp_url);
    if (url.protocol !== 'https:' && (url.protocol !== 'http:' || url.hostname !== '127.0.0.1')) throw new Error('invalid-scope');
    const sourceKeyFile = fs.statSync(source.key_file);
    if (sourceKeyFile.mode & 0o077) throw new Error('key-file-mode');
    key = fs.readFileSync(source.key_file, 'utf8').trim();
    if (!/^(acw|cfk)_[A-Za-z0-9]{16,}$/.test(key)) throw new Error('invalid-key');
    if (scope.writes_enabled) {
      if (typeof source.write_key_file !== 'string' || !path.isAbsolute(source.write_key_file)) throw new Error('invalid-scope');
      const writeFile = fs.statSync(source.write_key_file);
      if (!writeFile.isFile() || (writeFile.mode & 0o777) !== 0o600) throw new Error('write-key-file-mode');
    }
    // Lookups require their token mount only while enabled.
    if (scope.lookups_enabled && Object.hasOwn(source, 'github_read')) {
      const read = source.github_read;
      if (!name(read?.owner) || !name(read.repo) || typeof read.token_file !== 'string' ||
          !path.isAbsolute(read.token_file)) throw new Error('invalid-scope');
      const tokenFile = fs.statSync(read.token_file);
      if (!tokenFile.isFile() || (tokenFile.mode & 0o777) !== 0o600) throw new Error('github-token-file-mode');
      githubToken = fs.readFileSync(read.token_file, 'utf8').trim();
      if (!/^\S{8,}$/.test(githubToken)) throw new Error('invalid-github-token');
    }
    if (scope.lookups_enabled) {
      for (const p of scope.projects?.allow ?? []) {
        if (!p.jira_read) continue;
        const token = readJiraToken(p.jira_read.token_file);
        (extras.jiraTokens ??= {})[p.id] = token;
        projectTokens.push(token, Buffer.from(p.jira_read.email + ':' + token).toString('base64'));
      }
      for (const r of (scope.projects?.allow ?? []).flatMap((p) => p.github_read ?? [])) {
        const tokenFile = fs.statSync(r.token_file);
        if (!tokenFile.isFile() || (tokenFile.mode & 0o777) !== 0o600) throw new Error('github-token-file-mode');
        const token = fs.readFileSync(r.token_file, 'utf8').trim();
        if (!/^\S{8,}$/.test(token)) throw new Error('invalid-github-token');
        (extras.githubTokens ??= {})[r.repository_id] = token;
        projectTokens.push(token);
      }
    }
    if (scope.writes_enabled && scope.projects?.allow.some((p) => p.jira_write)) {
      loadJiraWriteBindings(scope, env, key, githubToken, projectTokens, extras);
    }
    const projects = scope.projects?.allow ?? [];
    const binding = projects.find(p => p.confluence_notes)?.confluence_notes;
    if (binding && scope.notes_enabled && env.RFACTORY_CONFLUENCE_NOTES === 'on') {
      const { file, text } = readPrivateFile(binding.token_file, [sourceKeyFile]);
      const token = text.replace(/\r?\n$/, '');
      if (!/^[!-~]{8,}$/.test(token) || token.includes(':')) throw new Error('invalid-confluence-token');
      const peers = [source.write_key_file, source.notes_publication_key_file, source.github_read?.token_file,
        ...projects.flatMap(p => [p.jira_read?.token_file, p.jira_write?.token_file, ...(p.github_read ?? []).map(r => r.token_file)]),
        ...(scope.agents ?? []).map(a => a.key_file), ...openAiKeys.keys(), ...googleKeys.keys()];
      const loaded = [key, githubToken, ...projectTokens, ...openAiKeys.values(), ...googleKeys.values(), ...(agents ?? []).map(a => a.key), ...secrets];
      if (loaded.includes(token)) throw new Error('confluence-credential-reuse');
      for (const peer of new Set(peers.filter(Boolean))) {
        const other = readPrivateFile(peer, [file], { optional: true });
        if (other && [other.text.trim(), other.text.trim().split(':')[1]].includes(token))
          throw new Error('confluence-credential-reuse');
      }
      const pair = binding.approver_email + ':' + token;
      extras.confluenceToken = token;
      projectTokens.push(token, pair, Buffer.from(pair).toString('base64'));
    }
  } else if (scope.source?.kind === 'linear') {
    const source = scope.source;
    if (!linearBinding(source) || Object.keys(source).some(k => !['kind', 'team_id', 'project_id', 'token_file'].includes(k)) ||
        Object.hasOwn(scope, 'mapping') || typeof source.token_file !== 'string' || !path.isAbsolute(source.token_file)) throw new Error('invalid-scope');
    linearToken = readTokenFile(source.token_file, 'linear');
  } else if (scope.source?.kind === 'local-git') {
    validateLocalGit(scope.source, scope.mapping);
  } else if (scope.source?.kind === 'gitlab') {
    validateGitlab(scope.source, scope.mapping);
    gitlabToken = readGitlabToken(scope.source.token_file);
  } else if (scope.source?.kind === 'jira') {
    validateJira(scope.source, [scope.source.project], scope.mapping);
    jiraToken = readJiraToken(scope.source.token_file);
  } else {
    if (scope.source?.kind !== 'github' || (scope.lookups_enabled && Object.hasOwn(scope.source, 'github_read'))) throw new Error('invalid-scope');
    if (Object.hasOwn(scope.source, 'token_file')) {
      const tokenFile = scope.source.token_file;
      if (typeof tokenFile !== 'string' || !path.isAbsolute(tokenFile)) throw new Error('invalid-scope');
      const file = fs.statSync(tokenFile);
      if (!file.isFile() || (file.mode & 0o777) !== 0o600) throw new Error('github-token-file-mode');
      githubToken = fs.readFileSync(tokenFile, 'utf8').trim();
      if (!/^\S{8,}$/.test(githubToken)) throw new Error('invalid-github-token');
    }
  }
  const sourceWriteToken = scope.writes_enabled && ['github', 'gitlab'].includes(scope.source?.kind)
    ? loadSourceWrite(scope) : undefined;
  if (scope.brain?.kind === 'claude-cli' &&
      (typeof scope.brain.home !== 'string' || !path.isAbsolute(scope.brain.home) ||
       !/^(?:[a-fA-F0-9]{64})?$/.test(scope.brain.approved_hash) ||
       !DESTINATIONS.has(scope.brain.destination))) throw new Error('invalid-scope');
  if (googleKeys.size) {
    const otherCredentials = new Set([key, githubToken, ...projectTokens, ...(agents ?? []).map(a => a.key), ...openAiKeys.values(), ...secrets]);
    for (const googleKey of googleKeys.values()) {
      if (otherCredentials.has(googleKey)) throw new Error('provider-credential-reuse');
    }
  }
  if (key) secrets.push(key);
  if (githubToken) { secrets.push(githubToken); extras.githubToken = githubToken; } // after the key: secrets[0] stays CFactory's
  if (linearToken) { secrets.push(linearToken); extras.linearToken = linearToken; }
  if (gitlabToken) { secrets.push(gitlabToken); extras.gitlabToken = gitlabToken; }
  if (sourceWriteToken) { secrets.push(sourceWriteToken); extras.sourceWriteToken = sourceWriteToken; }
  if (jiraToken) {
    secrets.push(jiraToken);
    secrets.push(Buffer.from(scope.source.email + ':' + jiraToken).toString('base64'));
    extras.jiraToken = jiraToken;
  }
  secrets.push(...projectTokens);
  if (agents) { for (const a of agents) secrets.push(a.key); extras.agents = agents; }
  if (openAiKeys.size) { secrets.push(...openAiKeys.values()); extras.openAiKeys = openAiKeys; }
  if (googleKeys.size) { secrets.push(...googleKeys.values()); extras.googleKeys = googleKeys; }
  // Last, so every source credential is in `secrets`.
  if (scope.summary_brain_enabled === true && scope.brain.kind === 'openai-compat') {
    extras.summaryKey = readSummaryKey(scope.brain, secrets);
    secrets.push(extras.summaryKey);
  }
  return scope;
}

module.exports = { loadScope, linearBinding, validateLocalGit, validGitlabProject, resolveListen, projectProviders, CLAUDE, readSummaryKey };
