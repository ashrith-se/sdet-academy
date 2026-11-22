import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchTotal } from './total.js';

const run = (ids) => new Promise((resolve) => {
  const calls = [];
  fetchTotal(ids, (total) => calls.push(total));
  setTimeout(() => resolve(calls), 100);
});

test('done receives the real total', async () => {
  const calls = await run([1, 2, 3]);
  assert.deepEqual(calls, [60], `done should be called ONCE with 60, but it was called with: ${JSON.stringify(calls)}. The lookups finish later, so call done from inside the last price callback.`);
});
test('prices arriving out of order still add up', async () => {
  const calls = await run([3, 1]);
  assert.deepEqual(calls, [40], 'Price 3 arrives first, then price 1. Count the answers and call done when the LAST one arrives.');
});
test('an empty list calls done(0) once', async () => {
  const calls = await run([]);
  assert.deepEqual(calls, [0], 'With nothing to look up there will be no callbacks, so call done(0) yourself.');
});
