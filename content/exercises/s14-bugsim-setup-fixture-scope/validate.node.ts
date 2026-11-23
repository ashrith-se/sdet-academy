import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runTwoTests } from './fixture.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('each test starts with an empty cart and sees a count of 1', async () => {
  await fetch(BASE + '/__reset', { method: 'POST' });
  const counts = await runTwoTests(BASE);
  assert.deepEqual(counts, [1, 1], 'Expected the counts [1, 1] (each test adds one item to its own empty cart) but got ' + JSON.stringify(counts) + '. If the second number is 2, the two tests share one cart. Check the fixture scope.');
});
