import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './insurance-cleanup.js';

const base = process.env.PRACTICE_URL;
const truth = {
  policiesBeforeReset: 3,
  documentsBeforeReset: 2,
  deleteRoute: true,
  oldTokenAfterReset: 401,
  policiesAfterReset: 1,
  documentsAfterReset: 1,
  nextPolicyIdAfterReset: 'POL-3001',
};
const must = ['policiesBeforeReset', 'documentsBeforeReset', 'oldTokenAfterReset', 'policiesAfterReset', 'documentsAfterReset', 'nextPolicyIdAfterReset'];
const why = {
  policiesBeforeReset: 'Pat has the seed policy plus two new ones: 1 + 2 = 3.',
  documentsBeforeReset: 'Pat has the seed document plus one upload: 1 + 1 = 2.',
  oldTokenAfterReset: 'A reset logs everyone out. An unknown token is 401.',
  policiesAfterReset: 'After the reset only the seed policy is left.',
  documentsAfterReset: 'After the reset only the seed document is left.',
  nextPolicyIdAfterReset: 'The counters restart, so the first new policy is POL-3001 again. Write the id as text.',
  deleteRoute: 'The API has no delete route for policies.',
};

test('your expected answers describe the app before and after a reset', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the reset really puts the app back to its start', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the app answered ${JSON.stringify(actual[k])} but should answer ${JSON.stringify(v)}. ${why[k]}`);
  }
});
