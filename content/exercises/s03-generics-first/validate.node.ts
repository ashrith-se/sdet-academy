import { test } from 'node:test';
import assert from 'node:assert/strict';
import { first, last, pair, n, s, p } from './pick.ts';
test('first and last pick the right items', () => {
  assert.equal(first([1, 2, 3]), 1, 'first([1,2,3]) is 1.');
  assert.equal(last(['a', 'b']), 'b', 'last(["a","b"]) is "b".');
});
test('empty arrays give undefined', () => {
  assert.equal(first([]), undefined, 'first of an empty array is undefined.');
  assert.equal(last([]), undefined, 'last of an empty array is undefined.');
});
test('pair keeps both values in order', () => {
  assert.deepEqual(pair('x', 1), ['x', 1], 'pair("x", 1) is ["x", 1].');
  assert.deepEqual([n, s, p], [1, 'b', ['x', 1]], 'The exported sample values should come out right.');
});
