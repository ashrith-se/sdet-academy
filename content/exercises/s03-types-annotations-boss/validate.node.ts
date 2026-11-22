import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEmail, minMax, lastOf } from './testdata.ts';
test('makeEmail builds a synthetic address', () => {
  assert.equal(makeEmail(7), 'user7@example.test', 'makeEmail(7) should be "user7@example.test".');
});
test('minMax returns [min, max]', () => {
  assert.deepEqual(minMax([4, 9, -2, 5]), [-2, 9], 'Expected [-2, 9].');
});
test('minMax of an empty array is undefined', () => {
  assert.equal(minMax([]), undefined, 'An empty array has no min or max: return undefined.');
});
test('lastOf returns the last item or undefined', () => {
  assert.equal(lastOf(['a', 'b', 'c']), 'c', 'The last item of a, b, c is c.');
  assert.equal(lastOf([]), undefined, 'An empty array has no last item.');
});
