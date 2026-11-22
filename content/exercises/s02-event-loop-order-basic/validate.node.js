import { test } from 'node:test';
import assert from 'node:assert/strict';
import { log, prediction } from './order-basic.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('the puzzle code was left unchanged', async () => {
  await wait(60);
  assert.deepEqual(log, ['start', 'end', 'promise', 'timeout'], 'The puzzle code must stay as it was. Restore it and only edit `prediction`.');
});
test('your prediction matches what really happens', async () => {
  await wait(60);
  assert.deepEqual(prediction, ['start', 'end', 'promise', 'timeout'], 'Not quite. Order: 1) synchronous lines (start, end), 2) microtasks (the promise callback), 3) timers (timeout).');
});
