import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sortAscending, lastItem } from './sorting.js';

test('sorts numbers numerically, not alphabetically', () => {
  assert.deepEqual(sortAscending([10, 9, 1]), [1, 9, 10], 'Expected [1, 9, 10]. The default sort() compares as text ("10" < "9"). Pass (a, b) => a - b.');
});
test('does not change the input array', () => {
  const input = [3, 1, 2];
  sortAscending(input);
  assert.deepEqual(input, [3, 1, 2], 'sort() mutates the array it is called on. Copy first: [...nums].sort(...).');
});
test('empty array is fine', () => {
  assert.deepEqual(sortAscending([]), [], 'Sorting an empty array gives an empty array.');
});
test('lastItem returns the last element or undefined', () => {
  assert.equal(lastItem(['a', 'b', 'c']), 'c', 'The last item of ["a","b","c"] is "c".');
  assert.equal(lastItem([]), undefined, 'An empty array has no last item: undefined.');
});
