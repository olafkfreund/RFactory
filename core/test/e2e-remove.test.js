'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const nodePath = require('node:path');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { buildRemovalPlan, compareBeforePhase, compareAfterPhase, main } = require('../tools/e2e-remove.js');
const { hashOf, takeInventory, main: inventoryMain } = require('../bin/e2e-inventory.js');

function fixture() {
  const sets = ['remove', 'archive', 'held'].map((state, i) => {
    const id = i + 10;
    const fullName = 'olafkfreund/e2e-20261212-P1-' + id;
    return { key: fullName.toLowerCase(), state, reasons: state === 'held' ? ['named'] : [],
      github: { full_name: fullName, node_id: 'node-' + id, archived: false, forks_count: 0 },
      project: { id: 'p' + id, repository_ids: [id] },
      entry: { id, aifactory_project_id: 'p' + id, project: fullName },
      cards: [{ card_key: 'E2E-' + id }], factories: {},
      actions: state === 'held' ? [] : ['delete card E2E-' + id, 'delete entry ' + id,
        'unregister aifactory project p' + id, (state === 'archive' ? 'archive' : 'delete') + ' repository ' + fullName] };
  });
  const record = { version: 1, default_repository_id: 3, sets, scopes: { cluster: [], p620: [] },
    kept: { cards: [], entries: [], projects: [] } };
  record.hash = hashOf(record);
  return record;
}

test('plans cards first, then entries, then exact GitHub deletes or archives', () => {
  const record = fixture();
  record.sets.reverse();
  record.hash = hashOf(record);
  const { targetKeys, steps, manual } = buildRemovalPlan(record);
  assert.deepEqual(targetKeys, [record.sets[2].key, record.sets[1].key]);
  assert.deepEqual(steps.map(s => s.kind), ['cfactory_delete_card', 'cfactory_delete_card',
    'cfactory_delete_git_repository', 'cfactory_delete_git_repository', 'github_delete_repo', 'github_archive_repo']);
  assert.deepEqual(manual.map(s => s.projectId), ['p10', 'p11']);
});

test('only selects one eligible exact key and phase filters executable steps', () => {
  const record = fixture();
  const only = record.sets[1].key;
  assert.deepEqual(buildRemovalPlan(record, { only, phase: 'github' }).steps, [{
    kind: 'github_archive_repo', setKey: only, fullName: record.sets[1].github.full_name, nodeId: 'node-11' }]);
  assert.deepEqual(buildRemovalPlan(record, { only, phase: 'cfactory' }).steps, [
    { kind: 'cfactory_delete_card', setKey: only, cardKey: 'E2E-11' },
    { kind: 'cfactory_delete_git_repository', setKey: only, repositoryId: 11 }]);
  for (const key of ['*', only + '*', only.toUpperCase(), only + '999', record.sets[2].key]) {
    assert.throws(() => buildRemovalPlan(record, { only: key }), /unknown-set/);
  }
  assert.throws(() => buildRemovalPlan(record, { phase: 'other' }), /invalid-plan/);
  record.sets = record.sets.slice(2);
  record.hash = hashOf(record);
  assert.throws(() => buildRemovalPlan(record), /nothing-to-remove/);
});

test('binds both the record hash and the exact ordered approval text', () => {
  const record = fixture();
  record.sets[0].actions.reverse();
  assert.throws(() => buildRemovalPlan(record), /list-hash-mismatch/);
  record.hash = hashOf(record);
  assert.throws(() => buildRemovalPlan(record), /invalid-plan/);
  record.version = 2;
  record.hash = hashOf(record);
  assert.throws(() => buildRemovalPlan(record), /invalid-plan/);
});

test('refuses protected targets even when the list is rehashed and the phase skips that resource', () => {
  const changes = [
    ...[1, 2, 3].map(id => s => { s.entry.id = id; }),
    s => { s.project.id = '5d78d4b9-35f9-4445-92c1-78f3ff60a494'; },
    ...['cluster', 'p620'].map(scope => (s, r) => r.scopes[scope].push(s.project.id)),
    ...['FCT-164', 'FCT-165', 'fct-222'].map(key => s => { s.cards[0].card_key = key; }),
    ...['olafkfreund/tfactory-testing', 'olafkfreund/aifactory-demo', 'freundcloud/other',
      'other/e2e-20261212-P1-10'].map(name => s => { s.github.full_name = name; }),
    s => s.reasons.push('running-work'),
  ];
  for (const change of changes) {
    const record = fixture();
    change(record.sets[0], record);
    record.hash = hashOf(record);
    for (const phase of ['cfactory', 'github']) {
      assert.throws(() => buildRemovalPlan(record, { phase }), /protected-target/);
    }
  }
});

function afterCfactory(approved, only = null) {
  const fresh = structuredClone(approved);
  for (const s of fresh.sets.filter(s => s.state !== 'held' && (!only || s.key === only))) {
    Object.assign(s, { cards: [], entry: null, project: null, state: 'held', reasons: ['unpaired'], actions: [] });
  }
  return fresh;
}

test('both sides of the phase boundary require unchanged GitHub facts and complete CFactory removal', () => {
  const record = fixture();
  for (const only of [null, record.sets[0].key]) {
    const fresh = afterCfactory(record, only);
    for (const check of [f => compareAfterPhase(record, f, { only, phase: 'cfactory' }),
      f => compareBeforePhase(record, f, { only, phase: 'github' })]) {
      assert.deepEqual(check(fresh), []);
      for (const change of [
        f => { f.sets[0].github.node_id = 'replacement'; },
        f => f.kept.cards.push('E2E-10'),
        f => { f.sets[1].entry = record.sets[0].entry; },
        f => f.kept.projects.push(record.sets[0].project),
        f => f.sets.push({ ...record.sets[2], key: record.sets[2].key + '0' }),
        f => { f.sets[1].github.archived = true; },
        f => { f.sets[2].cards = []; },
        f => { f.default_repository_id = 11; },
        f => f.scopes.cluster.push('p10'),
      ]) {
        const drift = structuredClone(fresh);
        change(drift);
        assert.ok(check(drift).length);
      }
    }
  }
  for (const phase of ['all', 'cfactory']) {
    assert.deepEqual(compareBeforePhase(record, record, { phase }), []);
    assert.ok(compareBeforePhase(record, afterCfactory(record), { phase }).length);
  }
});

test('single-set and full final checks distinguish removal from archive', () => {
  const record = fixture();
  for (const i of [0, 1]) {
    const only = record.sets[i].key;
    const fresh = afterCfactory(record, only);
    if (i === 0) fresh.sets.shift();
    else fresh.sets[i].github.archived = true;
    for (const phase of ['all', 'github']) {
      assert.deepEqual(compareAfterPhase(record, fresh, { only, phase }), []);
      assert.ok(compareAfterPhase(record, fresh, { phase }).length);
      const drift = structuredClone(fresh);
      drift.sets.at(-1).factories = { unexpected: true };
      assert.ok(compareAfterPhase(record, drift, { only, phase }).length);
    }
  }
  const fresh = afterCfactory(record);
  fresh.sets.shift();
  fresh.sets[0].github.archived = true;
  assert.deepEqual(compareAfterPhase(record, fresh), []);
});

// ---- step 2: CLI, write-key validation, executors, fail-fast, redaction, post-checks (fakes only) ----

const KEPT_ID = '5d78d4b9-35f9-4445-92c1-78f3ff60a494';
const READ_KEY = 'cfk_ReadKey1234567890abcd';
const WRITE_KEY = 'acw_WriteKey0987654321xyz';
const ALT_WRITE_KEY = 'acw_AltWriteKey1122334455';
const COMMENT = 'https://github.com/olafkfreund/RFactory/issues/60#issuecomment-456';
const SHA = 'b'.repeat(40);
const repoPath = (id) => `olafkfreund/e2e-20261212-P1-${id}`;

function makeWorld({ cardsFor = [10, 11, 12] } = {}) {
  const ids = [10, 11, 12];
  return {
    cfactory: {
      default_repository_id: 1,
      connections: [{ id: 1, provider: 'github', label: 'main' }],
      repositories: [
        { id: 1, connection_id: 1, project: 'olafkfreund/tfactory-testing', aifactory_project_id: KEPT_ID, updated_at: 'now' },
        { id: 2, connection_id: 1, project: 'olafkfreund/aifactory-demo', aifactory_project_id: KEPT_ID, updated_at: 'now' },
        ...ids.map((id) => ({ id, connection_id: 1, project: repoPath(id), aifactory_project_id: `p${id}`, updated_at: 'now' })),
      ],
      projects: [
        { id: KEPT_ID, name: 'Kept', slug: 'kept', repository_ids: [1, 2] },
        ...ids.map((id) => ({ id: `p${id}`, name: `Project ${id}`, slug: `p${id}`, repository_ids: [id] })),
      ],
      cards: cardsFor.map((id) => ({
        card_key: `E2E-${id}`, repository_id: id, issue_ref: null, status: 'backlog',
        stage_runs: null, correlation_key: null, updated_at: 'now',
      })),
    },
    github: [
      { full_name: 'olafkfreund/tfactory-testing', node_id: 'node-kept-1', archived: false, forks_count: 0 },
      { full_name: 'olafkfreund/aifactory-demo', node_id: 'node-kept-2', archived: false, forks_count: 0 },
      ...ids.map((id) => ({ full_name: repoPath(id), node_id: `node-${id}`, archived: false, forks_count: 0 })),
    ],
    factories: Object.fromEntries(ids.map((id) => [`p${id}`, Object.fromEntries(
      ['aifactory', 'pfactory', 'tfactory'].map((name) => [name, { checked: true, running: false }]))])),
    holds: {
      holds: [{ repository_id: 12, reason: 'campaign' }],
      releases: [],
      archive: [{ repository_id: 11, by: 'owner', link: COMMENT }],
    },
  };
}

const goneP5 = 'olafkfreund/e2e-20261212-P5-40';

function makeGoneWorld() {
  const world = makeWorld();
  world.github = world.github.filter((repo) => repo.full_name !== repoPath(10));
  world.cfactory.cards.push({ ...world.cfactory.cards[0], card_key: 'E2E-10-extra' });
  world.cfactory.repositories.push({ id: 40, connection_id: 1, project: goneP5, aifactory_project_id: 'p40', updated_at: 'now' });
  world.cfactory.projects.push({ id: 'p40', name: 'Project 40', slug: 'p40', repository_ids: [40] });
  world.holds.holds.push({ repository_id: 11, reason: 'campaign' });
  world.holds.releases.push({ repository_id: 10, kind: 'unpaired', by: 'owner', link: COMMENT });
  world.holds.gone = [{ repository_id: 40, by: 'owner', link: COMMENT }];
  return world;
}

function makeHarness(world, {
  readLogin = 'olafkfreund',
  writeLogin = 'olafkfreund',
  writeTenant = 'tenant-a',
  onWriteTool,
  onGhWrite,
  branchName = () => 'main',
  mutateCfactory = true,
  mutateGithub = true,
} = {}) {
  const events = [];
  const sourceCloses = [];
  const writeCloses = [];
  const ghCalls = [];
  const writeCalls = [];

  const sourceFactory = () => ({
    start: async () => { events.push('read:start'); },
    inventory: async () => { events.push('read:inventory'); return structuredClone(world.cfactory); },
    close: async () => { events.push('read:close'); sourceCloses.push(true); },
  });

  const writeClientFactory = async ({ mcpUrl, key }) => {
    events.push(`write:connect:${mcpUrl}`);
    return {
      callTool: async ({ name, arguments: args }) => {
        if (name === 'cfactory_list_cards') {
          events.push('tenant-read:' + (key === READ_KEY ? 'read' : 'write'));
          const tenant_id = key === READ_KEY ? 'tenant-a' : writeTenant;
          return { content: [{ type: 'text', text: JSON.stringify({ cards: [{ tenant_id }] }) }] };
        }
        writeCalls.push({ name, args, key });
        events.push(`write:${name}:${JSON.stringify(args)}`);
        if (onWriteTool) {
          const override = await onWriteTool({ name, args, key, world });
          if (override !== undefined) return override;
        }
        if (mutateCfactory) {
          if (name === 'cfactory_delete_card') {
            world.cfactory.cards = world.cfactory.cards.filter((c) => c.card_key !== args.card_key);
          } else if (name === 'cfactory_delete_git_repository') {
            world.cfactory.repositories = world.cfactory.repositories.filter((r) => r.id !== args.repository_id);
            world.cfactory.projects = world.cfactory.projects.filter((p) => {
              p.repository_ids = p.repository_ids.filter((id) => id !== args.repository_id);
              return p.repository_ids.length > 0;
            });
          }
        }
        return { content: [{ type: 'text', text: JSON.stringify({ ok: true }) }] };
      },
      close: async () => { events.push('write:close'); if (key !== READ_KEY) writeCloses.push(true); },
    };
  };

  const ghRow = (r) => ({
    node_id: r.node_id, full_name: r.full_name, name: r.full_name.split('/')[1],
    owner: { login: r.full_name.split('/')[0] }, visibility: 'private', archived: r.archived, forks_count: r.forks_count,
    pushed_at: 'p', updated_at: 'u',
  });

  const spawn = (command, args, options) => {
    ghCalls.push({ command, args, options });
    const child = new EventEmitter();
    child.stdout = new PassThrough();
    child.kill = () => {};

    const respond = (payload, exit = 0) => setImmediate(() => {
      if (payload instanceof Error) return child.emit('error', payload);
      child.stdout.once('end', () => child.emit('close', exit));
      child.stdout.end(exit ? '' : typeof payload === 'string' ? payload : JSON.stringify(payload));
    });

    if (args[0] === 'api' && args.includes('--slurp')) {
      const endpoint = args[args.length - 1];
      if (endpoint === '/user') return respond([{ login: readLogin }]), child;
      if (endpoint.startsWith('/user/repos')) return respond([world.github.map(ghRow)]), child;
      if (endpoint.startsWith('/orgs/')) return respond([[]]), child;
      if (endpoint.includes('/branches')) {
        const repoName = endpoint.split('/')[2] + '/' + endpoint.split('/')[3];
        return respond([[{ name: branchName(repoName), commit: { sha: SHA } }]]), child;
      }
      if (endpoint.includes('/issues')) return respond([[{ number: 1, state: 'open', updated_at: 'u' }]]), child;
      return respond([[{ id: 1, config: { url: 'https://example.com/hook' } }]]), child;
    }
    if (args[0] === 'api' && args[args.length - 1] === '/user') {
      events.push('gh:user');
      return respond({ login: writeLogin }), child;
    }
    if (args[0] === 'api' && args[1] === 'graphql') {
      const field = key => args.find(a => a.startsWith(key + '='))?.slice(key.length + 1);
      const query = field('query');
      const repo = world.github.find(r => r.node_id === field('id'));
      if (!repo) return respond({}, 1), child;
      const rename = query.includes('updateRepository(input:{repositoryId:$id,name:$name})');
      const archive = query.includes('archiveRepository(input:{repositoryId:$id})');
      if (rename) repo.full_name = repo.full_name.split('/')[0] + '/' + field('name');
      else if (archive) repo.archived = true;
      else return respond({}, 1), child;
      events.push(rename ? 'gh:rename:' + repo.full_name : 'gh:archive-id:' + repo.node_id);
      const repository = { id: repo.node_id, nameWithOwner: repo.full_name, isArchived: repo.archived };
      return respond({ data: { [rename ? 'updateRepository' : 'archiveRepository']: { repository } } }), child;
    }
    if (args[0] === 'api' && args.at(-1).endsWith('/forks?per_page=1')) {
      const repo = world.github.find(r => '/repos/' + r.full_name + '/forks?per_page=1' === args.at(-1));
      return respond(repo?.forks ?? [], repo ? 0 : 1), child;
    }
    if (args[0] === 'api' && args.at(-1).startsWith('/repos/')) {
      const repo = world.github.find(r => '/repos/' + r.full_name === args.at(-1));
      return respond(repo ?? {}, repo ? 0 : 1), child;
    }
    if (args[0] === 'repo' && (args[1] === 'delete' || args[1] === 'archive')) {
      const verb = args[1];
      const fullName = args[2];
      events.push(`gh:${verb}:${fullName}`);
      if (onGhWrite) {
        const override = onGhWrite({ verb, fullName, args, options });
        if (override === 'hang') return child;
        if (override instanceof Error) return respond(override), child;
        if (typeof override === 'number') return respond('', override), child;
      }
      if (mutateGithub) {
        if (verb === 'delete') world.github = world.github.filter((r) => r.full_name !== fullName);
        else {
          const target = world.github.find((r) => r.full_name === fullName);
          if (target) target.archived = true;
        }
      }
      return respond(''), child;
    }
    return respond('', 1), child;
  };

  return { events, sourceCloses, writeCloses, ghCalls, writeCalls, sourceFactory, writeClientFactory, spawn };
}

async function setupCli(world = makeWorld(), { includeWriteKey = true, writeKeyContent = WRITE_KEY } = {}) {
  const dir = fs.mkdtempSync(nodePath.join(os.tmpdir(), 'e2e-remove-'));
  const put = (name, body, mode = 0o600) => {
    const p = nodePath.join(dir, name);
    fs.writeFileSync(p, typeof body === 'string' ? body : JSON.stringify(body), { mode });
    fs.chmodSync(p, mode);
    return p;
  };
  const file = (name) => nodePath.join(dir, name);
  const readKeyFile = put('read-key', `${READ_KEY}\n`);
  const writeKeyFile = includeWriteKey ? put('write-key', `${writeKeyContent}\n`) : file('missing-write-key');
  put('scope.cluster.json', {});
  put('scope.json', {
    source: {
      kind: 'cfactory', mcp_url: 'https://cf.example/mcp', repository_id: 2,
      key_file: readKeyFile,
      ...(includeWriteKey ? { write_key_file: writeKeyFile } : {}),
    },
  });
  const holdsFile = put('holds.json', world.holds);
  const factoriesFile = put('factories.json', world.factories);
  const env = { RFACTORY_CONFIG: dir, HOME: '/nonexistent' };

  const init = makeHarness(world);
  const approved = await takeInventory({
    holds: world.holds, factories: world.factories, env,
    spawn: init.spawn, sourceFactory: init.sourceFactory,
  });
  const listFile = put('list.json', approved);
  return { dir, put, file, env, approved, listFile, holdsFile, factoriesFile, readKeyFile, writeKeyFile };
}

async function runCli(argv, env, harness, extra = {}) {
  const lines = [];
  const code = await main(argv, env, (line) => lines.push(line), {
    spawn: harness.spawn,
    sourceFactory: harness.sourceFactory,
    writeClientFactory: harness.writeClientFactory,
    ...extra,
  });
  return { code, lines };
}

test('buildRemovalPlan orders only CFactory steps when the P1 GitHub repository is gone', async (context) => {
  const t = await setupCli(makeGoneWorld());
  context.after(() => fs.rmSync(t.dir, { recursive: true, force: true }));
  const setKey = repoPath(10).toLowerCase();
  assert.equal(t.approved.sets.find((set) => set.key === setKey).github, null);
  assert.deepEqual(buildRemovalPlan(t.approved), {
    targetKeys: [setKey],
    steps: [
      { kind: 'cfactory_delete_card', setKey, cardKey: 'E2E-10' },
      { kind: 'cfactory_delete_card', setKey, cardKey: 'E2E-10-extra' },
      { kind: 'cfactory_delete_git_repository', setKey, repositoryId: 10 },
    ],
    manual: [{ kind: 'manual_aifactory_unregister', setKey, projectId: 'p10' }],
  });
});

for (const phase of ['all', 'cfactory']) {
  test(`CLI --apply --phase ${phase} passes after-check with a gone acknowledgement and only CFactory deletes`, async (context) => {
    const world = makeGoneWorld();
    const t = await setupCli(world);
    context.after(() => fs.rmSync(t.dir, { recursive: true, force: true }));
    assert.deepEqual(t.approved.kept.github.filter((repo) => !repo.exists), [{ full_name: goneP5, exists: false }]);
    assert.deepEqual(t.approved.holds.gone, world.holds.gone);
    const h = makeHarness(world);
    const r = await runCli([
      '--list', t.listFile, '--approve-hash', t.approved.hash,
      '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply', '--phase', phase,
    ], t.env, h);
    assert.equal(r.code, 0, r.lines.join('\n'));
    assert.equal(r.lines.at(-1), '[after-check] ok');
    assert.deepEqual(h.writeCalls.map(({ name, args }) => [name, args]), [
      ['cfactory_delete_card', { card_key: 'E2E-10' }],
      ['cfactory_delete_card', { card_key: 'E2E-10-extra' }],
      ['cfactory_delete_git_repository', { repository_id: 10 }],
    ]);
    assert.ok(h.ghCalls.length > 0);
    assert.ok(h.ghCalls.every(({ args }) => args[0] === 'api' && args[1] === '--method' && args[2] === 'GET'));
  });
}

test('CLI --apply reports gone acknowledgement drift before any delete', async (context) => {
  const world = makeGoneWorld();
  const t = await setupCli(world);
  context.after(() => fs.rmSync(t.dir, { recursive: true, force: true }));
  world.holds.gone[0].by = 'another owner';
  t.put('holds.json', world.holds);
  const h = makeHarness(world);
  const r = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply', '--phase', 'all',
  ], t.env, h);
  assert.equal(r.code, 1, r.lines.join('\n'));
  assert.deepEqual(r.lines, ['changed holds.gone.0.by: "owner" -> "another owner"']);
  assert.deepEqual(h.writeCalls, []);
  assert.ok(h.ghCalls.every(({ args }) => args[0] === 'api' && args[1] === '--method' && args[2] === 'GET'));
});

test('CLI: invalid, duplicate, or missing flags return 2 with usage and make zero external calls', async () => {
  const t = await setupCli();
  const h = makeHarness(makeWorld());
  const badArgvs = [
    [],
    ['--list', t.listFile],
    ['--approve-hash', t.approved.hash],
    ['--list', t.listFile, '--approve-hash', t.approved.hash, '--apply'],
    ['--list', t.listFile, '--approve-hash', t.approved.hash, '--bogus'],
    ['--list', t.listFile, '--list', t.listFile, '--approve-hash', t.approved.hash],
    ['--list', t.listFile, '--approve-hash', t.approved.hash, '--phase', 'other'],
    ['--list', '--approve-hash', t.approved.hash],
  ];
  for (const argv of badArgvs) {
    const r = await runCli(argv, t.env, h);
    assert.equal(r.code, 2, argv.join(' '));
    assert.ok(r.lines[0].startsWith('usage: '), argv.join(' '));
  }
  assert.equal(h.ghCalls.length, 0);
  assert.equal(h.writeCalls.length, 0);
  assert.equal(h.events.length, 0);
});

test('CLI dry-run is 100% offline: prints ordered [dry-run] and [manual] lines and never touches scope, keys, holds, or APIs', async () => {
  const t = await setupCli();
  const neverCalled = {
    spawn: () => { throw new Error('spawn must not be called in dry-run'); },
    sourceFactory: () => { throw new Error('sourceFactory must not be called in dry-run'); },
    writeClientFactory: () => { throw new Error('writeClientFactory must not be called in dry-run'); },
  };
  const offlineEnv = { RFACTORY_CONFIG: '/nonexistent/dir', HOME: '/nonexistent' };
  const r = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', '/nonexistent/holds.json', '--factories', '/nonexistent/factories.json',
    '--write-key-file', '/nonexistent/write-key',
  ], offlineEnv, neverCalled);
  assert.equal(r.code, 0);
  assert.deepEqual(r.lines, [
    '[dry-run] delete card E2E-10',
    '[dry-run] delete card E2E-11',
    '[dry-run] delete entry 10',
    '[dry-run] delete entry 11',
    `[dry-run] delete repository ${repoPath(10)}`,
    `[dry-run] archive repository ${repoPath(11)}`,
    '[manual] unregister aifactory project p10',
    '[manual] unregister aifactory project p11',
  ]);

  // wrong approve-hash fails closed with exit 4 and zero external calls
  const badHash = await runCli(['--list', t.listFile, '--approve-hash', '0'.repeat(64)], offlineEnv, neverCalled);
  assert.equal(badHash.code, 4);
  assert.deepEqual(badHash.lines, ['error: approve-hash-mismatch']);

  const nonHexHash = await runCli(['--list', t.listFile, '--approve-hash', 'not-a-sha256'], offlineEnv, neverCalled);
  assert.equal(nonHexHash.code, 4);
  assert.deepEqual(nonHexHash.lines, ['error: approve-hash-mismatch']);
});

test('CLI --apply runs pre-check, ordered CFactory and GitHub deletions, closes clients, and passes post-check', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world);
  const r = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply',
  ], t.env, h);
  assert.equal(r.code, 0, r.lines.join('\n'));
  assert.deepEqual(r.lines, [
    '[applied] delete card E2E-10',
    '[applied] delete card E2E-11',
    '[applied] delete entry 10',
    '[applied] delete entry 11',
    `[applied] delete repository ${repoPath(10)}`,
    `[applied] archive repository ${repoPath(11)}`,
    '[manual] unregister aifactory project p10',
    '[manual] unregister aifactory project p11',
    '[after-check] ok',
  ]);
  assert.deepEqual(h.writeCalls.map((c) => [c.name, c.args]), [
    ['cfactory_delete_card', { card_key: 'E2E-10' }],
    ['cfactory_delete_card', { card_key: 'E2E-11' }],
    ['cfactory_delete_git_repository', { repository_id: 10 }],
    ['cfactory_delete_git_repository', { repository_id: 11 }],
  ]);
  const ghMut = h.ghCalls.filter((c) => c.args[0] === 'repo');
  assert.equal(ghMut.length, 1);
  const tombstone = ghMut[0].args[2];
  assert.match(tombstone, /^olafkfreund\/e2e-20261212-P1-10-rfx-del-[0-9a-f]{32}$/);
  assert.deepEqual(ghMut[0].args, ['repo', 'delete', tombstone, '--yes']);
  const i = h.ghCalls.indexOf(ghMut[0]);
  assert.ok(h.ghCalls[i - 3].args.includes('id=node-10'));
  assert.ok(h.ghCalls[i - 3].args.includes('name=' + tombstone.split('/')[1]));
  assert.deepEqual(h.ghCalls[i - 2].args, ['api', '--method', 'GET', '/repos/' + tombstone + '/forks?per_page=1']);
  assert.deepEqual(h.ghCalls[i - 1].args, ['api', '--method', 'GET', '/repos/' + tombstone]);
  assert.ok(h.events.indexOf('gh:archive-id:node-11') > h.events.indexOf('gh:delete:' + tombstone));
  assert.equal(h.writeCloses.length, 1);
  assert.equal(h.sourceCloses.length, 3);
  // held set 12 and kept entries 1, 2 remain untouched
  assert.deepEqual(world.cfactory.repositories.map((r) => r.id), [1, 2, 12]);
  assert.deepEqual(world.cfactory.cards.map((c) => c.card_key), ['E2E-12']);
});

test('CLI --apply phased workflow (--phase cfactory then --phase github) and --only canaries pass post-check', async () => {
  const world = makeWorld();
  const t = await setupCli(world, { includeWriteKey: false });
  const altKeyFile = t.put('org-admin-key', `${ALT_WRITE_KEY}\n`);

  // Phase A: CFactory only with --write-key-file override
  const hCf = makeHarness(world);
  const rCf = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile,
    '--phase', 'cfactory', '--write-key-file', altKeyFile, '--apply',
  ], t.env, hCf);
  assert.equal(rCf.code, 0, rCf.lines.join('\n'));
  assert.equal(hCf.writeCalls[0].key, ALT_WRITE_KEY);
  assert.equal(hCf.ghCalls.filter((c) => c.args[0] === 'repo').length, 0);
  assert.equal(rCf.lines.at(-1), '[after-check] ok');

  // Phase B: GitHub only — never opens write key or calls writeClientFactory
  const hGh = makeHarness(world);
  const rGh = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile,
    '--phase', 'github', '--apply',
  ], t.env, {
    ...hGh,
    writeClientFactory: () => { throw new Error('writeClientFactory must not run in --phase github'); },
  });
  assert.equal(rGh.code, 0, rGh.lines.join('\n'));
  assert.equal(hGh.events.filter(e => /^gh:(delete:|archive-id:)/.test(e)).length, 2);
  assert.equal(rGh.lines.at(-1), '[after-check] ok');

  // Canary 1: --only single set without a card, --phase cfactory
  const canary1 = makeWorld({ cardsFor: [11, 12] });
  const tc1 = await setupCli(canary1);
  const hc1 = makeHarness(canary1);
  const onlyKey = repoPath(10).toLowerCase();
  const rCanary1 = await runCli([
    '--list', tc1.listFile, '--approve-hash', tc1.approved.hash,
    '--holds', tc1.holdsFile, '--factories', tc1.factoriesFile,
    '--only', onlyKey, '--phase', 'cfactory', '--apply',
  ], tc1.env, hc1);
  assert.equal(rCanary1.code, 0, rCanary1.lines.join('\n'));
  assert.deepEqual(hc1.writeCalls.map((c) => [c.name, c.args]), [
    ['cfactory_delete_git_repository', { repository_id: 10 }],
  ]);
  assert.equal(rCanary1.lines.at(-1), '[after-check] ok');
  assert.deepEqual(canary1.cfactory.repositories.map((r) => r.id), [1, 2, 11, 12]);

  // Canary 2: --only single set with a card, --phase all
  const canary2 = makeWorld();
  const tc2 = await setupCli(canary2);
  const hc2 = makeHarness(canary2);
  const rCanary2 = await runCli([
    '--list', tc2.listFile, '--approve-hash', tc2.approved.hash,
    '--holds', tc2.holdsFile, '--factories', tc2.factoriesFile,
    '--only', onlyKey, '--apply',
  ], tc2.env, hc2);
  assert.equal(rCanary2.code, 0, rCanary2.lines.join('\n'));
  assert.deepEqual(hc2.writeCalls.map((c) => [c.name, c.args]), [
    ['cfactory_delete_card', { card_key: 'E2E-10' }],
    ['cfactory_delete_git_repository', { repository_id: 10 }],
  ]);
  assert.ok(hc2.events.some(e => e.startsWith('gh:delete:' + repoPath(10) + '-rfx-del-')));
  assert.equal(rCanary2.lines.at(-1), '[after-check] ok');
});

test('CLI --apply aborts on pre-check drift with exit 1 and zero mutations', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  // drift: move card E2E-10 to repository 11 before apply
  world.cfactory.cards[0].repository_id = 11;
  const h = makeHarness(world);
  const r = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply',
  ], t.env, h);
  assert.equal(r.code, 1);
  assert.ok(r.lines.some((l) => l.includes('E2E-10')));
  assert.equal(h.writeCalls.length, 0);
  assert.equal(h.ghCalls.filter((c) => c.args[0] === 'repo').length, 0);
});

test('CLI --apply rejects bad write-key files with exit 4, fixed error code, zero mutations, and zero key leakage', async () => {
  const cases = [
    ['mode 0644', (t) => { fs.chmodSync(t.writeKeyFile, 0o644); return []; }, 'write-key-read-failed'],
    ['relative --write-key-file', () => ['--write-key-file', 'relative/write-key'], 'write-key-read-failed'],
    ['directory as write key', (t) => {
      const sub = nodePath.join(t.dir, 'keydir');
      fs.mkdirSync(sub, { mode: 0o700 });
      return ['--write-key-file', sub];
    }, 'write-key-read-failed'],
    ['symlink to read key via --write-key-file', (t) => {
      const link = t.file('link-to-read');
      fs.symlinkSync(t.readKeyFile, link);
      return ['--write-key-file', link];
    }, 'write-key-read-failed'],
    ['symlink to read key via scope.source.write_key_file', (t) => {
      fs.unlinkSync(t.writeKeyFile);
      fs.symlinkSync(t.readKeyFile, t.writeKeyFile);
      return [];
    }, 'key-read-failed'],
    ['invalid write key format', (t) => {
      t.put('bad-key', 'not_a_valid_key_secret_12345678\n');
      return ['--write-key-file', t.file('bad-key')];
    }, 'write-key-read-failed'],
    ['missing write key file', (t) => ['--write-key-file', t.file('does-not-exist')], 'write-key-read-failed'],
  ];
  for (const [label, prep, expectedCode] of cases) {
    const world = makeWorld();
    const t = await setupCli(world);
    const extraFlags = prep(t);
    const h = makeHarness(world);
    const r = await runCli([
      '--list', t.listFile, '--approve-hash', t.approved.hash,
      '--holds', t.holdsFile, '--factories', t.factoriesFile, ...extraFlags, '--apply',
    ], t.env, h);
    assert.equal(r.code, 4, label);
    assert.deepEqual(r.lines, [`error: ${expectedCode}`], label);
    assert.equal(h.writeCalls.length, 0, label);
    assert.equal(h.ghCalls.filter((c) => c.args[0] === 'repo').length, 0, label);
    const joined = r.lines.join('\n');
    assert.ok(!joined.includes(READ_KEY) && !joined.includes(WRITE_KEY), label);
  }
});

test('CLI --apply fails fast on wrong GitHub login, CFactory tool error, timeout, or gh error without leaking keys', async () => {
  // 1. CFactory isError mid-batch containing both keys stops before entries and GitHub
  {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world, {
      onWriteTool: ({ name, args }) => {
        if (name === 'cfactory_delete_card' && args.card_key === 'E2E-11') {
          return { isError: true, content: [{ type: 'text', text: `denied ${WRITE_KEY} ${READ_KEY}` }] };
        }
      },
    });
    const r = await runCli([
      '--list', t.listFile, '--approve-hash', t.approved.hash,
      '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply',
    ], t.env, h);
    assert.equal(r.code, 4);
    assert.deepEqual(r.lines, [
      '[applied] delete card E2E-10',
      '[stopped] after 1/6 actions',
      'error: cfactory-delete-failed',
    ]);
    assert.equal(h.writeCalls.length, 2);
    assert.equal(h.ghCalls.filter((c) => c.args[0] === 'repo').length, 0);
    assert.equal(h.writeCloses.length, 1);
    assert.ok(!r.lines.join('\n').includes(WRITE_KEY));
    assert.ok(!r.lines.join('\n').includes(READ_KEY));
  }

  // 2. CFactory non-JSON reply, { error }, and timeout all fail fast with cfactory-delete-failed
  for (const [label, onWriteTool] of [
    ['non-JSON', () => ({ content: [{ type: 'text', text: 'not-json' }] })],
    ['error body', () => ({ content: [{ type: 'text', text: JSON.stringify({ error: `nope ${WRITE_KEY}` }) }] })],
    ['timeout', () => new Promise(() => {})],
  ]) {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world, { onWriteTool });
    const r = await runCli([
      '--list', t.listFile, '--approve-hash', t.approved.hash,
      '--holds', t.holdsFile, '--factories', t.factoriesFile, '--phase', 'cfactory', '--apply',
    ], t.env, h, { cfactoryTimeoutMs: 20 });
    assert.equal(r.code, 4, label);
    assert.deepEqual(r.lines, ['[stopped] after 0/4 actions', 'error: cfactory-delete-failed'], label);
    assert.equal(h.writeCloses.length, 1, label);
  }

  // 3. Wrong GitHub login before gh mutations aborts before any gh repo delete/archive
  {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world, { writeLogin: 'someone-else' });
    const r = await runCli([
      '--list', t.listFile, '--approve-hash', t.approved.hash,
      '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply',
    ], t.env, h);
    assert.equal(r.code, 4);
    assert.equal(r.lines.at(-2), '[stopped] after 4/6 actions');
    assert.equal(r.lines.at(-1), 'error: github-delete-failed');
    assert.equal(h.ghCalls.filter((c) => c.args[0] === 'repo').length, 0);
  }

  // 4. gh repo delete failure (non-zero exit, spawn error, timeout) mid-batch stops before archive
  for (const [label, failValue] of [
    ['exit 1', 1],
    ['spawn error', new Error('ENOENT')],
    ['timeout', 'hang'],
  ]) {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world, { onGhWrite: ({ verb }) => (verb === 'delete' ? failValue : undefined) });
    const r = await runCli([
      '--list', t.listFile, '--approve-hash', t.approved.hash,
      '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply',
    ], t.env, h, { githubTimeoutMs: 20 });
    assert.equal(r.code, 4, label);
    assert.equal(r.lines.at(-2), '[stopped] after 4/6 actions', label);
    assert.equal(r.lines.at(-1), 'error: github-delete-failed', label);
    assert.equal(h.ghCalls.filter((c) => c.args[0] === 'repo' && c.args[1] === 'archive').length, 0, label);
  }
});

test('CLI pre-check redacts embedded read keys and post-check reports leftover items', async () => {
  const world = makeWorld();
  const t = await setupCli(world);

  // First check: pre-check drift with glued READ_KEY in branch name redacts READ_KEY
  const preDrift = makeHarness(world, { branchName: (name) => (name === repoPath(10) ? `prefix${READ_KEY}` : 'main') });
  const rPre = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile, '--phase', 'cfactory', '--apply',
  ], t.env, preDrift);
  assert.equal(rPre.code, 1);
  assert.ok(rPre.lines.some((l) => l.includes('prefix[redacted]')));
  assert.ok(!rPre.lines.join('\n').includes(READ_KEY));

  // A successful acknowledgment with leftover items still fails the post-check.
  const h = makeHarness(world, { mutateCfactory: false });
  const r = await runCli([
    '--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile, '--phase', 'cfactory', '--apply',
  ], t.env, h);
  assert.equal(r.code, 1);
  assert.ok(r.lines.some((l) => l.includes('remains')));
  assert.ok(r.lines.includes('[manual] unregister aifactory project p10'));
  assert.ok(!r.lines.join('\n').includes(WRITE_KEY));
  assert.ok(!r.lines.join('\n').includes(READ_KEY));
});

function applyArgs(t, ...flags) {
  return ['--list', t.listFile, '--approve-hash', t.approved.hash,
    '--holds', t.holdsFile, '--factories', t.factoriesFile, '--apply', ...flags];
}

test('refuses a name replaced after the phase inventory', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world);
  const spawn = (cmd, args, opts) => {
    if (args.at(-1) === '/user' && !args.includes('--slurp')) {
      world.github.find(r => r.full_name === repoPath(10)).node_id = 'replacement';
    }
    return h.spawn(cmd, args, opts);
  };
  const r = await runCli(applyArgs(t), t.env, h, { spawn });
  assert.equal(r.code, 4);
  assert.ok(world.github.some(r => r.node_id === 'replacement'));
});

test('changing scope mid-inventory cannot redirect the write client', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world);
  const sourceFactory = opts => {
    const scope = JSON.parse(fs.readFileSync(t.file('scope.json')));
    scope.source.mcp_url = 'https://replacement.example/mcp';
    t.put('scope.json', scope);
    return h.sourceFactory(opts);
  };
  const r = await runCli(applyArgs(t), t.env, h, { sourceFactory });
  assert.ok(h.events.includes('write:connect:https://cf.example/mcp'));
  assert.equal(r.code, 4);
  assert.equal(r.lines.at(-1), 'error: scope-read-failed');
  assert.ok(!h.events.includes('write:connect:https://replacement.example/mcp'));
});

test('all stops before GitHub when acknowledged CFactory deletes had no effect', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world, { mutateCfactory: false });
  const r = await runCli(applyArgs(t), t.env, h);
  assert.equal(r.code, 1);
  assert.equal(h.ghCalls.filter(c => c.args[0] === 'repo').length, 0);
});

test('planning refuses lossy mutation identifiers before any output or write', async t => {
  const marker = 'prefix[redacted]';
  const secret = 'prefix' + ALT_WRITE_KEY;
  const cases = [
    ['card key colliding with a kept card', null],
    ['card key requiring redaction', s => { s.cards[0].card_key = secret; s.actions[0] = 'delete card ' + secret; }],
    ['card key with surrounding whitespace', s => { s.cards[0].card_key = ' E2E-10 '; s.actions[0] = 'delete card  E2E-10 '; }],
    ['numeric entry ID', s => { s.entry.id = '10'; }],
    ['ordinary project ID', s => { s.project.id = marker; }],
    ['entry AIFactory ID', s => { s.entry.aifactory_project_id = marker; }],
    ['carried AIFactory ID', (s, r) => {
      s.entry = null;
      s.project = null;
      s.aifactory_project_id = marker;
      r.holds.releases.push({ github: s.key, kind: 'unpaired', by: 'owner', link: COMMENT,
        node_id: s.github.node_id, aifactory_project_id: marker });
      s.actions = [s.actions[0], 'unregister aifactory project ' + marker, s.actions.at(-1)];
    }],
    ['repository full name', s => { s.github.full_name = marker + '/' + s.github.full_name.split('/')[1]; }],
    ['repository node ID', s => { s.github.node_id = marker; }],
    ['node ID requiring redaction', s => { s.github.node_id = secret; }],
    ['tombstone base', s => { s.github.full_name += marker; }],
  ];
  for (const [kind, change] of cases) await t.test(kind, async () => {
    const world = makeWorld();
    if (!change) {
      world.cfactory.cards[0].card_key = secret;
      world.cfactory.cards.push({ ...world.cfactory.cards[0], repository_id: 1, card_key: marker });
    }
    const cli = await setupCli(world);
    const s = cli.approved.sets.find(set => set.entry.id === 10);
    if (change) {
      change(s, cli.approved);
      cli.approved.hash = hashOf(cli.approved);
      cli.put('list.json', cli.approved);
    } else {
      assert.equal(s.cards[0].card_key, marker);
      assert.ok(cli.approved.kept.cards.includes(marker));
    }
    const h = makeHarness(world);
    const args = applyArgs(cli);
    for (const argv of [args, args.slice(0, 4), [...args, '--phase', 'github'], [...args, '--phase', 'cfactory']]) {
      const result = await runCli(argv, cli.env, h);
      assert.equal(h.writeCalls.length, 0);
      assert.deepEqual(result, { code: 4, lines: ['error: invalid-plan'] });
      assert.equal(h.events.length, 0);
      assert.equal(h.ghCalls.length, 0);
    }
    if (!change) assert.ok(world.cfactory.cards.some(c => c.repository_id === 1 && c.card_key === marker));
  });
});

test('canary handoff binds the surviving repository and manual ID into the next approval', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const only = repoPath(10).toLowerCase();
  const h = makeHarness(world);
  assert.equal((await runCli(applyArgs(t, '--phase', 'cfactory', '--only', only), t.env, h)).code, 0);
  for (const kind of ['unpaired', 'not-checked']) {
    world.holds.releases.push({ github: only, kind, by: 'owner', link: COMMENT,
      ...(kind === 'unpaired' ? { node_id: 'node-10', aifactory_project_id: 'p10' } : {}) });
  }
  const next = await takeInventory({ holds: world.holds, factories: world.factories, env: t.env,
    spawn: h.spawn, sourceFactory: h.sourceFactory });
  const mismatched = structuredClone(next);
  mismatched.holds.releases.find(line => line.kind === 'unpaired').aifactory_project_id = 'different';
  mismatched.hash = hashOf(mismatched);
  assert.throws(() => buildRemovalPlan(mismatched, { only }), /invalid-plan/);
  const plan = buildRemovalPlan(next, { only });
  assert.deepEqual(plan.manual.map(m => m.projectId), ['p10']);
  assert.deepEqual(plan.steps.map(s => s.nodeId), ['node-10']);
  const list = t.put('bulk.json', next);
  t.put('holds.json', world.holds);
  const bulk = makeHarness(world, {
    onGhWrite: ({ fullName }) => fullName.startsWith(repoPath(10) + '-rfx-del-') ? 0 : undefined,
  });
  const bulkResult = await runCli(applyArgs({ ...t, listFile: list, approved: next }), t.env, bulk);
  assert.equal(bulkResult.code, 1);
  const lines = [];
  const afterArgs = ['--check', list, '--after', '--holds', t.holdsFile, '--factories', t.factoriesFile];
  const check = () => inventoryMain(afterArgs, t.env, line => lines.push(line), h);
  assert.equal(await check(), 1);
  assert.deepEqual(lines, ['changed ' + only + ' repository remains']);
  world.github = world.github.filter(r => r.node_id !== 'node-10');
  assert.equal(await check(), 0);
});

test('only rejects a project shared with another eligible set', () => {
  const r = fixture();
  r.sets[1].project = r.sets[0].project;
  r.sets[0].project.repository_ids.push(11);
  r.hash = hashOf(r);
  assert.throws(() => buildRemovalPlan(r, { only: r.sets[0].key }), /shared-project/);
});

test('planner rejects malformed kept projects and default repository IDs', () => {
  for (const change of [r => { r.kept.projects = {}; }, r => { r.default_repository_id = '1'; }]) {
    const r = fixture();
    change(r);
    r.hash = hashOf(r);
    assert.throws(() => buildRemovalPlan(r), /^Error: invalid-plan$/);
  }
});

test('inventory JSON and Markdown redact embedded write-key shapes', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world, { branchName: () => 'branch' + ALT_WRITE_KEY });
  const markdown = [];
  const output = t.file('embedded.json');
  assert.equal(await inventoryMain(['--holds', t.holdsFile, '--out', output], t.env, l => markdown.push(l), h), 0);
  for (const rendered of [fs.readFileSync(output, 'utf8'), markdown.join('\n')]) {
    assert.ok(rendered.includes('branch[redacted]'));
    assert.ok(!rendered.includes(ALT_WRITE_KEY));
  }
});

for (const running of [true, false]) {
  test(running ? 'running carried project stays held' : 'archive recovery keeps identity and manual action', async () => {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world);
    const key = repoPath(11).toLowerCase();
    assert.equal((await runCli(applyArgs(t, '--phase', 'cfactory', '--only', key), t.env, h)).code, 0);
    world.holds.archive = [{ github: key, by: 'owner', link: COMMENT }];
    world.holds.releases = [{ github: key, kind: 'unpaired', by: 'owner', link: COMMENT,
      node_id: 'node-11', aifactory_project_id: 'p11' }];
    world.factories.p11.pfactory.running = running;
    const record = await takeInventory({ ...h, env: t.env, factories: world.factories, holds: world.holds });
    const set = record.sets.find(s => s.key === key);
    assert.equal(set.state, running ? 'held' : 'archive');
    assert.deepEqual(set.reasons, running ? ['running-work'] : []);
    assert.deepEqual(set.actions, running ? [] : ['unregister aifactory project p11', 'archive repository ' + repoPath(11)]);
    assert.equal(set.github.node_id, 'node-11');
    if (!running) {
      t.put('archive.json', record);
      t.put('holds.json', world.holds);
      world.factories.p11.pfactory.running = true;
      t.put('factories.json', world.factories);
      const changed = await runCli(applyArgs({ ...t, approved: record, listFile: t.file('archive.json') },
        '--only', key, '--phase', 'github'), t.env, h);
      assert.equal(changed.code, 1);
      assert.ok(!world.github.find(r => r.node_id === 'node-11').archived);
    }
  });
}

test('refuses deletion when the tombstone lookup returns a different node ID', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world);
  const spawn = (cmd, args, opts) => {
    if (args.at(-1).startsWith('/repos/') && args.at(-1).includes('-rfx-del-') && !args.at(-1).includes('/forks?')) {
      world.github.find(r => '/repos/' + r.full_name === args.at(-1)).node_id = 'replacement';
    }
    return h.spawn(cmd, args, opts);
  };
  const r = await runCli(applyArgs(t), t.env, h, { spawn });
  assert.equal(r.code, 4);
  assert.equal(r.lines.at(-1), 'error: github-delete-failed');
  assert.ok(!h.events.some(e => e.startsWith('gh:delete:') || e.startsWith('gh:archive-id:')));
});

for (const phase of ['github', 'all']) {
  test(`ordinary bulk project's running work blocks GitHub mutations in ${phase}`, async () => {
    const world = makeWorld();
    const t = await setupCli(world);
    const refresh = () => {
      world.factories.p11.tfactory.running = true;
      t.put('factories.json', world.factories);
    };
    if (phase === 'github') {
      const cf = await runCli(applyArgs(t, '--phase', 'cfactory'), t.env, makeHarness(world));
      assert.equal(cf.code, 0);
      refresh();
    }
    const h = makeHarness(world, { onWriteTool: () => { refresh(); } });
    const result = await runCli(applyArgs(t, '--phase', phase), t.env, h);
    assert.equal(h.ghCalls.filter(c => c.args[1] === 'graphql' || c.args[0] === 'repo').length, 0);
    assert.equal(result.code, 1);
    assert.ok(result.lines.includes('changed ' + repoPath(11).toLowerCase() + ' factory eligibility'));
  });
}

test('95-character name produces a recognizable 100-character tombstone with full nonce', async () => {
  const world = makeWorld();
  const name = 'e2e-20261212-P1-'.padEnd(95, '7');
  const fullName = 'olafkfreund/' + name;
  world.cfactory.repositories.find(r => r.id === 10).project = fullName;
  world.github.find(r => r.node_id === 'node-10').full_name = fullName;
  const t = await setupCli(world);
  const h = makeHarness(world, { onGhWrite: () => 1 });
  const result = await runCli(applyArgs(t), t.env, h);
  assert.equal(result.code, 4);
  const tombstone = world.github.find(r => r.node_id === 'node-10').full_name.split('/')[1];
  assert.equal(tombstone.length, 100);
  assert.equal(tombstone.slice(0, 59), name.slice(0, 59));
  assert.match(tombstone.slice(59), /^-rfx-del-[0-9a-f]{32}$/);
  await assert.rejects(takeInventory({ ...h, env: t.env, holds: world.holds, factories: world.factories }), /inventory-ambiguous/);
});

test('planning refuses an impossible source name for a delete tombstone', () => {
  const r = fixture();
  const s = r.sets[0];
  s.github.full_name = s.github.full_name.split('/')[0] + '/' + 'e2e-20261212-P1-'.padEnd(101, '9');
  s.key = s.github.full_name.toLowerCase();
  s.entry.project = s.github.full_name;
  s.actions[s.actions.length - 1] = 'delete repository ' + s.github.full_name;
  r.hash = hashOf(r);
  assert.throws(() => buildRemovalPlan(r), /invalid-plan/);
});

test('an archived delete target is rejected before dry-run output or apply', async () => {
  const world = makeWorld();
  world.github.find(r => r.node_id === 'node-10').archived = true;
  const t = await setupCli(world);
  const h = makeHarness(world);
  for (const args of [applyArgs(t).slice(0, 4), applyArgs(t, '--phase', 'cfactory')]) {
    const result = await runCli(args, t.env, h);
    assert.deepEqual(result, { code: 4, lines: ['error: invalid-plan'] });
    assert.equal(h.events.length, 0);
  }
});

test('archive-only reconciliation verifies a repository that is already archived', async () => {
  const world = makeWorld();
  world.github.find(r => r.node_id === 'node-11').archived = true;
  const t = await setupCli(world);
  const h = makeHarness(world);
  const result = await runCli(applyArgs(t, '--only', repoPath(11).toLowerCase()), t.env, h);
  assert.equal(result.code, 0);
  assert.ok(h.ghCalls.some(c => c.args.at(-1) === '/repos/' + repoPath(11)));
  assert.ok(!h.ghCalls.some(c => c.args[1] === 'graphql' || c.args[0] === 'repo'));
});

for (const loss of ['missing --factories', 'missing project row', 'checked changed to false']) {
  test(`ordinary factory evidence blocks GitHub mutations: ${loss}`, async () => {
    const world = makeWorld();
    // Keep held sets identical even when the entire observations file is omitted.
    delete world.factories.p12;
    const t = await setupCli(world);
    const cf = await runCli(applyArgs(t, '--phase', 'cfactory'), t.env, makeHarness(world));
    assert.equal(cf.code, 0);

    const args = applyArgs(t, '--phase', 'github');
    if (loss === 'missing --factories') args.splice(args.indexOf('--factories'), 2);
    if (loss === 'missing project row') delete world.factories.p11;
    if (loss === 'checked changed to false') world.factories.p11.tfactory.checked = false;
    t.put('factories.json', world.factories);
    const h = makeHarness(world);
    const r = await runCli(args, t.env, h);
    assert.equal(h.ghCalls.filter(c => c.args[1] === 'graphql' || c.args[0] === 'repo').length, 0);
    assert.equal(r.code, 1);
    assert.ok(r.lines.includes('changed ' + repoPath(11).toLowerCase() + ' factory eligibility'));
  });
}

test('final lookup leaves an archived tombstone for recovery', async () => {
  const world = makeWorld();
  const t = await setupCli(world);
  const h = makeHarness(world);
  const spawn = (cmd, args, opts) => {
    const endpoint = args.at(-1);
    if (endpoint.startsWith('/repos/') && endpoint.includes('-rfx-del-') && !endpoint.includes('/forks?')) {
      world.github.find(r => '/repos/' + r.full_name === endpoint).archived = true;
    }
    return h.spawn(cmd, args, opts);
  };
  const r = await runCli(applyArgs(t), t.env, h, { spawn });
  assert.ok(!h.ghCalls.some(c => c.args[0] === 'repo' && c.args[1] === 'delete'));
  assert.equal(r.code, 4);
  assert.equal(r.lines.at(-1), 'error: github-delete-failed');
  const repo = world.github.find(r => r.node_id === 'node-10');
  assert.match(repo.full_name, /-rfx-del-[0-9a-f]{32}$/);
  assert.equal(repo.archived, true);
});

test('unchanged approved not-checked release survives factory normalization', async () => {
  const world = makeWorld();
  delete world.factories.p11.tfactory;
  world.holds.releases.push({ repository_id: 11, kind: 'not-checked', by: 'owner', link: COMMENT });
  const t = await setupCli(world);
  const h = makeHarness(world);
  assert.equal((await runCli(applyArgs(t, '--phase', 'cfactory'), t.env, h)).code, 0);
  world.factories.p11.tfactory = { checked: false, running: false };
  t.put('factories.json', world.factories);
  const r = await runCli(applyArgs(t, '--phase', 'github'), t.env, h);
  assert.equal(r.code, 0, r.lines.join('\n'));
  assert.equal(world.github.find(repo => repo.node_id === 'node-11').archived, true);
});

test('planning rejects a redacted project ID even with an approved inspection gap', async () => {
  const world = makeWorld();
  const raw = 'prefix' + ALT_WRITE_KEY;
  world.cfactory.repositories.find(r => r.id === 10).aifactory_project_id = raw;
  world.cfactory.projects.find(p => p.id === 'p10').id = raw;
  world.holds.releases.push({ repository_id: 10, kind: 'not-checked', by: 'owner', link: COMMENT });
  const t = await setupCli(world);
  assert.equal(t.approved.sets.find(s => s.entry.id === 10).project.id, 'prefix[redacted]');
  world.factories[raw] = { pfactory: { checked: false, running: true } };
  t.put('factories.json', world.factories);
  const h = makeHarness(world);
  for (const args of [applyArgs(t).slice(0, 4), applyArgs(t)]) {
    const result = await runCli(args, t.env, h);
    assert.deepEqual(result, { code: 4, lines: ['error: invalid-plan'] });
    assert.equal(h.events.length, 0);
    assert.equal(h.ghCalls.length, 0);
  }
});

test('planning refuses inconsistent entry and project IDs', () => {
  const approved = fixture();
  approved.sets[0].project.id = 'different';
  approved.hash = hashOf(approved);
  assert.throws(() => buildRemovalPlan(approved), /invalid-plan/);
});

for (const decision of ['hold', 'archive']) {
  test(`a new ${decision} decision at the all-phase boundary stops GitHub writes`, async () => {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world, { onWriteTool: ({ name, args }) => {
      if (name !== 'cfactory_delete_git_repository' || args.repository_id !== 10) return;
      if (decision === 'hold') world.holds.holds.push({ github: repoPath(10), reason: 'owner paused' });
      else world.holds.archive.push({ github: repoPath(10), by: 'owner', link: COMMENT });
      t.put('holds.json', world.holds);
    } });
    const r = await runCli(applyArgs(t, '--phase', 'all'), t.env, h);
    assert.equal(h.writeCalls.length, 4);
    assert.equal(h.ghCalls.filter(c => c.args[1] === 'graphql' || c.args[0] === 'repo').length, 0);
    assert.equal(r.code, 1);
    assert.ok(r.lines.includes('changed holds'));
  });
}

test('inventory fork count prohibits deletion while allowing archive', async () => {
  const world = makeWorld();
  world.github.find(r => r.node_id === 'node-10').forks_count = 1;
  world.github.find(r => r.node_id === 'node-11').forks_count = 2;
  const { approved } = await setupCli(world);
  assert.equal(approved.sets.find(s => s.entry.id === 10).github.forks_count, 1);
  assert.throws(() => buildRemovalPlan(approved), /invalid-plan/);
  assert.ok(buildRemovalPlan(approved, { only: repoPath(11).toLowerCase() }).steps.some(s => s.kind === 'github_archive_repo'));
});

for (const change of [{ forks_count: 1 }, { forks: [{ id: 99 }] }]) {
  test('final lookup refuses tombstone with ' + Object.keys(change)[0], async () => {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world);
    const spawn = (cmd, args, opts) => {
      if (args.at(-1).startsWith('/repos/') && args.at(-1).includes('-rfx-del-')) {
        Object.assign(world.github.find(r => r.node_id === 'node-10'), change);
      }
      return h.spawn(cmd, args, opts);
    };
    const r = await runCli(applyArgs(t), t.env, h, { spawn });
    assert.equal(r.code, 4);
    assert.ok(!h.events.some(e => e.startsWith('gh:delete:')));
    assert.match(world.github.find(repo => repo.node_id === 'node-10').full_name, /-rfx-del-/);
  });
}

for (const writeTenant of ['tenant-b', null]) {
  test('tenant check blocks mutations for ' + writeTenant, async () => {
    const world = makeWorld();
    const t = await setupCli(world);
    const h = makeHarness(world, { writeTenant });
    const r = await runCli(applyArgs(t), t.env, h);
    assert.equal(h.writeCalls.length, 0);
    assert.equal(r.code, 4);
    assert.deepEqual(h.events.filter(e => e.startsWith('tenant-read:')), ['tenant-read:read', 'tenant-read:write']);
    assert.ok(!h.ghCalls.some(c => c.args[1] === 'graphql' || c.args[0] === 'repo'));
  });
}

test('unrelated removal preserves both nodes when a released canary name is occupied', async () => {
  const world = makeWorld();
  const original = repoPath(10);
  const saved = world.github.find(r => r.full_name === original);
  saved.full_name += '-rfx-del-' + 'c'.repeat(32);
  world.github.push({ full_name: original, node_id: 'replacement', archived: false, forks_count: 0 });
  world.cfactory.repositories = world.cfactory.repositories.filter(r => r.id !== 10);
  world.cfactory.projects = world.cfactory.projects.filter(p => p.id !== 'p10');
  world.cfactory.cards = world.cfactory.cards.filter(c => c.repository_id !== 10);
  world.holds.releases.push({ github: original, node_id: saved.node_id, aifactory_project_id: 'p10',
    kind: 'unpaired', by: 'owner', link: COMMENT });
  const t = await setupCli(world);
  assert.equal(t.approved.sets.find(s => s.key === original.toLowerCase()).state, 'tombstone-orphan');
  const h = makeHarness(world);
  const r = await runCli(applyArgs(t), t.env, h);
  assert.equal(r.code, 0, r.lines.join('\n'));
  assert.deepEqual(h.events.filter(e => /^gh:(rename|delete|archive-id):/.test(e)), ['gh:archive-id:node-11']);
  assert.ok(world.github.some(repo => repo.full_name === original && repo.node_id === 'replacement'));
  assert.ok(world.github.some(repo => repo.full_name === saved.full_name && repo.node_id === 'node-10'));
});
