'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { chromium } = require('playwright-core');
const { createApp } = require('../server.js');
const { loadRoles } = require('@rfactory/core/src/roles.js');
const { makeRedactor } = require('@rfactory/core/src/redact.js');

const executablePath = process.env.CHROMIUM_BIN || spawnSync('which', ['chromium'], { encoding: 'utf8' }).stdout.trim();
const contrast = (a, b) => {
  const luminance = (color) => {
    const channels = color.map((n) => {
      const c = Number(n) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
};
function badgeColors(el) {
  const style = getComputedStyle(el);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  return [style.color, style.backgroundColor].map((color) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  });
}

test('shell pages load shared styles, fit at 390px, and restore keyboard-selected theme', { skip: !executablePath }, async (t) => {
  const server = createApp({ roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com' }),
    source: { snapshot: async () => ({ items: [], fetched_at: new Date().toISOString() }),
      standupData: async () => ({ cards: [], conflicting: 0, freshness: { state: 'current', last_polled_at: null }, fetched_at: new Date().toISOString() }) },
    brain: { label: () => 'fake', turn: async () => ({ text: 'ok' }) }, desktop: {} });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, extraHTTPHeaders: { 'X-Forwarded-Email': 'owner@example.com' }, colorScheme: 'light' });
  t.after(() => context.close());
  await context.route('https://fonts.googleapis.com/**', (route) => route.abort());
  const base = `http://127.0.0.1:${server.address().port}`;
  const page = await context.newPage();

  for (const path of ['/', '/desktop.html', '/live.html']) {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    const result = await page.evaluate(() => ({
      links: [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.getAttribute('href')),
      overflow: document.documentElement.scrollWidth > innerWidth,
      token: getComputedStyle(document.documentElement).getPropertyValue('--f-bg').trim(),
      shell: getComputedStyle(document.querySelector('.f-topbar')).position,
    }));
    assert.ok(result.links.includes('/tokens.css') && result.links.includes('/shell.css'), path);
    assert.ok(result.token && result.shell === 'sticky', path);
    assert.equal(result.overflow, false, path);
    await page.getByRole('button', { name: 'Dark', exact: true }).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('html').evaluate((el) => el.classList.contains('dark')), true, path);
    assert.equal(await page.getByRole('button', { name: 'Dark', exact: true }).getAttribute('aria-pressed'), 'true', path);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${path} dark`);
  }

  await page.goto(base, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.getByRole('button', { name: 'Dark', exact: true }).getAttribute('aria-pressed'), 'true', 'saved theme');
  await page.evaluate(() => { document.querySelector('#actions').hidden = false; });
  for (const id of ['#actions-count', '#unknown-count']) {
    const colors = await page.locator(id).evaluate(badgeColors);
    await page.getByRole('button', { name: 'Light', exact: true }).press('Space');
    const light = await page.locator(id).evaluate(badgeColors);
    t.diagnostic(`${id} light contrast: ${contrast(...light).toFixed(2)}:1`);
    assert.ok(contrast(...light) >= 4.5, `${id} light contrast: ${contrast(...light).toFixed(2)}:1`);
    await page.getByRole('button', { name: 'Dark', exact: true }).click();
    assert.ok(contrast(...colors) >= 4.5, `${id} dark contrast: ${contrast(...colors).toFixed(2)}:1`);
  }

  let release;
  await context.route('**/app.js', async (route) => {
    await new Promise((resolve) => { release = resolve; });
    await route.continue();
  });
  await page.goto(base, { waitUntil: 'commit' });
  await page.getByRole('button', { name: 'Dark', exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.readyState), 'loading');
  assert.equal(await page.getByRole('button', { name: 'Dark', exact: true }).getAttribute('aria-pressed'), 'true', 'selector before app.js');
  release();
  await page.waitForLoadState('domcontentloaded');

  const blocked = await browser.newContext({ viewport: { width: 390, height: 800 }, extraHTTPHeaders: { 'X-Forwarded-Email': 'owner@example.com' }, colorScheme: 'light' });
  t.after(() => blocked.close());
  await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  const blockedPage = await blocked.newPage();
  await blockedPage.goto(base, { waitUntil: 'domcontentloaded' });
  await blockedPage.getByRole('button', { name: 'Dark', exact: true }).click();
  assert.equal(await blockedPage.locator('html').evaluate((el) => el.classList.contains('dark')), true);
  assert.equal(await blockedPage.getByRole('button', { name: 'Dark', exact: true }).getAttribute('aria-pressed'), 'true');
});

test('Jira renders markup in issue titles and statuses as text in the browser', { skip: !executablePath }, async (t) => {
  const title = '<img alt="issue title">';
  const status = '<b>issue status</b>';
  const items = [{ id: 'ABC-1', state: 'unknown', title, source_state: status }];
  const server = createApp({
    roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: 'owner@example.com' }),
    source: { kind: 'jira', snapshot: async () => ({ items, fetched_at: new Date().toISOString(), newest_update: null, truncated: false }) },
    scope: { source: { project: 'ABC' } },
    redactor: makeRedactor([]),
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ extraHTTPHeaders: { 'X-Forwarded-Email': 'owner@example.com' } });
  const origin = `http://127.0.0.1:${server.address().port}`;
  await page.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(origin);
  const row = page.locator('#unknown li.card');
  assert.equal(await row.locator('.card-title').textContent(), title);
  assert.equal(await row.locator('.evidence').textContent(), `state shown as: ${status}`);
  assert.equal(await row.locator('img, b').count(), 0);
});

test('project call readiness, live share announcements and keyboard controls at 390px', async t => {
  assert.ok(executablePath, 'CHROMIUM_BIN or chromium on PATH is required for project readiness');
  const owner = 'owner@example.com', member = 'member@example.com';
  const project = { id: 'id-a', name: 'Alpha', slug: 'alpha', repository_ids: [1] };
  const source = {
    listProjects: async () => [project],
    listRepositories: async () => [{ id: 1, project: 'fixture/alpha' }],
    resolveProject: async slug => slug === 'alpha' ? { project } : { error: 'unknown' },
    forRepositories: () => ({ standupData: async () => ({ cards: [], conflicting: 0,
      freshness: { state: 'current', last_polled_at: null }, fetched_at: new Date().toISOString() }) }),
  };
  const listeners = new Set();
  const emit = event => { for (const listener of listeners) listener(event); };
  const call = { generation: 0, running: false,
    async start() { this.project = project; this.running = true; this.generation++; },
    async stop() { this.running = false; this.project = null; emit({ type: 'ended' }); },
    current: () => [{ type: 'state', state: 'lobby' }],
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
  const server = createApp({ source, call, shares: { list: () => ({ pending: [], running: null, history: [] }) },
    roles: loadRoles({ RFACTORY_ALLOWED_EMAILS: [owner, member].join(','), RFACTORY_APPROVERS: owner }),
    scope: { source: { repository_id: 1 }, projects: { allow: [{ id: project.id }] } } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  t.after(() => browser.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  for (const email of [owner, member]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 }, extraHTTPHeaders: { 'X-Forwarded-Email': email } });
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const tabTo = async locator => {
      for (let i = 0; i < 50; i++) {
        await page.keyboard.press('Tab');
        if (await locator.evaluate(node => node === document.activeElement)) return;
      }
      assert.fail('Keyboard could not reach ' + locator);
    };
    let resumeResolution;
    const hold = new Promise(resolve => { resumeResolution = resolve; });
    await page.route('**/api/projects/resolve?slug=alpha', async route => { await hold; await route.continue(); });
    const resolving = page.waitForRequest(req => new URL(req.url()).pathname === '/api/projects/resolve');
    await page.goto(origin + '/p/alpha', { waitUntil: 'domcontentloaded' });
    await resolving;
    try { assert.equal(await page.locator('#call-hearing').textContent(), '', 'no legacy hearing announcement during resolution'); }
    finally { resumeResolution(); }
    const readiness = page.locator('#call-readiness');
    const progress = page.locator('#share-progress');
    const board = page.locator('#project-board-link');
    assert.equal(await readiness.count(), 1, 'project call readiness region exists');
    await readiness.filter({ hasText: 'No call running' }).waitFor();
    await board.waitFor();
    for (const region of [progress, readiness]) {
      assert.equal(await region.getAttribute('role'), 'status');
      assert.equal(await region.getAttribute('aria-live'), 'polite');
      assert.equal(await region.getAttribute('aria-atomic'), 'true');
    }
    assert.equal(await page.getByRole('status').and(progress).count(), 1);
    assert.equal(await progress.evaluate(el => el.closest('[hidden], #share') === null && el.textContent === ''), true);
    assert.equal(await page.locator('#share').isHidden(), true);
    const region = await progress.elementHandle();
    await page.locator('#call-link').fill('https://meet.google.com/abc-defg-hij');
    await tabTo(page.locator('#call-join'));
    await page.keyboard.press('Enter');
    await readiness.filter({ hasText: 'Waiting for admission' }).waitFor();
    await tabTo(page.locator('#call-leave'));
    await tabTo(board);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => [location.hash, document.activeElement.id].join(' ')), '#project-board project-board');
    emit({ type: 'hearing', state: 'captions-off' });
    emit({ type: 'state', state: 'in-call' });
    await readiness.filter({ hasText: 'Checking captions' }).waitFor();
    emit({ type: 'hearing', state: 'captions' });
    await readiness.filter({ hasText: 'In call · Captions mode' }).waitFor();
    emit({ type: 'hearing', state: 'own', dropped: 0 });
    await readiness.filter({ hasText: 'Ready for questions' }).waitFor();
    const share = state => emit({ type: 'share-updated', share: { id: 's', state, hash: 'h', project: 'Alpha', proposed_by: 'fixture' } });
    share('proposed');
    await progress.filter({ hasText: 'Awaiting approval' }).waitFor();
    assert.equal(await region.evaluate(el => el === document.querySelector('#share-progress') && el.textContent === 'Awaiting approval'), true);
    for (const name of ['Approve', 'Reject']) {
      const button = page.locator('#share').getByRole('button', { name });
      if (email === owner) await tabTo(button);
      else assert.equal(await button.count(), 0);
    }
    share('running');
    await progress.filter({ hasText: 'Sharing board' }).waitFor();
    await tabTo(page.locator('#share').getByRole('button', { name: 'Stop' }));
    await region.evaluate(el => {
      window.progressChanges = 0;
      new MutationObserver(() => window.progressChanges++).observe(el, { subtree: true, childList: true, characterData: true });
    });
    share('running');
    emit({ type: 'mic', muted: true }); // ordered SSE barrier for the duplicate
    await page.locator('#call-mic').filter({ hasText: 'mic muted' }).waitFor();
    assert.deepEqual(await page.evaluate(() => [window.progressChanges, document.activeElement.textContent]), [0, 'Stop']);
    share('failed');
    await progress.filter({ hasText: 'Board share failed' }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await tabTo(page.locator('#call-leave'));
    await page.keyboard.press('Enter');
    await readiness.filter({ hasText: 'Call ended' }).waitFor();
    assert.equal(await progress.textContent(), '');
    await page.goto(origin + '/p/missing');
    await page.locator('#project-info').filter({ hasText: "isn't available" }).waitFor();
    assert.equal(await readiness.isHidden(), true);
    await page.setExtraHTTPHeaders({ 'X-Forwarded-Email': 'outside@example.com' });
    assert.equal((await page.goto(origin + '/p/alpha')).status(), 403);
    await page.close();
  }
});
