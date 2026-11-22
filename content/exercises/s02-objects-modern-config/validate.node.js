import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig, sum, splitFirst } from './config.js';

test('mergeConfig lets overrides win', () => {
  assert.deepEqual(mergeConfig({ retries: 0, timeout: 5000 }, { timeout: 1000 }), { retries: 0, timeout: 1000 }, 'Expected { retries: 0, timeout: 1000 }: later properties win in a spread.');
});
test('mergeConfig does not change its inputs', () => {
  const base = { a: 1 };
  const merged = mergeConfig(base, { b: 2 });
  assert.deepEqual(base, { a: 1 }, 'The base object was modified. Build a new object with { ...base, ...overrides }.');
  assert.notEqual(merged, base, 'Return a new object, not the same one.');
});
test('sum gathers its arguments', () => {
  assert.equal(sum(1, 2, 3), 6, 'sum(1, 2, 3) should be 6.');
  assert.equal(sum(), 0, 'sum() with no arguments should be 0.');
});
test('splitFirst separates head and tail', () => {
  assert.deepEqual(splitFirst([1, 2, 3]), { first: 1, rest: [2, 3] }, 'Expected { first: 1, rest: [2, 3] }.');
  assert.deepEqual(splitFirst([]), { first: undefined, rest: [] }, 'An empty list has no first item (undefined) and an empty rest.');
});
