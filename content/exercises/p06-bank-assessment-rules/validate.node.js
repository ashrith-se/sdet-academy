import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './bank-rules.js';

const base = process.env.PRACTICE_URL;
const truth = {
  overLimit: 409,
  overLimitCode: 'DAILY_LIMIT_EXCEEDED',
  negative: 422,
  sameAccountCode: 'SAME_ACCOUNT',
  asAuditor: 403,
  atLimit: 201,
  confirmAtLimit: 200,
  nextOneCode: 'DAILY_LIMIT_EXCEEDED',
  confirmEntries: 1,
  confirmActor: 'cust@example.test',
  customerLog: 403,
  writeLog: 405,
};
const must = ['overLimit', 'negative', 'sameAccountCode', 'asAuditor', 'atLimit', 'nextOneCode', 'confirmEntries', 'confirmActor', 'customerLog', 'writeLog'];
const why = {
  overLimit: 'More than the daily limit is a state conflict, not bad input. Which status is that?',
  negative: 'A negative amount is bad input. Which status do you use for bad input?',
  sameAccountCode: 'The error code names the rule. It is in capital letters with an underscore.',
  asAuditor: 'The auditor is logged in but has the wrong role. Which status is that?',
  atLimit: 'The rule says "over the limit" is refused. Exactly the limit is allowed, so the transfer is created. Which status means created?',
  nextOneCode: 'After the limit is used up, one cent is already over it. Use the same code as for any limit problem.',
  confirmEntries: 'One transfer was confirmed, so the audit log has one transfer.confirm entry.',
  confirmActor: 'The audit entry names who did it. The customer confirmed the transfer.',
  customerLog: 'A customer has the wrong role for the audit log.',
  writeLog: 'The audit log is read only. A write method is "not allowed", which has its own status code.',
  overLimitCode: 'The limit error has its own code.',
  confirmAtLimit: 'A transfer at the limit confirms fine.',
};

test('your expected answers describe a healthy bank', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the bank answers the way a healthy bank should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the bank answered ${JSON.stringify(actual[k])} but a healthy bank answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
