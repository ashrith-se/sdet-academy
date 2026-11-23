import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIMEOUT_MS, reportLoads } from './timeout.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('the timeout is long enough for the report', async () => {
  assert.equal(await reportLoads(BASE), true, 'The report needs about 800 ms. Your timeout is ' + TIMEOUT_MS + ' ms, so the test gave up too early.');
});
test('the timeout is not absurdly long', () => {
  assert.ok(TIMEOUT_MS >= 2000 && TIMEOUT_MS <= 8000, 'Choose a number between 2000 and 8000. You chose ' + TIMEOUT_MS + '. Too small gives false failures. Too large makes broken tests wait for a very long time.');
});
