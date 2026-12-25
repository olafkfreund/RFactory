#!/usr/bin/env node
'use strict';
const { parseArgs } = require('node:util');
const { login, logout, readSession } = require('../src/rfactory-auth.js');
const { DEFAULT_URL, createClient, failure, sanitize, targetUrl } = require('../src/rfactory-client.js');

const SCOPED = new Set(['standup', 'review', 'actions', 'shares', 'investigations', 'meetings', 'notes', 'join', 'leave', 'heard', 'investigate']);
const DECISIONS = new Set(['approve', 'reject', 'stop']);
const USAGE = [
  'Usage: rfactory <command> [--url <base-url>] [--json]',
  '  login | logout | status | projects',
  '  standup | actions | shares | investigations | meetings | notes | leave | heard  --project <id-or-slug>',
  '  review --project <id-or-slug> [card_key]',
  '  <approve|reject> <action|share|investigation> <id> --hash <sha256> --project <id-or-slug>',
  '  stop <share|investigation> <id> --project <id-or-slug>',
  '  investigations <id> --follow --project <id-or-slug>',
  '  join --project <id-or-slug> [--listen auto|platform|audio] <link>',
  '  investigate --project <id-or-slug> [--repo <name>] "<request>"',
].join('\n');

function argumentsFor(args) {
  let parsed;
  try {
    parsed = parseArgs({ args, allowPositionals: true, options: {
      url: { type: 'string' }, project: { type: 'string' }, listen: { type: 'string' }, repo: { type: 'string' },
      hash: { type: 'string', multiple: true },
      json: { type: 'boolean' }, follow: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    } });
  } catch { throw failure(2, USAGE); }
  const { values, positionals: [command, arg, ...rest] } = parsed;
  if (values.help) return { help: true };
  const decision = DECISIONS.has(command);
  const scoped = SCOPED.has(command) || decision;
  if (!scoped && !['login', 'logout', 'status', 'projects'].includes(command)) throw failure(2, USAGE);
  if (decision) {
    const kinds = command === 'stop' ? ['share', 'investigation'] : ['action', 'share', 'investigation'];
    if (!kinds.includes(arg) || rest.length !== 1 || !/^[\w-]{1,64}$/.test(rest[0])) throw failure(2, USAGE);
  } else if (rest.length || (arg !== undefined && !['join', 'review', 'investigations', 'investigate'].includes(command))) {
    throw failure(2, USAGE);
  }
  if ((values.follow && command !== 'investigations') || (command === 'investigations' &&
      (values.follow ? !/^[\w-]{1,64}$/.test(arg ?? '') : arg !== undefined))) throw failure(2, USAGE);
  if (command === 'approve' || command === 'reject') {
    if (values.hash?.length !== 1 || !/^[a-f0-9]{64}$/.test(values.hash[0])) throw failure(2, USAGE);
  } else if (values.hash !== undefined) throw failure(2, USAGE);
  if ((command === 'join' && !arg) || (command === 'investigate' && !arg?.trim()) || (command === 'review' && arg === '') ||
      (values.repo !== undefined && (command !== 'investigate' || !values.repo)) ||
      (!scoped && values.project !== undefined) ||
      (values.listen !== undefined && (command !== 'join' || !['auto', 'platform', 'audio'].includes(values.listen)))) {
    throw failure(2, USAGE);
  }
  const project = values.project ?? process.env.RFACTORY_PROJECT;
  if (scoped && !project?.trim()) throw failure(2, 'A project is required. Use --project or RFACTORY_PROJECT.');
  return {
    command, arg, repo: values.repo, proposalId: rest[0], hash: values.hash?.[0], project, listen: values.listen, json: values.json, follow: values.follow,
    url: values.url ?? (process.env.RFACTORY_URL || DEFAULT_URL),
  };
}

const MULTILINE = new Set(['text', 'message', 'headline', 'description', 'body', 'findings', 'detail', 'request']);
function human(value, field, indent = '') {
  if (value === undefined) return [];
  const prefix = field === undefined ? '' : sanitize(field) + ': ';
  if (Array.isArray(value)) {
    if (!value.length) return [indent + prefix + '[]'];
    return [
      indent + prefix.trimEnd(),
      ...value.flatMap((item) => typeof item === 'object' && item !== null
        ? [indent + '  -', ...human(item, undefined, indent + '    ')]
        : human(item, undefined, indent + '  - ')),
    ];
  }
  if (value && typeof value === 'object') {
    return [
      ...(prefix ? [indent + prefix.trimEnd()] : []),
      ...Object.entries(value).flatMap(([key, entry]) => human(entry, key, prefix ? indent + '  ' : indent)),
    ];
  }
  return [indent + prefix + sanitize(value === null ? 'none' : String(value), MULTILINE.has(field))];
}

function hideToken(value, token) {
  if (typeof value === 'string') return value.replaceAll(token, '[redacted]');
  if (Array.isArray(value)) return value.map((entry) => hideToken(entry, token));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [hideToken(key, token), hideToken(entry, token)]));
}

// Write callbacks handle errors before stdout emits them as stream events.
process.stdout.on('error', () => {});

function writeOutput(text) {
  return new Promise((resolve, reject) => {
    process.stdout.write(text + '\n', (error) => {
      if (error && error.code !== 'EPIPE') reject(error);
      else resolve(!error);
    });
  });
}

async function main(args) {
  const options = argumentsFor(args);
  if (options.help) return writeOutput(USAGE);
  const { command, json, url } = options;
  const print = (value, lines) => writeOutput(json ? JSON.stringify(value) : lines.join('\n'));
  if (command === 'logout') {
    await logout();
    return print({ ok: true }, ['Signed out.']);
  }
  const target = targetUrl(url);
  if (command === 'login') {
    return print(await login(target.href), ['Signed in.']);
  }
  const session = await readSession();
  const run = createClient(target.href, session);
  const result = await run(command, options, (event) => {
    const { type, ...data } = hideToken(event, session.access_token);
    return print({ type, ...data }, [sanitize(type), ...human(data, undefined, '  ')]);
  });
  if (command === 'heard' || options.follow) return;
  const safe = hideToken(result, session.access_token);
  if (command === 'status') {
    const { call, ...config } = safe;
    return print(safe, [...human(config), ...(call === null ? ['Calls disabled.'] : human(call, 'call'))]);
  }
  if (command === 'join' || command === 'leave') {
    return print(safe, [command === 'join' ? 'Join accepted.' : 'Call ended.']);
  }
  return print(safe, human(safe));
}

main(process.argv.slice(2)).catch((error) => {
  process.stderr.write((error.exitCode ? error.message : 'Unexpected RFactory CLI error.') + '\n');
  process.exitCode = error.exitCode || 1;
});
