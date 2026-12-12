'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fixture = require('./fixtures/confluence-notes-rest.json');
test('offline REST examples declare documentation provenance', () => {
  assert.match(fixture.provenance, /^documentation-derived/);
  assert.equal(fixture.parent.spaceId, fixture.binding.space_id);
});
test.skip('BLOCKED (owner action): tenant allow/deny recordings and separate scoped issuance check', () => {
  assert.fail('Owner must supply and verify sanitized tenant evidence');
});
