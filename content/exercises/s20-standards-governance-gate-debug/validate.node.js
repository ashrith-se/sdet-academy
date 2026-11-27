import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canMerge } from './gate.js';

const good = { author: 'ana', testsPassed: true, lintClean: true, approvals: ['bo'], secretsFound: 0 };

test('a change that meets every rule can merge', () => {
  assert.equal(canMerge(good), true, 'All four rules are met, so canMerge must return true.');
});

test('each broken rule blocks the merge on its own', () => {
  assert.equal(canMerge({ ...good, testsPassed: false }), false, 'Failing tests must block the merge. Join the rules with && (AND), not || (OR).');
  assert.equal(canMerge({ ...good, lintClean: false }), false, 'A lint failure must block the merge, even when the tests pass.');
  assert.equal(canMerge({ ...good, approvals: [] }), false, 'No approval must block the merge.');
  assert.equal(canMerge({ ...good, secretsFound: 1 }), false, 'A found secret must block the merge.');
});

test('the author cannot approve their own change', () => {
  assert.equal(canMerge({ ...good, approvals: ['ana'] }), false, 'The only approval is from the author (ana). Count approvals from other people only.');
  assert.equal(canMerge({ ...good, approvals: ['ana', 'bo'] }), true, 'An approval from bo counts, even if the author also approved.');
});
