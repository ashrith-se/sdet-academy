import { test } from 'node:test';
import assert from 'node:assert/strict';
import { delay, withTimeout } from './timing.js';

test('delay resolves with the value after the wait', async () => {
  const start = Date.now();
  const v = await delay(60, 'done');
  assert.equal(v, 'done', 'The promise should resolve with the value you passed in.');
  assert.ok(Date.now() - start >= 50, 'delay(60) should really wait about 60 ms, not resolve instantly.');
});
test('withTimeout passes through a fast result', async () => {
  assert.equal(await withTimeout(delay(10, 'fast'), 500), 'fast', 'The promise finished first, so its value is the result.');
});
test('withTimeout rejects a slow promise with a clear message', async () => {
  await assert.rejects(() => withTimeout(delay(300, 'slow'), 30), { message: 'Timed out after 30ms' }, 'The timer won the race: reject with "Timed out after 30ms".');
});
test('withTimeout passes through a rejection', async () => {
  await assert.rejects(() => withTimeout(Promise.reject(new Error('boom')), 500), { message: 'boom' }, 'If the original promise rejects first, that error is the result.');
});
