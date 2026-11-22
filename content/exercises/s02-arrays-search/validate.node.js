import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findByName, hasFailure, allPassed } from './search.js';

const run = [{ name: 'login', status: 'pass' }, { name: 'cart', status: 'fail' }];

test('findByName returns the object or undefined', () => {
  assert.deepEqual(findByName(run, 'cart'), { name: 'cart', status: 'fail' }, 'find() returns the matching OBJECT (not an array, not a boolean).');
  assert.equal(findByName(run, 'nope'), undefined, 'No match: find returns undefined.');
});
test('hasFailure uses some', () => {
  assert.equal(hasFailure(run), true, 'One result fails, so hasFailure should be true.');
  assert.equal(hasFailure([run[0]]), false, 'No failures, so false.');
  assert.equal(hasFailure([]), false, 'An empty list has no failures: some() on [] is false.');
});
test('allPassed uses every, but an empty run is false', () => {
  assert.equal(allPassed([run[0]]), true, 'Everything passed: true.');
  assert.equal(allPassed(run), false, 'One failure means not everything passed.');
  assert.equal(allPassed([]), false, 'every() on [] is true, but an empty run proves nothing. Add results.length > 0.');
});
