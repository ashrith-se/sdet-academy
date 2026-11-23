import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInParallel } from './parallel.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('each worker sees only its own item', async () => {
  await fetch(BASE + '/__reset', { method: 'POST' });
  const counts = await runInParallel(BASE);
  assert.deepEqual(counts, [1, 1], 'Expected [1, 1] but got ' + JSON.stringify(counts) + '. A count of 2 means both workers added to the same cart. Each worker needs its own login.');
});
