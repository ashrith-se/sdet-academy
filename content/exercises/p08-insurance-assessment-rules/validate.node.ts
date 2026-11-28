import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './insurance-rules.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  exactly18: 201,
  exactly71: 422,
  premiumFrom50: 15000,
  exeCode: 'UNSUPPORTED_FILE_TYPE',
  bigCode: 'FILE_TOO_LARGE',
  overCoverCode: 'CLAIM_OVER_COVER',
  unknownDocument: 422,
  myClaimIds: ['CLM-1001'],
  otherCustomerClaim: 403,
  customerMove: 403,
  skipReview: 409,
  moveAfterFinal: 409,
  lastAuditAction: 'claim.status_changed',
  lastAuditActor: 'adjuster@example.test',
  customerAudit: 403,
};
const must = ['exactly18', 'exactly71', 'premiumFrom50', 'exeCode', 'bigCode', 'overCoverCode', 'unknownDocument', 'myClaimIds', 'otherCustomerClaim', 'customerMove', 'skipReview', 'moveAfterFinal', 'lastAuditActor', 'customerAudit'];
const why = {
  exactly18: 'Exactly 18 is inside the allowed range, so the policy is created. Which status means created?',
  exactly71: 'One day over 70 years is outside the range. Which status do you use for bad input?',
  premiumFrom50: 'The loading is 25 percent: 12000 x 1.25.',
  exeCode: 'The code names the problem: the file type is not supported. Capital letters with underscores.',
  bigCode: 'The code names the problem: the file is too large. Capital letters with underscores.',
  overCoverCode: 'The code names the problem: the claim is over the cover. Capital letters with underscores.',
  unknownDocument: 'A document that does not exist is bad input in the claim.',
  myClaimIds: 'Pat sees only own claims. The seed has one claim of Pat. The robot made no successful new claim for Pat.',
  otherCustomerClaim: 'CLM-2001 belongs to Lee. Logged in but not yours is 403.',
  customerMove: 'Only the adjuster changes the status. A customer has the wrong role.',
  skipReview: 'The flow does not allow submitted to approved. That is a state conflict.',
  moveAfterFinal: 'Approved is final. Another move is a state conflict.',
  lastAuditActor: 'The audit entry names the person who made the change. The adjuster changed the status.',
  customerAudit: 'The audit log is for the adjuster only.',
  lastAuditAction: 'The last entry is the status change.',
};

test('your expected answers describe a healthy insurance app', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the insurance app answers the way a healthy app should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the app answered ${JSON.stringify(actual[k])} but a healthy app answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
