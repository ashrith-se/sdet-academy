import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './insurance-status.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  skipReview: 409,
  skipCode: 'INVALID_TRANSITION',
  skipAllowed: ['in-review'],
  customerChange: 403,
  firstMove: 200,
  secondMove: 200,
  finalStatus: 'approved',
  moveAfterFinal: 409,
  historyRows: 3,
  lastChange: 'in-review to approved',
  lastActor: 'adjuster@example.test',
  lastNote: 'Photos look right',
  auditLastActor: 'adjuster@example.test',
  customerAudit: 403,
};
const must = ['skipReview', 'customerChange', 'firstMove', 'finalStatus', 'moveAfterFinal', 'lastActor', 'customerAudit'];
const why = {
  skipReview: 'A claim must go through the review. submitted to approved is not allowed: 409.',
  customerChange: 'Only the adjuster changes the status. A customer has the wrong role: 403.',
  firstMove: 'submitted to in-review is allowed for the adjuster: 200.',
  finalStatus: 'After the second move the claim is approved. Write the status as text.',
  moveAfterFinal: 'Approved is final. Another move is a state conflict: 409.',
  lastActor: 'The history names the person who made the change. Write the email of the adjuster.',
  customerAudit: 'The audit log is for the adjuster only. The customer gets 403.',
  skipCode: 'The refusal has the code INVALID_TRANSITION.',
  skipAllowed: 'The refusal lists the allowed moves.',
  secondMove: 'in-review to approved is allowed: 200.',
  historyRows: 'One seed row (submitted) plus two changes.',
  lastChange: 'The last row records the move from in-review to approved.',
  lastNote: 'The note of the change is kept in the history.',
  auditLastActor: 'The audit log also names the adjuster.',
};

test('your expected answers describe a healthy insurance app', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the claim flow answers the way a healthy app should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the app answered ${JSON.stringify(actual[k])} but a healthy app answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
