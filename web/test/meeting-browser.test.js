'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter, once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { makeRedactor } = require('@rfactory/core/src/redact.js');
const { createApp } = require('../server.js');
const { createCallManager } = require('../call.js');
const { createMeetings } = require('../meetings.js');
const { createRecord } = require('../actions-record.js');
const { createNotesManager } = require('../notes.js');

const chrome = process.env.RF_TEST_CHROME || process.env.CHROMIUM_BIN;
if (process.env.RFACTORY_REQUIRE_BROWSER === '1') assert.ok(chrome && fs.existsSync(chrome), 'Chrome is required');
const owner = 'owner@example.com';
const peer = 'peer@example.com';
const outsider = 'other@example.com';
const projectId = 'repo:1';
const otherId = 'repo:2';
const meetingLink = 'https://meet.google.com/abc-defg-hij';
const decision = 'Ship the reviewed release Friday.';
const typed = 'What is in the project backlog?';

function fixture(dir, writer) {
  const messages = [], seenTurns = [];
  let worker;
  const redactor = makeRedactor([]);
  const roles = loadRoles({ RFACTORY_ALLOWED_EMAILS: [owner, peer, outsider].join(','), RFACTORY_APPROVERS: owner });
  const scope = { source: { repository_id: 1 }, projects: { allow: [{ id: projectId }, { id: otherId }] },
    meeting_workspaces: { origin: 'https://rfactory.example', members: { [projectId]: [owner, peer], [otherId]: [outsider] } } };
  const source = {
    snapshot: async () => ({ items: [], fetched_at: 'fixture', newest_update: 'fixture' }),
    standupData: async () => ({ cards: [], freshness: { state: 'current' }, fetched_at: 'fixture' }),
    listProjects: async () => [
      { id: projectId, name: 'Alpha project', slug: 'alpha', repository_ids: [1] },
      { id: otherId, name: 'Beta project', slug: 'beta', repository_ids: [2] },
    ],
    resolveProject: async (slug) => ({ project: (await source.listProjects()).find((p) => p.slug === slug) }),
    listRepositories: async () => [{ id: 1, project: 'org/alpha' }, { id: 2, project: 'org/beta' }],
    forRepositories: () => source,
  };
  const brain = {
    note: async () => ({ kind: 'decision', text: decision }),
    turn: async (_snapshot, options) => {
      seenTurns.push({ question: options.question, privateTurn: options.privateTurn });
      return { text: options.privateTurn ? 'Private fixture reply.' : 'Spoken fixture reply.' };
    },
  };
  const record = createRecord({ dir: path.join(dir, 'actions'), redactor });
  const meetings = createMeetings({ dir: path.join(dir, 'actions', 'meetings') });
  if (writer) Object.assign(scope, {
    agreed_items_enabled: true, agreed_card_details_enabled: true, notes_enabled: true, writes_enabled: true,
  });
  const actions = writer && require('../actions.js').createActionManager({ writer, scope, roles, redactor, record, enabled: true,
    rebind: id => require('../reads.js').createReads({ scope }).bind(source, id) });
  const notes = createNotesManager({ actions, meetings, roles, redactor, record,
    mayUseMeeting: (id, email) => scope.meeting_workspaces.members[id]?.includes(email) });
  const spawn = () => {
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stdout.setEncoding = () => {};
    child.stderr = new EventEmitter();
    child.output = (msg) => child.stdout.emit('data', JSON.stringify(msg) + '\n');
    child.stdin = new EventEmitter();
    child.stdin.write = (line) => {
      if (!line.startsWith('{')) return true;
      const msg = JSON.parse(line);
      messages.push(msg);
      if (msg.type === 'speak') queueMicrotask(() => child.output({ type: 'spoke', seq: msg.seq, result: 'done' }));
      if (msg.type === 'leave') queueMicrotask(() => child.emit('close', 0));
      return true;
    };
    child.kill = () => child.emit('close', 0);
    worker = child;
    return child;
  };
  const call = createCallManager({ source, brain, redactor, notes, record, scope, meetings, spawn,
    tts: { voice: 'fixture', say: async (text) => ({ wav: Buffer.from(text), voice: 'fixture' }) }, quietMs: 10 });
  const server = createApp({ source, scope, actions, meetings, notes, redactor, roles, call });
  return { server, actions, notes, meetings, record, call, messages, seenTurns, worker: () => worker };
}

test('real browser uses the project meeting link, private question, and same-link recap after restart',
  { skip: !chrome, timeout: 45000 }, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-workspace-browser-'));
    fs.mkdirSync(path.join(dir, 'actions'), { mode: 0o700 });
    fs.chmodSync(dir, 0o500);
    let browser;
    let f = fixture(dir);
    const close = async () => {
      if (!f.server.listening) return;
      f.server.closeAllConnections();
      await new Promise((resolve) => f.server.close(resolve));
    };
    try {
      f.server.listen(0, '127.0.0.1');
      await once(f.server, 'listening');
      const port = f.server.address().port;
      const origin = 'http://127.0.0.1:' + port;
      browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
      const pageFor = async (email) => {
        const page = await browser.newPage({ extraHTTPHeaders: { 'X-Forwarded-Email': email }, viewport: { width: 390, height: 844 } });
        await page.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
        return page;
      };
      const page = await pageFor(owner);
      await page.goto(origin + '/p/alpha');
      await page.getByRole('heading', { name: 'Standup' }).waitFor();
      await page.locator('#call-link').fill(meetingLink);
      await page.getByRole('button', { name: 'Join', exact: true }).click();
      const open = page.getByRole('link', { name: 'Open meeting workspace' });
      await open.waitFor();
      const href = await open.getAttribute('href');
      const notice = f.messages.find(({ type }) => type === 'meeting-workspace').url;
      assert.equal(new URL(notice).pathname, href);
      await open.click();
      await page.getByText('Joining · captions off').waitFor();
      f.worker().output({ type: 'state', state: 'in-call' });
      f.worker().output({ type: 'captions', on: true });
      await page.getByText('In call · captions', { exact: true }).waitFor();
      await page.reload();
      await page.getByText('In call · captions', { exact: true }).waitFor();
      await page.getByLabel('Question', { exact: true }).fill(typed);
      await page.getByRole('button', { name: 'Ask privately' }).click();
      f.worker().output({ type: 'heard', id: 'speech', text: 'Factory, how is the board?', final: true, speaker: 'Fixture' });
      await page.getByText('Private fixture reply.').waitFor();
      await page.reload();
      await page.getByText('Private fixture reply.').waitFor();

      const other = await pageFor(outsider);
      for (const route of [href, '/api' + href, '/api' + href + '/events']) {
        assert.equal((await other.request.get(origin + route)).status(), 404);
      }
      const coworker = await pageFor(peer);
      await coworker.goto(origin + href);
      await coworker.getByText('In call · captions').waitFor();
      assert.equal(await coworker.getByText(typed).count(), 0);
      assert.equal(await coworker.getByText('Private fixture reply.').count(), 0);

      f.worker().output({ type: 'heard', id: 'note', text: 'Factory, note that the release ships Friday.', final: true, speaker: 'Fixture' });
      await page.waitForFunction(() => document.querySelector('#meeting-status').textContent.includes('In call'));
      const project = await pageFor(owner);
      await project.goto(origin + '/p/alpha');
      await project.getByText(decision, { exact: false }).first().waitFor();
      assert.equal(f.seenTurns.some(({ question, privateTurn }) => question === typed && privateTurn), true);
      assert.equal(f.seenTurns.some(({ privateTurn, question }) => !privateTurn && /how is the board/i.test(question)), true);
      const spoken = f.messages.filter(({ type }) => type === 'speak').map(({ wav }) => Buffer.from(wav, 'base64').toString()).join(' ');
      assert.doesNotMatch(spoken, /Private fixture reply/);

      const file = path.join(dir, 'actions', 'meetings', href.split('/').at(-1) + '.json');
      assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /Ship the reviewed release|backlog|abc-defg-hij|Private fixture/);
      await project.getByRole('button', { name: 'Leave', exact: true }).click();
      await page.getByText('Awaiting approval', { exact: true }).waitFor();
      await page.getByRole('link', { name: 'Review on the project page' }).click();
      await page.locator('#notes').getByRole('button', { name: 'Approve', exact: true }).click();
      const download = page.locator('#notes').getByRole('link', { name: 'Download' });
      await download.waitFor();
      const approved = await page.request.get(new URL(await download.getAttribute('href'), origin).href);
      assert.equal(approved.status(), 200);
      const markdown = await approved.text();
      assert.match(markdown, /Ship the reviewed release Friday/);
      await close();

      f = fixture(dir);
      await f.meetings.recover(f.record.meetingApproval);
      f.server.listen(port, '127.0.0.1');
      await once(f.server, 'listening');
      await page.goto(origin + href);
      await page.getByText('Saved', { exact: true }).waitFor();
      await page.locator('#recap-markdown').waitFor();
      assert.equal(await page.locator('#recap-markdown').textContent(), markdown);
      assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /backlog|abc-defg-hij|Private fixture/);
      console.log('workspace acceptance passed; source', process.env.RFACTORY_TEST_SHA || 'working tree');
    } finally {
      await f.call.stop();
      if (browser) await browser.close();
      await close();
      fs.chmodSync(dir, 0o700);
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

test('project page previews agreed backlog card details and writes them once after Actions approval',
  { skip: !chrome, timeout: 30000 }, async t => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agreed-browser-'));
    const writes = [];
    const f = fixture(dir, { async apply(action, args, before, check, checkBinding) {
      writes.push({ action, args });
      assert.ok(await checkBinding());
      assert.ok(check().ok);
      return { outcome: 'done', card: { card_key: 'FCT-1', issue_ref: null, description: args.description } };
    } });
    t.after(async () => {
      f.server.closeAllConnections();
      await new Promise(resolve => f.server.close(resolve));
      fs.rmSync(dir, { recursive: true, force: true });
    });
    await f.actions.recover();
    f.notes.startCall(1, { project: { id: projectId, name: 'Alpha', repositories: [{ id: 1, path: 'org/alpha' }] }, writable: true });
    f.notes.note({ kind: 'action', text: 'Check logs', owner: 'Ada' }, { generation: 1 });
    f.notes.endCall();
    f.server.listen(0, '127.0.0.1');
    await once(f.server, 'listening');
    const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    t.after(() => browser.close());
    const page = await browser.newPage({ extraHTTPHeaders: { 'X-Forwarded-Email': owner } });
    await page.goto('http://127.0.0.1:' + f.server.address().port + '/p/alpha');
    const approveNotes = page.locator('#notes').getByRole('button', { name: 'Approve', exact: true });
    await approveNotes.waitFor();
    const [set] = f.notes.list(owner, projectId).sets;
    const description = `Owner: Ada\nFrom the standup notes of ${set.started_at.slice(0, 10)}.`;
    await f.notes.edit(set.id, set.notes[0].id, owner, { kind: 'action', text: 'Check  logs', owner: 'Ada' }, projectId);
    const stale = page.waitForResponse(r => r.url().includes('/approve?'));
    await approveNotes.click();
    assert.equal((await stale).status(), 409);
    await page.reload();
    await approveNotes.click();
    const notes = page.locator('#notes');
    const propose = notes.getByRole('button', { name: 'Propose backlog card' });
    const noteDescription = notes.locator('button:has-text("Propose backlog card") + pre');
    await noteDescription.waitFor();
    assert.equal(await noteDescription.textContent(), description);
    await notes.getByText('Proposing keeps this text in the action record for 90 days.', { exact: true }).waitFor();
    assert.deepEqual(writes, []);
    await propose.click();
    const pending = page.locator('#actions-pending');
    const approveCard = pending.getByRole('button', { name: 'Approve' });
    await approveCard.waitFor();
    await pending.getByText('Proposed description', { exact: true }).waitFor();
    assert.equal(await pending.locator('pre').first().textContent(), description);
    assert.deepEqual(writes, []);
    await approveCard.click();
    await page.locator('#actions-history').getByText('done', { exact: true }).waitFor();
    assert.deepEqual(writes, [{
      action: 'create_card', args: { title: 'Check  logs', status: 'backlog', repository_id: 1, description },
    }]);
  });
