import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './crm-cleanup.js';

const base = process.env.PRACTICE_URL;
const truth = {
  totalBeforeCleanup: 36,
  viewerCleanup: 403,
  deletedByCleanup: 2,
  totalAfterCleanup: 34,
  seedCustomerAfterCleanup: 404,
  totalAfterReset: 35,
  seedCustomerAfterReset: 200,
};
const why = {
  totalBeforeCleanup: 'Start with 35 customers, add 2, delete 1: 35 + 2 - 1 = 36.',
  viewerCleanup: 'A viewer may only read. Wrong role is 403.',
  deletedByCleanup: 'The cleanup removes the two customers made by the robot (ids above 35).',
  totalAfterCleanup: 'The cleanup does not restore customer 3. 36 - 2 = 34.',
  seedCustomerAfterCleanup: 'Customer 3 is still deleted after the cleanup: 404.',
  totalAfterReset: 'The reset restores the seed: 35 customers.',
  seedCustomerAfterReset: 'The reset brings customer 3 back: 200.',
};

test('your expected answers describe cleanup and reset', () => {
  for (const k of Object.keys(truth)) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the CRM cleans up and resets the way it should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the CRM answered ${JSON.stringify(actual[k])} but should answer ${JSON.stringify(v)}. ${why[k]}`);
  }
});
