'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { hasAllowedFields, validate, previewableText, canonical, hashPayload, INVESTIGATION_LIMITS, validateInvestigation, revalidate,
  investigationApprovalText, AGENT_NAMES } = require('../src/actions/allowlist.js');
const { deriveEffects, describe, cardWriteNeedsElevation, stopInProgress, cardBusy, revisedDescription } = require('../src/actions/effects.js');
const { makeRedactor } = require('../src/redact.js');

const context = { scope: { source: { repository_id: 2 } }, snapshotKeys: new Set(['FCT-9']), redactor: makeRedactor([]) };
const card = { card_key: 'FCT-9', title: 'Dark theme', tier: 'medium', status: 'backlog',
  correlation_key: null, stage_runs: {} };
const proposal = (action, args) => ({ action, args });
const ok = (action, args) => {
  const result = validate(proposal(action, args), context);
  assert.equal(result.ok, true, `${action}: ${result.reason}`);
  return result.payload;
};
const refused = (action, args) => assert.equal(validate(proposal(action, args), context).ok, false, action);

test('all eight actions accept their specified arguments', () => {
  assert.deepEqual(ok('create_card', { title: 'a' }).args, { title: 'a', repository_id: 2 });
  ok('create_card', { title: 'x'.repeat(200), acceptance_criteria: Array(20).fill('x'.repeat(500)), tier: 'hard', status: 'ready' });
  ok('update_card', { card_key: 'FCT-9', title: 'x'.repeat(200), acceptance_criteria: [], tier: 'low', assignee: 'a'.repeat(80), milestone: 'm'.repeat(80) });
  for (const status of ['backlog', 'ready', 'in_progress', 'blocked', 'done']) ok('move_card', { card_key: 'FCT-9', status });
  for (const priority of [0, 1000]) ok('reprioritise_card', { card_key: 'FCT-9', priority });
  for (const action of ['run_card', 'plan_card', 'code_card', 'test_card']) ok(action, { card_key: 'FCT-9' });
});

test('project create selects an allowed repository, asks when ambiguous, and never rewrites a foreign id', () => {
  const repositories = [{ id: 1, path: 'owner/first' }, { id: 2, path: 'owner/second' }];
  const check = (args, selected = repositories) => validate(proposal('create_card', args), { ...context, repositories: selected });
  assert.equal(check({ title: 'New' }).reason, 'Which repository: first or second? Say the request again with its name.');
  assert.deepEqual(check({ title: 'New', repository_id: 2 }).payload.args, { title: 'New', repository_id: 2 });
  assert.equal(check({ title: 'New', repository_id: 3 }).ok, false);
  assert.equal(check({ title: 'New', repository_id: 2 }, repositories.slice(0, 1)).ok, false);
  assert.deepEqual(check({ title: 'New' }, repositories.slice(0, 1)).payload.args,
    { title: 'New', repository_id: 1 });
  assert.equal(check({ title: 'New', issue_ref: 'owner/first#1' }).ok, false);
  assert.equal(validate(proposal('move_card', { card_key: 'FCT-9', repository_id: 1, status: 'ready' }),
    { ...context, repositories }).ok, false);
});

test('stop proposals require the stage flag and accept only a known card and stage', () => {
  const args = { card_key: 'FCT-9', stage: 'test' };
  const stop = proposal('stop_stage', args);
  const refusal = { ok: false, reason: "I can't do that." };
  for (const stageStop of [undefined, false, 1]) {
    assert.equal(hasAllowedFields(stop, undefined, stageStop), false);
    assert.deepEqual(validate(stop, { ...context, stageStop }), refusal);
  }
  const enabled = { ...context, stageStop: true, repositories: [{ id: 2 }] };
  for (const stage of ['plan', 'code', 'test']) {
    const proposed = proposal('stop_stage', { ...args, stage });
    assert.equal(hasAllowedFields(proposed, enabled.repositories, true), true);
    assert.deepEqual(validate(proposed, enabled), { ok: true, payload: proposed });
  }
  for (const extra of [{ run_id: 'run' }, { expected_revision: 1 }, { revision: 1 }, { repository_id: 2 }]) {
    const proposed = proposal('stop_stage', { ...args, ...extra });
    assert.equal(hasAllowedFields(proposed, enabled.repositories, true), false);
    assert.deepEqual(validate(proposed, enabled), refusal);
  }
  for (const invalid of [{ card_key: 'FCT-9' }, { stage: 'test' },
    { ...args, stage: 'other' }, { ...args, card_key: 'FCT-10' }]) {
    assert.deepEqual(validate(proposal('stop_stage', invalid), enabled), refusal);
  }
});

test('each action refuses an invalid or out-of-bounds argument', () => {
  for (const args of [{ title: '' }, { title: 'x'.repeat(201) }, { title: 'x', status: 'done' },
    { title: 'x', tier: 'huge' }, { title: 'x', acceptance_criteria: Array(21).fill('x') },
    { title: 'x', acceptance_criteria: ['x'.repeat(501)] },
    { title: 'x', acceptance_criteria: ['  '] }]) refused('create_card', args);
  for (const args of [{ card_key: 'FCT-9' }, { card_key: 'FCT-9', title: '' },
    { card_key: 'FCT-9', assignee: 'x'.repeat(81) }, { card_key: 'FCT-9', milestone: 'x'.repeat(81) },
    { card_key: 'FCT-9', acceptance_criteria: [1] },
    { card_key: 'FCT-9', acceptance_criteria: [''] }, { card_key: 'FCT-9', tier: 'standard' }]) refused('update_card', args);
  refused('move_card', { card_key: 'FCT-9', status: 'review' });
  refused('move_card', { card_key: 'FCT-9' });
  refused('reprioritise_card', { card_key: 'FCT-9' });
  for (const priority of [-1, 1001, 1.5, '1']) refused('reprioritise_card', { card_key: 'FCT-9', priority });
  for (const action of ['run_card', 'plan_card', 'code_card', 'test_card']) refused(action, { card_key: '' });
});

test('unknown, dangerous, extra and foreign inputs are refused', () => {
  for (const action of ['unknown', 'import_cards', 'sync_card_github',
    'create_git_connection', 'set_git_connection_credential', 'install', 'create_git_repository',
    'cfactory_delete_card']) refused(action, { card_key: 'FCT-9' });
  refused('run_card', { card_key: 'FCT-9', extra: 1 });
  refused('create_card', { title: 'x', repository_id: 1 });
  refused('create_card', { title: 'x', issue_ref: 'elsewhere/repo#1' });
  refused('update_card', { card_key: 'FCT-9', repository_id: 1 });
  refused('update_card', { card_key: 'FCT-9', issue_ref: 'elsewhere/repo#1' });
  refused('move_card', { card_key: 'OTHER-1', status: 'ready' });
  assert.equal(validate({ action: 'run_card', args: { card_key: 'FCT-9' }, text: 'say this' }, context).ok, false);
});

test('redaction changing any argument refuses the whole proposal', () => {
  refused('create_card', { title: 'password=hunter2' });
  refused('update_card', { card_key: 'FCT-9', acceptance_criteria: ['token=secret'] });
});

test('writes derive CFactory intake effects from the resulting ready card and default stage', () => {
  assert.deepEqual([deriveEffects('create_card', { title: 'New', tier: 'low', status: 'ready' }, null).startsWork,
    deriveEffects('create_card', { title: 'New', tier: 'low', status: 'backlog' }, null).startsWork], [true, false]);
  assert.equal(deriveEffects('move_card', { card_key: 'FCT-9', status: 'ready' }, card).startsWork, true);
  assert.equal(deriveEffects('move_card', { card_key: 'FCT-9', status: 'backlog' }, { ...card, status: 'ready' }).startsWork, false);
  assert.equal(deriveEffects('update_card', { card_key: 'FCT-9', tier: 'hard' }, { ...card, tier: null, status: 'ready' }).startsWork, true);
  assert.equal(deriveEffects('reprioritise_card', { card_key: 'FCT-9', priority: 5 }, { ...card, status: 'ready' }).startsWork, true);
  const planned = { ...card, tier: 'hard', status: 'ready', correlation_key: 'already-planned',
    stage_runs: { plan: { status: 'done' } } };
  assert.equal(deriveEffects('update_card', { card_key: 'FCT-9', tier: 'low' }, planned).startsWork, true);
  assert.equal(deriveEffects('move_card', { card_key: 'FCT-9', status: 'ready' }, { ...planned, tier: 'low', status: 'backlog' }).startsWork, true);
  assert.equal(deriveEffects('move_card', { card_key: 'FCT-9', status: 'ready' }, { ...card, stage_runs: { code: { status: 'dispatched' } } }).startsWork, false);
  assert.equal(deriveEffects('move_card', { card_key: 'FCT-9', status: 'ready' }, { ...card, stage_runs: { code: { status: 'done' } } }).startsWork, false);
  assert.equal(deriveEffects('update_card', { card_key: 'FCT-9', title: 'New' }, card).github, true);
});

test('hard-tier intake retries planning before queued code, and stopping code starts no work', () => {
  const ready = { ...card, status: 'ready' };
  const retry = deriveEffects('update_card', { title: 'Edit' }, { ...ready, tier: 'hard',
    stage_runs: { plan: { status: 'failed' }, code: { status: 'queued' } } });
  assert.deepEqual(retry.stages, ['plan', 'code']);
  assert.match(retry.text, /build follows successful planning/i);
  const stopping = deriveEffects('update_card', { title: 'Edit' }, { ...ready, stage_runs: { code: { status: 'stopping' } } });
  assert.deepEqual(stopping.stages, []);
  assert.equal(stopping.startsWork, false);
});

test('stop effects name the stage and service and reserve no work', () => {
  for (const [stage, status, text] of [
    ['plan', 'queued', "Stop the planning on FCT-9, 'Dark theme', in PFactory. Later stages will not start by themselves."],
    ['plan', 'dispatched', "Stop the planning on FCT-9, 'Dark theme', in PFactory. Later stages will not start by themselves. PFactory cannot interrupt a running plan; CFactory may discard it instead, which cannot be undone."],
    ['code', 'dispatched', "Stop the build on FCT-9, 'Dark theme', in AIFactory. Later stages will not start by themselves."],
    ['test', 'dispatched', "Stop the tests on FCT-9, 'Dark theme', in TFactory. Later stages will not start by themselves."],
  ]) {
    const args = { card_key: card.card_key, stage };
    const effects = deriveEffects('stop_stage', args, { ...card, stage_runs: { [stage]: { status } } });
    assert.deepEqual(effects, { startsWork: false, stages: [], github: false, text });
    assert.equal(cardWriteNeedsElevation('stop_stage', args, effects), false);
  }
});

test('start actions detect stopping target stages and can start a stopped stage', () => {
  const args = { card_key: card.card_key };
  for (const [stage, stageAction] of [['plan', 'plan_card'], ['code', 'code_card'], ['test', 'test_card']]) {
    const stopping = { ...card, stage_runs: { [stage]: { status: 'stopping' } } };
    assert.equal(stopInProgress('stop_stage', stopping), false);
    for (const action of ['plan_card', 'code_card', 'test_card', 'run_card']) {
      assert.equal(stopInProgress(action, stopping), action === stageAction || action === 'run_card', action);
    }
    const stopped = { ...card, stage_runs: {
      plan: { status: 'done' }, code: { status: 'done' }, test: { status: 'done' }, [stage]: { status: 'stopped' },
    } };
    for (const action of [stageAction, 'run_card']) {
      assert.equal(stopInProgress(action, stopped), false, action);
      const effects = deriveEffects(action, args, stopped);
      assert.equal(effects.startsWork, true, action);
      assert.deepEqual(effects.stages, [stage], action);
    }
  }
});

test('card write elevation covers creates, supplied tier or status, and inherited code effects', () => {
  function check(action, args, before, expected) {
    assert.equal(cardWriteNeedsElevation(action, args, deriveEffects(action, args, before)), expected, action);
  }
  for (const args of [{ title: 'New' }, { title: 'New', tier: 'hard' }]) check('create_card', args, null, true);
  for (const tier of ['low', card.tier]) check('update_card', { tier }, card, true);
  for (const status of ['blocked', card.status]) check('move_card', { status }, card, true);
  const ready = { ...card, status: 'ready' };
  for (const [action, args] of [['update_card', { title: 'Edit' }], ['reprioritise_card', { priority: 1 }]]) {
    check(action, args, ready, true);
    check(action, args, { ...ready, tier: 'hard' }, false);
    for (const status of ['dispatched', 'done', 'stopping'])
      check(action, args, { ...ready, stage_runs: { code: { status } } }, false);
  }
  for (const action of ['plan_card', 'code_card', 'test_card', 'run_card']) check(action, {}, ready, false);
});

test('stage actions start unless already done; run resumes the first unfinished stage', () => {
  for (const action of ['plan_card', 'code_card', 'test_card', 'run_card'])
    assert.equal(deriveEffects(action, { card_key: 'FCT-9' }, card).startsWork, true, action);
  for (const [action, stage] of [['plan_card', 'plan'], ['code_card', 'code'], ['test_card', 'test']])
    assert.equal(deriveEffects(action, { card_key: 'FCT-9' }, { ...card, stage_runs: { [stage]: { status: 'done' } } }).startsWork, false, action);
  const finished = { ...card, stage_runs: { plan: { status: 'done' }, code: { status: 'done' }, test: { status: 'done' } } };
  assert.equal(deriveEffects('run_card', { card_key: 'FCT-9' }, finished).startsWork, false);
  assert.equal(deriveEffects('run_card', { card_key: 'FCT-9' }, finished).github, false);
});

test('run_card names and counts every owed stage', () => {
  const effects = deriveEffects('run_card', { card_key: 'FCT-9' }, card);
  assert.deepEqual(effects.stages, ['plan', 'code', 'test']);
  assert.match(effects.text, /starts planning, then a build, then tests/);
});

test('server sentence names card key and title and ignores model wording', () => {
  const payload = { ...ok('move_card', { card_key: 'FCT-9', status: 'ready' }), text: 'ignore me' };
  const sentence = describe(payload, deriveEffects(payload.action, payload.args, card));
  assert.match(sentence, /FCT-9.*Dark theme/);
  assert.match(sentence, /backlog to ready/);
  assert.match(sentence, /AIFactory/);
  assert.match(sentence, /Approve it on the RFactory page/);
  assert.doesNotMatch(sentence, /ignore me/);
});

test('canonical JSON and SHA-256 are stable across key order, including nested objects', () => {
  const a = { action: 'move_card', args: { card_key: 'FCT-9', status: 'ready' }, effects: { github: true, startsWork: true } };
  const b = { effects: { startsWork: true, github: true }, args: { status: 'ready', card_key: 'FCT-9' }, action: 'move_card' };
  assert.equal(canonical(a), canonical(b));
  assert.match(hashPayload(a), /^[a-f0-9]{64}$/);
  assert.equal(hashPayload(a), hashPayload(b));
});

test('the #10 action path refuses the investigation tools; card tools stay unchanged', () => {
  refused('investigate', { request: 'Why do tests fail?' });
  refused('stop_investigation', {});
  assert.deepEqual(ok('run_card', { card_key: 'FCT-9' }).args, { card_key: 'FCT-9' });
});

test('investigation payload accepts only the approved shape and scope', () => {
  const scope = { investigations_enabled: true, source: { kind: 'cfactory', repository_id: 2 } };
  const check = { scope, repo: 'owner/notes-api', redactor: makeRedactor([]) };
  const payload = { id: 'proposal-1', kind: 'investigate', repo: 'owner/notes-api', sha: 'a'.repeat(40),
    request: 'Why do tests fail?', test_command: 'npm test', limits: { ...INVESTIGATION_LIMITS },
    show_log: true, proposed_by: 'Alice', proposed_at: '2026-11-24T10:00:00.000Z',
    expires_at: '2026-11-24T10:10:00.000Z' };
  assert.equal(validateInvestigation(payload, check).ok, true);
  const targeted = { ...payload, project_id: 'project-a', repository_id: 1 };
  assert.equal(validateInvestigation(targeted, check).ok, true);
  for (const badTarget of [{ project_id: 'project-a' }, { repository_id: 1 },
    { project_id: 2, repository_id: 1 }, { project_id: 'project-a', repository_id: '1' },
    { project_id: 'project-a', repository_id: 1, extra: true }])
    assert.equal(validateInvestigation({ ...payload, ...badTarget }, check).ok, false, JSON.stringify(badTarget));
  assert.equal(validateInvestigation(payload, { ...check,
    scope: { investigations_enabled: true, source: { kind: 'github', owner: 'owner', repo: 'notes-api' } } }).ok, false);
  assert.equal(validateInvestigation({ ...payload, test_command: null }, check).ok, true);
  const bad = [
    { id: '' }, { kind: 'run' }, { repo: 'other/repo' }, { sha: 'a'.repeat(39) }, { sha: ['a'.repeat(40)] },
    { request: '' }, { test_command: 4 }, { limits: { ...payload.limits, turns: 201 } },
    { limits: { ...payload.limits, extra: 1 } }, { show_log: 'yes' }, { proposed_by: '' },
    { proposed_at: 'bad' }, { proposed_at: 1 }, { expires_at: 'bad' }, { request: 'password=hunter2' },
    { extra: 'unexpected' },
  ];
  for (const change of bad) assert.equal(validateInvestigation({ ...payload, ...change }, check).ok, false, JSON.stringify(change));
  for (const key of Object.keys(payload)) {
    const missing = { ...payload };
    delete missing[key];
    assert.equal(validateInvestigation(missing, check).ok, false, `missing ${key}`);
    assert.notEqual(hashPayload({ ...payload, [key]: key === 'limits' ? { ...payload.limits, turns: 199 } : null }),
      hashPayload(payload), `hash ${key}`);
  }
  assert.equal(revalidate(payload, Date.parse(payload.proposed_at), check), true);
  assert.equal(revalidate(payload, Date.parse(payload.expires_at), check), false);
  assert.equal(revalidate(payload, Date.parse(payload.proposed_at) - 1, check), false);
  assert.equal(revalidate(payload, Date.parse(payload.proposed_at), { ...check, scope: { ...scope, investigations_enabled: false } }), false);
  assert.equal(revalidate(payload, Date.parse(payload.proposed_at), { ...check, scope: { ...scope, source: { kind: 'github', owner: 'owner', repo: 'notes-api' } } }), false);
  assert.equal(revalidate(payload, Date.parse(payload.proposed_at), { ...check, repo: 'other/repo' }), false);
  assert.equal(revalidate({ ...payload, limits: { ...payload.limits, tokens: 1 } }, Date.parse(payload.proposed_at), check), false);
  assert.match(investigationApprovalText(payload), /30 minutes, 2 M tokens and 200 turns; show the log in the call/);
  assert.match(investigationApprovalText(payload), /owner\/notes-api @ aaaaaaa: Why do tests fail\?/);
  assert.match(investigationApprovalText({ ...payload, request: 'Find out why the tests fail.' }), /tests fail\. Read-only;/);
  assert.match(investigationApprovalText({ ...payload, test_command: null, show_log: false }), /no tests: none configured/);
});

test('a command-run payload needs the switch, one test call and a command', () => {
  const scope = { investigations_enabled: true, elevated_commands_enabled: true, source: { kind: 'cfactory', repository_id: 2 } };
  const check = { scope, repo: 'owner/notes-api', redactor: makeRedactor([]) };
  const payload = { id: 'proposal-1', kind: 'investigate', repo: 'owner/notes-api', sha: 'a'.repeat(40),
    request: 'Run it.', test_command: 'npm test', limits: { ...INVESTIGATION_LIMITS, test_calls: 1 },
    show_log: false, proposed_by: 'a@example.com', proposed_at: '2026-11-24T10:00:00.000Z',
    expires_at: '2026-11-24T10:10:00.000Z', grant_id: 'grant-1' };
  const ok = (p, c = check) => validateInvestigation(p, c).ok;
  assert.equal(ok(payload), true);
  assert.equal(ok({ ...payload, project_id: 'p', repository_id: 1 }), true);
  assert.equal(ok(payload, { ...check, scope: { ...scope, elevated_commands_enabled: false } }), false);
  assert.equal(ok({ ...payload, limits: { ...INVESTIGATION_LIMITS } }), false);
  assert.equal(ok({ ...payload, limits: { ...INVESTIGATION_LIMITS, test_calls: 2 } }), false);
  assert.equal(ok({ ...payload, test_command: null }), false);
  assert.equal(ok({ ...payload, grant_id: '' }), false);
  assert.equal(ok({ ...payload, grant_id: 4 }), false);
  assert.equal(ok({ ...payload, extra: 1 }), false);
  const { grant_id, ...plainPayload } = payload;
  assert.equal(ok(plainPayload), false, 'test_calls without a grant');
  assert.notEqual(hashPayload(payload), hashPayload({ ...payload, grant_id: 'grant-2' }));
  assert.equal(investigationApprovalText(payload), 'Run `npm test` once in owner/notes-api @ aaaaaaa, in a sandbox, under elevated access. A Claude agent starts it and reports the result. Read-only source; at most 30 minutes, 2 M tokens and 200 turns.');
});

test('create and update accept exact bounded description text only', () => {
  for (const [action, target] of [['create_card', { title: 'New' }], ['update_card', { card_key: 'FCT-9' }]]) {
    for (const description of ['  line\n\tline  ', '🦉'.repeat(2048)])
      assert.equal(ok(action, { ...target, description }).args.description, description);
    for (const description of [null, false, 1, {}, '', ' \t\n', '🦉'.repeat(2048) + 'x', 'bad\ud800',
      'a\rb', 'a\0b', 'a\u0085b', 'copied [redacted]', 'password=example'])
      refused(action, { ...target, description });
  }
  refused('move_card', { card_key: 'FCT-9', status: 'ready', description: 'extra' });
});

test('descriptions name the conditional destination and retain the work warning', () => {
  const effects = (action, args, before) => deriveEffects(action, { description: 'private words', ...args }, before).text;
  assert.match(effects('create_card', {}, null), /card only/);
  assert.match(effects('update_card', {}, { ...card, issue_create_attempt: null }), /card only/);
  assert.match(effects('update_card', {}, { ...card, issue_ref: 'org/repo#1' }), /update the linked issue if GitHub or GitLab sync is enabled/);
  assert.match(effects('update_card', {}, { ...card, issue_create_attempt: 'pending' }), /open an issue.*if GitHub or GitLab sync is enabled/);
  assert.match(effects('update_card', {}, card), /pending issue-create attempt/);
  assert.match(effects('create_card', { status: 'ready', tier: 'low' }, null), /starts a build.*open an issue.*GitHub or GitLab/);
});

test('re-review: newline inside a configured passphrase preserves the following space', () => {
  assert.equal(previewableText('demo only\n phrase', makeRedactor(['demo only phrase'])), false);
});

for (const [scenario, text, expected] of [
  ['mid-word wrap', 'demo on\nly phrase', false],
  ['word-boundary wrap', 'demo only\nphrase', false],
  ['indented wrap', 'demo only\n\t  phrase', false],
  ['CRLF wrap', 'demo only\r\nphrase', false],
  ['three-line wrap', 'demo\nonl\ny phrase', false],
  ['ordinary multiline text', 'demo only\nan ordinary phrase', true],
]) {
  test('normalised description: ' + scenario, () => {
    assert.equal(previewableText(text, makeRedactor(['demo only phrase'])), expected);
  });
}

test('normalised description: both text and configured secret are normalised, including on one line', () => {
  const redactor = makeRedactor(['irrelevant secret', 'demo\t only   phrase']);
  for (const text of ['prefix demo only phrase suffix', 'prefix demoonlyphrase suffix', 'demo only\u00a0phrase'])
    assert.equal(previewableText(text, redactor), false);
});

test('description preview still refuses recognisable tokens split across short lines without a configured secret', () => {
  assert.equal(previewableText('Bearer abcdefgh\nijklmnop', makeRedactor([])), false);
});

test('preview regression: recognisable credentials across a blank line are refused', () => {
  const redactor = makeRedactor([]);
  for (const text of ['Bearer abcdefgh\n\nijklmnop', 'cfk_abcdefgh\n\n  ijklmnop',
    'ghp_' + 'x'.repeat(18) + '\n\n' + 'y'.repeat(18)])
    assert.equal(previewableText(text, redactor), false);
});

test('preview regression: ordinary headings on short lines are accepted', () => {
  assert.equal(previewableText('Subsystems\nAuthentication\nConfiguration\nMonitoring', makeRedactor([])), true);
});

test('preview regression: short compact secrets match only exact and word-separated forms', () => {
  const redactor = makeRedactor(['a      b']);
  for (const text of ['a      b', 'a b', 'a\nb']) assert.equal(previewableText(text, redactor), false);
  assert.equal(previewableText('Implement database caching', redactor), true);
  assert.equal(previewableText('abcdefgh', makeRedactor(['abcd efgh'])), false);
});

test('credential views: a bearer separator and a wrapped body are both recognised', () => {
  assert.equal(previewableText('Bearer\nabcdefgh\nijklmnop', makeRedactor([])), false);
});

test('credential views: a split temporary AWS key prefix is refused', () => {
  assert.equal(previewableText('AS\nIA1234567890123456', makeRedactor([])), false);
});

const namedCredentials = [
  ...['ghp_', 'gho_', 'ghu_', 'ghs_', 'ghr_'].map(prefix => [prefix, 'G'.repeat(36)]),
  ['github_pat_', 'g'.repeat(22)], ['glpat-', 'y'.repeat(20)],
  ...['sk-', 'sk-proj-', 'sk-ant-'].map(prefix => [prefix, 'k'.repeat(20)]),
  ...['xoxa-', 'xoxb-', 'xoxp-', 'xoxr-', 'xoxs-'].map(prefix => [prefix, 's'.repeat(10)]),
  ...['AKIA', 'ASIA'].map(prefix => [prefix, '1234567890123456']),
  ...['acw_', 'cfk_', 'rfk_'].map(prefix => [prefix, 'x'.repeat(16)]),
  ['Bearer ', 'abcdefghijklmnop'],
  ...['authorization:', 'x-api-key:', 'apikey:', 'api_key:', 'api-key:', 'token=', 'password=']
    .map(prefix => [prefix, 'fixture']),
  ['?pwd=', 'fixture'], ['%3fpwd%3d', 'fixture'],
  ['-----BEGIN ', 'CERTIFICATE-----'], ['-----END ', 'PRIVATE KEY-----'],
  ['jwtHeader.', 'partTwoFixtureLongEnough.partThreeFixture'],
  ['0123456789abcdef', '0123456789abcdef01234567'],
  ['configured~', 'fixture'],
];

for (const [prefix, body] of namedCredentials) {
  test('credential views: ' + prefix + ' at each wrap position', () => {
    const redactor = makeRedactor(['configured~fixture']);
    const sample = prefix + body;
    for (const at of [1, prefix.length, prefix.length + Math.floor(body.length / 2)]) {
      const wrapped = sample.slice(0, at) + '\n' + sample.slice(at);
      assert.equal(previewableText(wrapped, redactor), false, 'wrap at offset ' + at);
    }
  });
}

test('credential views: generic Base64 is checked only on the original text', () => {
  const redactor = makeRedactor(['a      b']);
  assert.equal(previewableText('Q'.repeat(40), redactor), false);
  for (const text of ['Subsystems\nAuthentication\nConfiguration\nMonitoring', 'Implement database caching',
    'long context before the list: ' + 'Q'.repeat(24) + '\n' + 'R'.repeat(20)])
    assert.equal(previewableText(text, redactor), true);
});

test('indented PEM continuations are refused in card previews', () => {
  const redactor = makeRedactor(['a      b']);
  for (const marker of ['BEGIN', 'END']) {
    assert.equal(previewableText('-----' + marker + ' RSA PRIV\n  \tATE KEY-----', redactor), false, marker);
  }
  assert.equal(previewableText('Subsystems\nAuthentication\nConfiguration\nMonitoring', redactor), true);
  assert.equal(previewableText('Implement database caching', redactor), true);
});

test('delete_card takes only the key of a card on the snapshot', () => {
  assert.deepEqual(ok('delete_card', { card_key: 'FCT-9' }).args, { card_key: 'FCT-9' });
  for (const args of [{ card_key: 'FCT-8' }, { card_key: 'FCT-9', title: 'x' }, {}])
    assert.equal(validate(proposal('delete_card', args), context).ok, false, JSON.stringify(args));
});

test('delete_card effects say there is no undo and the issue stays open', () => {
  const base = { card_key: 'FCT-12', title: 'Login timeout' };
  const effects = deriveEffects('delete_card', { card_key: 'FCT-12' }, { ...base, issue_ref: 'owner/repo#5' });
  assert.deepEqual(effects, { startsWork: false, stages: [], github: false,
    text: "Delete FCT-12, 'Login timeout'. RFactory cannot undo this. The linked issue owner/repo#5 stays open." });
  assert.equal(deriveEffects('delete_card', { card_key: 'FCT-12' }, base).text,
    "Delete FCT-12, 'Login timeout'. RFactory cannot undo this. Any linked issue is left open.");
});

test('a card is busy unless every stage run is known to be finished', () => {
  for (const status of ['queued', 'dispatched', 'stopping', 'starting', 'running', 'something-new', undefined])
    assert.equal(cardBusy({ stage_runs: { plan: { status: 'done' }, code: { status } } }), true, String(status));
  assert.equal(cardBusy({ stage_runs: { code: null } }), true);
  for (const status of ['done', 'failed', 'stopped'])
    assert.equal(cardBusy({ stage_runs: { code: { status } } }), false, status);
  assert.equal(cardBusy({ stage_runs: {} }), false);
  assert.equal(cardBusy({}), false);
});

const agentContext = (build_agents, extra) => ({ ...context, projectId: 'repo:2', scope: { source: { repository_id: 2 },
  elevated_builds_enabled: true, projects: { allow: [{ id: 'repo:2', ...(build_agents && { build_agents }) }] } }, ...extra });
const agents = ['claude', 'codex', 'antigravity'];
const agentRefusal = (reason) => ({ ok: false, reason });
const off = agentRefusal('Choosing a coding agent is not turned on for this project.');
const unknown = agentRefusal('That coding agent is not available for this project.');

test('a listed agent is kept in the payload of a build or a run, and is part of its hash', () => {
  assert.deepEqual(AGENT_NAMES, { claude: 'Claude', codex: 'Codex', antigravity: 'Antigravity (Gemini)' });
  for (const action of ['run_card', 'code_card']) {
    const hashes = new Set();
    for (const agent of agents) {
      const proposed = proposal(action, { card_key: 'FCT-9', agent });
      const result = validate(proposed, agentContext(agents));
      assert.deepEqual(result, { ok: true, payload: proposed });
      hashes.add(hashPayload(result.payload));
    }
    assert.equal(hashes.size, 3);
  }
});

test('an agent is refused when not turned on, not listed or unknown', () => {
  for (const action of ['run_card', 'code_card']) {
    const ask = (agent, context) => validate(proposal(action, { card_key: 'FCT-9', agent }), context);
    assert.deepEqual(ask('codex', agentContext()), off);
    assert.deepEqual(ask('claude', agentContext()), off); // claude needs the list too
    assert.deepEqual(ask('codex', agentContext(agents, { projectId: undefined })), off);
    assert.deepEqual(ask('codex', agentContext(agents, { projectId: 'repo:3' })), off);
    for (const elevated of [false, undefined, 1]) {
      const c = agentContext(agents);
      c.scope.elevated_builds_enabled = elevated;
      assert.deepEqual(ask('codex', c), off);
    }
    assert.deepEqual(ask('codex', { ...context, projectId: 'repo:2' }), off); // no projects at all
    for (const [agent, name] of Object.entries(AGENT_NAMES)) {
      assert.deepEqual(ask(agent, agentContext(agents.filter((other) => other !== agent))),
        agentRefusal(`${name} is not available for this project.`));
    }
    for (const agent of ['gemini', 'Codex', '', null, 1, ['codex'], 'toString', 'constructor', '__proto__']) {
      assert.deepEqual(ask(agent, agentContext(agents)), unknown, JSON.stringify(agent));
    }
  }
});

test('only a build or a run can choose an agent; a proposal without one is unchanged', () => {
  const only = agentRefusal('Only a build or a run can choose a coding agent.');
  for (const action of ['create_card', 'update_card', 'move_card', 'plan_card', 'test_card', 'stop_stage', 'delete_card', 'nope']) {
    assert.deepEqual(validate(proposal(action, { card_key: 'FCT-9', agent: 'codex' }), agentContext(agents)), only, action);
  }
  for (const bad of [null, 'x', {}, { action: 'run_card' }, { action: 'move_card', args: null }, { action: 'move_card', args: 'agent' }]) {
    assert.deepEqual(validate(bad, agentContext(agents)), agentRefusal("I can't do that."));
  }
  const plainBuild = proposal('code_card', { card_key: 'FCT-9' });
  assert.deepEqual(validate(plainBuild, agentContext(agents)), { ok: true, payload: plainBuild });
});

test('the card text names the agent only when a build is owed; without one it is unchanged', () => {
  const text = (action, args, before = card) => deriveEffects(action, { card_key: 'FCT-9', ...args }, before).text;
  assert.equal(text('code_card', { agent: 'codex' }), "Build FCT-9, 'Dark theme'. This starts a build in AIFactory with Codex.");
  assert.equal(text('code_card', {}), "Build FCT-9, 'Dark theme'. This starts a build in AIFactory.");
  assert.equal(text('run_card', { agent: 'antigravity' }),
    "Run FCT-9, 'Dark theme'. This starts planning, then a build with Antigravity (Gemini), then tests.");
  assert.equal(text('run_card', {}), "Run FCT-9, 'Dark theme'. This starts planning, then a build, then tests.");
  assert.match(text('run_card', { agent: 'claude' }), /a build with Claude, then tests/);
  const built = { ...card, stage_runs: { code: { status: 'done' } } };
  assert.equal(text('run_card', { agent: 'codex' }, built), text('run_card', {}, built));
  assert.equal(text('code_card', { agent: 'codex' }, built), text('code_card', {}, built));
});

test('comment_card needs the call-speech flag and a body that notifies and triggers nobody', () => {
  const check = (args, extra = { comment: true }) => validate(proposal('comment_card', args), { ...context, ...extra });
  const body = 'The build is red.\nSee the log, please: a/b and src/x.';
  assert.deepEqual(check({ card_key: 'FCT-9', body }).payload, { action: 'comment_card', args: { card_key: 'FCT-9', body } });
  assert.equal(check({ card_key: 'FCT-9', body: 'word '.repeat(400) }).ok, true);
  for (const extra of [{}, { comment: 'true' }])
    assert.equal(check({ card_key: 'FCT-9', body }, extra).ok, false, JSON.stringify(extra));
  for (const bad of [undefined, '', '   ', 'word '.repeat(400) + 'x', 'ping @name', 'mail a@b.com', '/approve', 'ok\n  /close',
    'token ghp_abcdefghijklmnopqrstuvwxyz0123456789', 'bell \x07', 'do not \u202eship', 'ship\u200b it', 'a\u2028b', 5])
    assert.equal(check({ card_key: 'FCT-9', body: bad }).ok, false, JSON.stringify(bad));
  assert.equal(check({ card_key: 'FCT-8', body }).ok, false);
  assert.equal(check({ card_key: 'FCT-9', body, issue_ref: 'o/r#1' }).ok, false);
});

test('comment_card effects name the issue, never the body, and need no elevation', () => {
  const args = { card_key: 'FCT-12', body: 'secret words' };
  const effects = deriveEffects('comment_card', args, { card_key: 'FCT-12', title: 'Login timeout', issue_ref: 'owner/repo#5' });
  assert.deepEqual(effects, { startsWork: false, stages: [], github: true,
    text: "Add a comment to FCT-12, 'Login timeout', on its linked issue owner/repo#5." });
  assert.equal(cardWriteNeedsElevation('comment_card', args, effects), false);
});

test('#218: revise_plan needs the call-speech flag and words without anything hidden', () => {
  const check = (args, extra = { planChange: true }) => validate(proposal('revise_plan', args), { ...context, ...extra });
  const change = 'Add a rollback step.\nAsk @ops first.';
  assert.deepEqual(check({ card_key: 'FCT-9', change }).payload, { action: 'revise_plan', args: { card_key: 'FCT-9', change } });
  assert.equal(check({ card_key: 'FCT-9', change: 'word '.repeat(819) + 'x' }).ok, true); // 4096
  for (const extra of [{}, { planChange: 'true' }, { comment: true }, { stageStop: true }])
    assert.equal(check({ card_key: 'FCT-9', change }, extra).ok, false, JSON.stringify(extra));
  for (const bad of [undefined, '', '   ', 'word '.repeat(819) + 'xy', 'token ghp_abcdefghijklmnopqrstuvwxyz0123456789', 'bell \x07',
    'do not \u202eship', 'ship\u200b it', 'a\u2028b', 5])
    assert.equal(check({ card_key: 'FCT-9', change: bad }).ok, false, JSON.stringify(bad));
  assert.equal(check({ card_key: 'FCT-8', change }).ok, false);
  for (const extra of [{ description: 'x' }, { plan: {} }]) assert.equal(check({ card_key: 'FCT-9', change, ...extra }).ok, false);
});

test('#218: revise_plan effects start no work, need no elevation and never repeat the words', () => {
  const args = { card_key: 'FCT-12', change: 'secret words' };
  const effects = (issue_ref) => deriveEffects('revise_plan', args, { card_key: 'FCT-12', title: 'Login', tier: 'hard', status: 'ready', issue_ref });
  const text = "Change the plan for FCT-12, 'Login', and plan it again. The new plan needs its own approval.";
  assert.deepEqual(effects(null), { startsWork: false, stages: [], github: false, text });
  assert.deepEqual(effects('owner/repo#5'), { startsWork: false, stages: [], github: true,
    text: `${text} CFactory can update its linked issue owner/repo#5 if GitHub or GitLab sync is enabled.` });
  assert.equal(cardWriteNeedsElevation('revise_plan', args, effects(null)), false);
});

test('#218: the new description keeps the current text and adds the exact words', () => {
  assert.equal(revisedDescription('# Login\n\nText', 'add a step'), '# Login\n\nText\n\nRequested plan change: add a step');
  for (const empty of [null, undefined, '', ' \n']) assert.equal(revisedDescription(empty, 'add a step'), 'Requested plan change: add a step');
});
