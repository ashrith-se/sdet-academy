import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterAsync } from './filter-async.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('keeps only items whose async predicate is true', async () => {
  assert.deepEqual(await filterAsync([1, 2, 3, 4], async (n) => n % 2 === 0), [2, 4], 'Expected [2, 4]. `items.filter(asyncFn)` keeps everything because each returned promise is truthy. First await all the answers.');
});
test('keeps the original order even when answers arrive out of order', async () => {
  const result = await filterAsync(['a', 'b', 'c'], (x) => delay(x === 'a' ? 20 : 1, x !== 'b'));
  assert.deepEqual(result, ['a', 'c'], 'Order must follow the input, not the order in which the answers arrived.');
});
test('empty input and nothing matching', async () => {
  assert.deepEqual(await filterAsync([], async () => true), [], 'An empty list gives an empty list.');
  assert.deepEqual(await filterAsync([1, 2], async () => false), [], 'Nothing matching gives [].');
});
