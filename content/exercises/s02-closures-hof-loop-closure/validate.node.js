import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeGetters } from './getters.js';

test('each getter returns its own name', () => {
  const getters = makeGetters(['a', 'b', 'c']);
  assert.deepEqual(getters.map((g) => g()), ['a', 'b', 'c'], 'All getters shared ONE `i` (declared with var) which is 3 after the loop, so they read names[3] = undefined. Use `let i` so each round gets its own variable.');
});
test('empty input gives no getters', () => {
  assert.equal(makeGetters([]).length, 0, 'No names means no getters.');
});
