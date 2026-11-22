import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chunk, unique, groupBy, pick, c, u, g, p } from './utils.ts';
test('chunk splits into pieces', () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]], 'Five items in chunks of two: [[1,2],[3,4],[5]].');
  assert.deepEqual(chunk([], 3), [], 'No items, no chunks.');
});
test('unique removes duplicates, keeping order', () => {
  assert.deepEqual(unique([3, 1, 3, 2, 1]), [3, 1, 2], 'First occurrences stay in order.');
});
test('groupBy buckets by key', () => {
  assert.deepEqual(groupBy(['apple', 'avocado', 'banana'], (s) => s[0]), { a: ['apple', 'avocado'], b: ['banana'] }, 'Group words by first letter.');
});
test('pick copies only the chosen keys', () => {
  assert.deepEqual(pick({ a: 1, b: 2, c: 3 }, ['a', 'c']), { a: 1, c: 3 }, 'Only a and c.');
});
test('the sample values are intact', () => {
  assert.deepEqual([c, u, g, p], [[[1, 2], [3]], ['a', 'b'], { odd: [1, 3], even: [2] }, { a: 1 }], 'Sample values should be unchanged.');
});
