'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { loadScope } = require('../src/scope.js');
const { destinationHash } = require('../src/brains/destination.js');

const root = path.join(__dirname, '../..');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const recoveryRunbook = '`docs/secrets-management.md` in the `factory-gitops` repository';

function missingPaths(markdown) {
  const links = [...markdown.matchAll(/\]\(([^)]+)\)/g)].map(([, target]) => target);
  const paths = [...markdown.replace(recoveryRunbook, '').matchAll(
    /`(?:node )?((?:[\w.-]+\/)+[\w.-]*|README\.md|LICENSE|NOTICE\.md)`/g,
  )].map(([, target]) => target);
  return [...new Set([...links, ...paths])]
    .filter((target) => !/^(?:https?:\/\/|#)/i.test(target))
    .map((target) => target.split('#')[0])
    .filter((target) => !fs.existsSync(path.join(root, target)));
}

function forbiddenContent(markdown) {
  const forbidden = /\b(?:zoom|slack|p620|k3d-factory|deploy\/rfactory|factory-cli-creds|factory-gitops|pod\.sh\s+up)\b|-n\s+factory\b|(?:meet\.google\.com|teams\.(?:microsoft|live)\.com)\/|\brfk_[a-z0-9]{32,}\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi;
  return markdown.replace(recoveryRunbook, '')
    .replace(/^    "email": "rfactory-reader@example\.com",$/m, '')
    .match(forbidden) ?? [];
}

test('README describes the in-call proposal and post-call approval and download windows', () => {
  assert.match(readme, /^\| Standup notes \|[^|]*Approvers can propose tasks only during a writable call\.[^|]*After the call ends, approvers can approve the notes and members can download the approved notes as Markdown\./m);
});

test('README distinguishes the Jira admin-token check from the unverified read-only setup', () => {
  assert.match(readme, /^\| Jira and Confluence \|[^\n]*local RFactory server using an admin token \(#59\)\. The dedicated read-only account setup is still unverified\./m);
});

test('README deployment names its scope file and the Claude recovery runbook', () => {
  const deployment = readme.split('## Deployment\n')[1].split('\n## ')[0];
  assert.match(deployment, /deployment's scope in `scope\.cluster\.json`/);
  assert.ok(deployment.includes(`follow ${recoveryRunbook}, then restart RFactory.`));
});

test('README uses the Factory name for the spoken standup and hearing descriptions', () => {
  assert.match(readme, /In a call Factory speaks/);
  assert.match(readme, /During a call, Factory hears/);
});

test('README links and inline repository paths resolve', () => {
  assert.deepEqual(missingPaths(readme), []);
  assert.deepEqual(missingPaths('[broken](docs/missing-link.md) and `deploy/missing-path.sh`'),
    ['docs/missing-link.md', 'deploy/missing-path.sh']);
});

test('README brain highlight example loads with the switch enabled', () => {
  const block = (heading) => readme.match(new RegExp(heading + '[\\s\\S]*?```json\\n([\\s\\S]*?)\\n```'));
  const base = block('## Without the Factories'), example = block('### Brain highlights');
  const remote = readme.match(/### Brain highlights[\s\S]*?```json[\s\S]*?```json\n([\s\S]*?)\n```/);
  assert.ok(base && example && remote, 'Brain highlights section contains both JSON examples');
  const scope = { ...JSON.parse(base[1]), ...JSON.parse(example[1]) };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfactory-readme-scope-'));
  const file = path.join(dir, 'scope.json');
  try {
    scope.source.token_file = path.join(dir, 'github-token');
    fs.writeFileSync(scope.source.token_file, 'synthetic-readonly-token', { mode: 0o600 });
    assert.equal(scope.brain.approved_hash, destinationHash(scope.brain));
    fs.writeFileSync(file, JSON.stringify(scope));
    assert.deepEqual(loadScope(file, { RFACTORY_SUMMARY_BRAIN: 'on' }), scope);
    const other = { ...scope, ...JSON.parse(remote[1]) };
    assert.equal(other.brain.approved_hash, destinationHash(other.brain));
    other.brain.key_file = path.join(dir, 'brain-key');
    fs.writeFileSync(other.brain.key_file, 'synthetic-brain-key', { mode: 0o600 });
    fs.writeFileSync(file, JSON.stringify(other));
    assert.deepEqual(loadScope(file, { RFACTORY_SUMMARY_BRAIN: 'on' }), other);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('README public-content smoke check flags platform names, layout, meeting links and credentials', () => {
  const examples = ['zoom', 'SLACK', '-n factory', 'deploy/rfactory', 'factory-gitops',
    'meet.google.com/', 'teams.microsoft.com/', 'teams.live.com/', 'rfk_' + 'a'.repeat(32), 'member@example.test'];
  assert.deepEqual(forbiddenContent(examples.join('\n')), examples);
  assert.equal(forbiddenContent(readme).length, 0, 'README contains forbidden public content');
});
