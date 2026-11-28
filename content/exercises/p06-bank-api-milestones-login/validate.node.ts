import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './bank-login.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  goodLogin: 200,
  role: 'customer',
  wrongPassword: 401,
  wrongPasswordCode: 'INVALID_CREDENTIALS',
  noLogin: 401,
  myAccountCount: 2,
  auditorAccounts: 403,
  otherCustomerAccount: 403,
};
const must = ['goodLogin', 'wrongPassword', 'noLogin', 'myAccountCount', 'auditorAccounts', 'otherCustomerAccount'];
const why = {
  goodLogin: 'A right email and password must give 200 OK.',
  wrongPassword: 'A wrong password means the bank does not know you. That is 401 Unauthorized.',
  noLogin: 'No login at all is also 401. The bank cannot tell who is asking.',
  myAccountCount: 'Casey Customer owns ACC-1001 and ACC-1002. Count only those two.',
  auditorAccounts: 'The auditor is logged in but has the wrong role for customer accounts. Wrong role is 403 Forbidden.',
  otherCustomerAccount: 'ACC-2001 belongs to another customer. Logged in but not yours is 403 Forbidden.',
};

test('your expected answers describe a healthy bank', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the bank answers the way a healthy bank should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the bank answered ${JSON.stringify(actual[k])} but a healthy bank answers ${JSON.stringify(v)}. ${why[k] ?? 'This is a defect in the app.'}`);
  }
});
