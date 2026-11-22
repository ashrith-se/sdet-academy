import { test } from 'node:test';
import assert from 'node:assert/strict';
import { userSummary, safeSummary } from './summary.js';

test('userSummary builds the text from awaited values', async () => {
  assert.equal(await userSummary(1), 'Ada has 2 orders', 'Expected "Ada has 2 orders". Did you await BOTH helpers before using their values?');
  assert.equal(await userSummary(2), 'Bo has 1 orders', 'Expected "Bo has 1 orders".');
});
test('userSummary rejects for an unknown user', async () => {
  await assert.rejects(userSummary(99), /no user 99/, 'An unknown user should make userSummary reject with the helper\'s error (let it propagate).');
});
test('safeSummary returns the text or "unknown user"', async () => {
  assert.equal(await safeSummary(1), 'Ada has 2 orders', 'A known user gives the normal summary.');
  assert.equal(await safeSummary(99), 'unknown user', 'An unknown user should give "unknown user". Use try/catch with `return await`.');
});
