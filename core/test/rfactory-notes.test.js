'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { promisify } = require('node:util');
const { createApp } = require('../../web/server.js');
const { createMeetings } = require('../../web/meetings.js');
const { createNotesManager } = require('../../web/notes.js');
const { loadRoles } = require('../src/roles.js');
const { makeRedactor } = require('../src/redact.js');

const BIN = join(__dirname, '../bin/rfactory.js');
const TOKEN = 'test-notes-access-token';
const EMAIL = 'cli-approver@example.org';
const SPEAKER = 'Synthetic Speaker';
const ALPHA = { id: 'alpha-id', name: 'Alpha', slug: 'alpha', repository_ids: [1] };
const BETA = { id: 'beta-id', name: 'Beta', slug: 'beta', repository_ids: [2] };
const PROJECT = ['--project', ALPHA.id];
const JSON_ARGS = [...PROJECT, '--json'];
const LOOKUP = ['/api/config', '/api/projects'];
const NOTES = '/api/notes?project=';
const execute = promisify(execFile);

async function listen(t, server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  return 'http://127.0.0.1:' + server.address().port;
}

async function setup(t, { mayUseMeeting = () => true, enabled = true, reply } = {}) {
  const dir = await fs.mkdtemp(join(tmpdir(), 'rfactory-notes-cli-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const projects = [ALPHA, BETA];
  const source = {
    listProjects: async () => projects,
    listRepositories: async () => [{ id: 1, project: 'owner/alpha' }, { id: 2, project: 'owner/beta' }],
    resolveProject: async (slug) => ({ project: projects.find((entry) => entry.slug === slug) }),
  };
  const scope = { projects: { allow: projects }, source: { repository_id: 1 } };
  let time = Date.UTC(2026, 11, 23);
  const now = () => time;
  const meetings = createMeetings({ dir: join(dir, 'meetings'), now });
  const roles = loadRoles({ RFACTORY_ALLOWED_EMAILS: EMAIL, RFACTORY_APPROVERS: EMAIL });
  const redactor = makeRedactor([]);
  const lines = [];
  const record = { append: async (entry) => { lines.push(entry); } };
  const notes = createNotesManager({
    record, redactor, roles, actions: null, meetings, mayUseMeeting, clock: { now, setTimeout },
  });
  const backend = await listen(t, createApp({
    source, scope, roles, redactor, meetings, ...(enabled ? { notes } : {}),
  }));
  const requests = [];
  const url = await listen(t, http.createServer((req, res) => {
    const authorized = req.headers.authorization === 'Bearer ' + TOKEN;
    requests.push({ method: req.method, path: req.url, authorized });
    if (!authorized || (reply && req.url.startsWith(NOTES))) {
      const [status, body] = authorized ? reply : [401, {}];
      res.writeHead(status, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(body));
    }
    const upstream = http.request(backend + req.url, {
      method: req.method, headers: { 'X-Forwarded-Email': EMAIL },
    }, (response) => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });
    res.on('close', () => upstream.destroy());
    upstream.on('error', () => res.destroy());
    req.pipe(upstream);
  }));
  const config = join(dir, 'rfactory');
  await fs.mkdir(config, { mode: 0o700 });
  await fs.writeFile(join(config, 'session.json'),
    JSON.stringify({ url, expires_at: Date.now() + 120000, access_token: TOKEN }), { mode: 0o600 });
  const env = { PATH: process.env.PATH, XDG_CONFIG_HOME: dir, RFACTORY_URL: url };

  async function run(args, code = 0, paths = [...LOOKUP, NOTES + ALPHA.id], projectEnv = {}) {
    const result = await execute(process.execPath, [BIN, 'notes', ...args], {
      cwd: dir, env: { ...env, ...projectEnv }, timeout: 12000,
    }).catch((error) => {
      if (typeof error.code !== 'number') throw error;
      return error;
    });
    assert.equal(result.stdout.includes(TOKEN) || result.stderr.includes(TOKEN), false, 'access token leaked to output');
    assert.equal(result.code ?? 0, code, result.stderr);
    if (code !== 0) assert.equal(result.stdout, '');
    assert.deepEqual(requests.splice(0), paths.map((path) => ({ method: 'GET', path, authorized: true })));
    return result;
  }

  let generation = 0;
  function seed(project, entries, { meetingId, running = false } = {}) {
    time += 1000;
    if (meetingId) meetings.start(meetingId, project.id);
    notes.startCall(++generation, { project, writable: true, meetingId });
    for (const entry of entries) {
      assert.match(notes.note(entry, { snapshotKeys: new Set(['FCT-9']), speaker: SPEAKER, generation }).text, /^Noted/);
    }
    if (!running) {
      time += 1000;
      notes.endCall();
    }
  }

  return { notes, run, seed };
}

async function seedAlpha(t) {
  const fixture = await setup(t);
  const meetingId = randomUUID();
  fixture.seed(ALPHA, [
    { kind: 'decision', text: 'Ship the release.' },
    { kind: 'action', text: 'Write the plan.', owner: 'Sam', due: 'Friday', cards: ['FCT-9', 'FCT-404'] },
  ]);
  fixture.seed(ALPHA, [{ kind: 'blocker', text: 'Waiting for review.' }]);
  fixture.seed(ALPHA, [{ kind: 'discussed', text: 'Review the roadmap.' }], { meetingId, running: true });
  return { ...fixture, meetingId };
}

test('notes rejects missing projects, positional arguments and --listen before any request', async (t) => {
  const { run } = await setup(t);
  assert.match((await run([], 2, [])).stderr, /A project is required/);
  assert.match((await run([...PROJECT, 'extra'], 2, [])).stderr, /meetings \| notes/);
  await run([...PROJECT, '--listen', 'audio'], 2, []);
});

test('notes sends one authenticated GET for a project id, slug or RFACTORY_PROJECT', async (t) => {
  const { run } = await setup(t);
  const slugPaths = [...LOOKUP, '/api/projects/resolve?slug=alpha', NOTES + ALPHA.id];
  await run(PROJECT);
  await run(['--project', 'alpha'], 0, slugPaths);
  await run([], 0, slugPaths, { RFACTORY_PROJECT: 'alpha' });
});

test('notes prints the allowlisted fields of running and ended sets, newest first', async (t) => {
  const { notes, run, meetingId } = await seedAlpha(t);
  const [running, newer, older] = notes.list(EMAIL, ALPHA.id).sets;
  const timestamp = (seconds) => new Date(Date.UTC(2026, 11, 23, 0, 0, seconds)).toISOString();
  const expected = { sets: [
    { id: running.id, state: 'open', started_at: timestamp(5), ended_at: null, running: true, meeting_id: meetingId,
      notes: [{ id: running.notes[0].id, kind: 'discussed', text: 'Review the roadmap.', at: timestamp(5), cards: [], unknown_cards: [] }] },
    { id: newer.id, state: 'open', started_at: timestamp(3), ended_at: timestamp(4), running: false,
      notes: [{ id: newer.notes[0].id, kind: 'blocker', text: 'Waiting for review.', at: timestamp(3), cards: [], unknown_cards: [] }] },
    { id: older.id, state: 'open', started_at: timestamp(1), ended_at: timestamp(2), running: false,
      notes: [
        { id: older.notes[0].id, kind: 'decision', text: 'Ship the release.', at: timestamp(1), cards: [], unknown_cards: [] },
        { id: older.notes[1].id, kind: 'action', text: 'Write the plan.', owner: 'Sam', due: 'Friday', at: timestamp(1),
          cards: ['FCT-9'], unknown_cards: ['FCT-404'] },
      ] },
  ] };
  assert.deepEqual(JSON.parse((await run(JSON_ARGS)).stdout), expected);
  assert.equal((await run(PROJECT)).stdout, `sets:
  -
    id: ${running.id}
    state: open
    started_at: ${timestamp(5)}
    ended_at: none
    running: true
    meeting_id: ${meetingId}
    notes:
      -
        id: ${running.notes[0].id}
        kind: discussed
        text: Review the roadmap.
        at: ${timestamp(5)}
        cards: []
        unknown_cards: []
  -
    id: ${newer.id}
    state: open
    started_at: ${timestamp(3)}
    ended_at: ${timestamp(4)}
    running: false
    notes:
      -
        id: ${newer.notes[0].id}
        kind: blocker
        text: Waiting for review.
        at: ${timestamp(3)}
        cards: []
        unknown_cards: []
  -
    id: ${older.id}
    state: open
    started_at: ${timestamp(1)}
    ended_at: ${timestamp(2)}
    running: false
    notes:
      -
        id: ${older.notes[0].id}
        kind: decision
        text: Ship the release.
        at: ${timestamp(1)}
        cards: []
        unknown_cards: []
      -
        id: ${older.notes[1].id}
        kind: action
        text: Write the plan.
        owner: Sam
        due: Friday
        at: ${timestamp(1)}
        cards:
          - FCT-9
        unknown_cards:
          - FCT-404
`);
});

test('notes excludes approval data and speaker names even for approvers', async (t) => {
  const { notes, run } = await seedAlpha(t);
  const [, newer, older] = notes.list(EMAIL, ALPHA.id).sets;
  const edited = await notes.edit(older.id, older.notes[0].id, EMAIL,
    { kind: 'decision', text: 'Ship the updated release.' }, ALPHA.id);
  assert.equal(edited.status, 200);
  assert.equal((await notes.approve(newer.id, EMAIL, newer.hash, ALPHA.id)).status, 200);

  const { sets, can_approve } = notes.list(EMAIL, ALPHA.id);
  const [, approved, open] = sets;
  assert.equal(can_approve, true);
  assert.equal(open.state, 'open');
  assert.match(open.markdown, /Approved by/);
  assert.match(open.hash, /^[a-f0-9]{64}$/);
  assert.equal(open.notes[0].edited_by, EMAIL);
  assert.equal(approved.state, 'approved');
  assert.equal(approved.approved_by, EMAIL);
  assert.equal(approved.hash, newer.hash);
  assert.match(approved.hash, /^[a-f0-9]{64}$/);
  for (const set of sets) {
    for (const note of set.notes) assert.equal(note.noted_by, SPEAKER);
  }

  for (const { stdout } of [await run(PROJECT), await run(JSON_ARGS)]) {
    for (const value of [EMAIL, open.hash, approved.hash, 'Approved by', SPEAKER]) {
      assert.equal(stdout.includes(value), false, 'private value leaked to output');
    }
    assert.doesNotMatch(stdout, /\b(?:markdown|hash|approved_by|edited_by|noted_by|proposals|can_approve|can_publish|destination|generation|project|writable|intake)\b/);
    assert.match(stdout, /Ship the updated release/);
    assert.match(stdout, /Waiting for review/);
  }
});

test('notes lists only the project’s visible sets and returns an empty list for an empty project', async (t) => {
  let meetingAccess = true;
  const { notes, run, seed } = await setup(t, { mayUseMeeting: () => meetingAccess });
  seed(ALPHA, [{ kind: 'decision', text: 'Visible note.' }]);
  seed(ALPHA, [{ kind: 'decision', text: 'Meeting note.' }], { meetingId: randomUUID() });
  assert.equal((await run(['--project', BETA.id, '--json'], 0, [...LOOKUP, NOTES + BETA.id])).stdout, '{"sets":[]}\n');
  seed(BETA, [{ kind: 'decision', text: 'Other project note.' }]);
  assert.equal(notes.list(EMAIL, BETA.id).sets.length, 1);
  assert.equal(notes.list(EMAIL, ALPHA.id).sets.length, 2);
  meetingAccess = false;
  const { sets } = JSON.parse((await run(JSON_ARGS)).stdout);
  assert.deepEqual(sets.map((set) => set.notes.map((note) => note.text)), [['Visible note.']]);
});

test('notes filters untrusted fields, redacts the session token and sanitizes text output', async (t) => {
  const controls = '\x1b]0;set title\x07\x7f\u009b31m';
  const text = 'Line' + controls + '\twith tab\nToken ' + TOKEN;
  const owner = 'S' + controls + 'am\t\n';
  const { run } = await setup(t, { reply: [200, {
    confluence_recovery: [{ id: 'secret-recovery' }],
    sets: [{
      id: 'set-id', state: { label: 'secret-state' }, can_confluence: true, jira_project: 'secret-jira',
      proposals: [{ id: 'secret-proposal' }],
      notes: [{
        text, owner, cards: ['FCT-9', 42, { id: 'secret-card' }],
        unknown_cards: ['FCT-404', { id: 'secret-unknown-card' }, false],
        close_evidence: { note: 'secret-evidence' }, redacted: true, can_propose_agreed_card: true,
        agreed_card_description: 'secret-description', noted_by: 'secret-speaker',
      }],
    }],
  }] });
  const { stdout: human } = await run(PROJECT);
  const { stdout: json } = await run(JSON_ARGS);
  for (const stdout of [human, json]) {
    assert.doesNotMatch(stdout, /confluence_recovery|can_confluence|jira_project|proposals|state|close_evidence|can_propose_agreed_card|agreed_card_description|noted_by|secret-/);
    assert.doesNotMatch(stdout, /^ *redacted:|"redacted":/m);
    assert.match(stdout, /\[redacted\]/);
  }
  assert.doesNotMatch(human, /[\x00-\x08\x0b-\x1f\x7f-\x9f]/);
  assert.doesNotMatch(json.slice(0, -1), /[\x00-\x1f]/);
  assert.match(human, /text: Line\twith tab\nToken \[redacted\]\n        owner: Sam\n/);
  assert.deepEqual(JSON.parse(json), { sets: [{ id: 'set-id', notes: [{
    text: text.replace(TOKEN, '[redacted]'), owner, cards: ['FCT-9'], unknown_cards: ['FCT-404'],
  }] }] });
});

test('notes rejects malformed or missing sets', async (t) => {
  for (const body of [{ sets: 'x' }, {}]) {
    const { run } = await setup(t, { reply: [200, body] });
    assert.equal((await run(JSON_ARGS, 1)).stderr, 'Invalid server response.\n');
  }
});

test('notes reports proxy auth failures and a disabled notes route', async (t) => {
  for (const [status, message] of [[401, /Sign-in required/], [403, /Access forbidden/]]) {
    const { run } = await setup(t, { reply: [status, {}] });
    assert.match((await run(PROJECT, 3)).stderr, message);
  }
  const { run } = await setup(t, { enabled: false });
  assert.match((await run(PROJECT, 4)).stderr, /HTTP 404.*not-found/);
});
