import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './bank-cleanup.js';

const base = process.env.PRACTICE_URL;
const truth = {
  balanceAfterTransfer: 795000,
  oldTokenAfterReset: 401,
  balanceAfterReset: 800000,
  firstTransferIdAfterReset: 'TRF-0001',
};
const why = {
  balanceAfterTransfer: 'The start balance is 800000 cents and the transfer takes 5000 cents.',
  oldTokenAfterReset: 'A reset logs everyone out. An unknown token is the same as no login: 401.',
  balanceAfterReset: 'A reset restores the seed data. ACC-1001 is back to 800000 cents.',
  firstTransferIdAfterReset: 'A reset restarts the counters, so the first transfer is TRF-0001 again. Write the id as text.',
};

test('your expected answers describe the bank before and after a reset', () => {
  for (const k of Object.keys(truth)) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the reset really puts the bank back to its start', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the bank answered ${JSON.stringify(actual[k])} but should answer ${JSON.stringify(v)}. ${why[k]}`);
  }
});
