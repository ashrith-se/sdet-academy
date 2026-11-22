import { test } from 'node:test';
import assert from 'node:assert/strict';
import { log, prediction } from './order-hard.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const expected = [
  '1', 'async start', 'end',
  'then 1', 'after await', 'nested micro', 'then 2',
  'timeout 0', 'micro in timeout', 'timeout 0 b', 'timeout 10',
];

test('the puzzle code was left unchanged', async () => {
  await wait(80);
  assert.deepEqual(log, expected, 'The puzzle code must stay as it was. Restore it and only edit `prediction`.');
});
test('the synchronous part is right', async () => {
  await wait(80);
  assert.deepEqual(prediction.slice(0, 3), expected.slice(0, 3), 'The first three entries are synchronous: "1", "async start" (an async function runs synchronously until its first await), "end".');
});
test('the microtask part is right', async () => {
  await wait(80);
  assert.deepEqual(prediction.slice(3, 7), expected.slice(3, 7), 'Microtasks, in queue order: "then 1" and "after await" were queued first. "then 1" adds "nested micro" and finishes, queueing "then 2" behind it.');
});
test('the timer part is right', async () => {
  await wait(80);
  assert.deepEqual(prediction.slice(7), expected.slice(7), 'Timers: "timeout 0" runs, then ITS microtask ("micro in timeout") before the next timer "timeout 0 b", and finally "timeout 10".');
});
