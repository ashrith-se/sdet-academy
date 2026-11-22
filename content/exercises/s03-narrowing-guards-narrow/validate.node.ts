import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countItems } from './count.ts';
test('a comma-separated string is counted by parts', () => {
  assert.equal(countItems('a,b,c'), 3, '"a,b,c" has 3 parts, not 5 characters.');
  assert.equal(countItems(''), 0, 'The empty string has no items.');
});
test('an array is counted by length', () => {
  assert.equal(countItems(['x', 'y']), 2, 'The array has 2 items.');
});
test('undefined has no items', () => {
  assert.equal(countItems(undefined), 0, 'undefined means nothing: 0.');
});
