'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// every relative require of the desktop path must be copied into the image
test('Containerfile copies every relative require of the web desktop path', () => {
  const root = path.join(__dirname, '..', '..');
  const isCopied = copiedPaths(fs.readFileSync(path.join(root, 'web/Containerfile'), 'utf8'));
  for (const file of ['server.js', 'desktop-routes.js', 'vm-call.js', 'live-view.js', 'call.js']) {
    const text = fs.readFileSync(path.join(root, 'web', file), 'utf8');
    for (const [, spec] of text.matchAll(/require\('(\.[^']+)'\)/g)) {
      const rel = path.relative(root, path.resolve(root, 'web', spec));
      assert.ok(isCopied(rel), `${file} requires ${spec} (${rel}) which the image does not copy`);
    }
  }
  assert.ok(isCopied('desktop/runner/protocol.js'));
  assert.ok(isCopied('web/investigations.js'));
  assert.ok(isCopied('web/meetings.js'));
  assert.ok(isCopied('web/public/meeting.html'));
  assert.ok(isCopied('web/public/meeting.js'));
  assert.ok(!isCopied('core/tools/e2e-remove.js'), 'removal tool must not be copied into the production web image');
});

function copiedPaths(contents) {
  const copied = [...contents.matchAll(/^COPY (?:--chown=\S+ )?(.+) \S+$/gm)]
    .flatMap((m) => m[1].split(/\s+/))
    .map(src => path.posix.normalize(src).replace(/\/$/, ''));
  return (rel) => copied.some((c) => c === '.' || rel === c || rel.startsWith(`${c}/`));
}

test('whole-context COPY includes the removal tool', () => {
  assert.ok(copiedPaths('COPY . /app')('core/tools/e2e-remove.js'));
});

test('directory COPY sources use normalized POSIX paths', () => {
  for (const src of ['./core', 'core/']) {
    const copied = copiedPaths(`COPY ${src} /app/core`);
    assert.ok(copied('core/tools/e2e-remove.js'));
    assert.ok(copied('core'));
    assert.ok(!copied('core-other/file'));
  }
});
