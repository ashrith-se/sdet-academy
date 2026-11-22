import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRange, describeRange } from './range.ts';
test('parseRange turns "3-7" into [3, 7]', () => {
  assert.deepEqual(parseRange('3-7'), [3, 7], '"3-7" should become the numbers [3, 7].');
});
test('parseRange returns exactly two items', () => {
  assert.equal(parseRange('10-20').length, 2, 'A range tuple has exactly two numbers.');
});
test('describeRange formats a range', () => {
  assert.equal(describeRange([3, 7]), '3 to 7', 'Expected "3 to 7".');
});
