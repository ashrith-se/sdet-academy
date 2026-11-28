import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './bank-transfer.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  addBeneficiary: 201,
  duplicateBeneficiary: 409,
  unknownReceiver: 422,
  createdStatus: 'pending',
  balanceAfterCreate: 800000,
  confirmStatus: 200,
  balanceAfterConfirm: 795000,
  receiverBalance: 1505000,
  confirmAgain: 409,
};
const must = ['unknownReceiver', 'createdStatus', 'balanceAfterCreate', 'balanceAfterConfirm', 'receiverBalance', 'confirmAgain'];
const why = {
  unknownReceiver: 'The receiver must be one of your own accounts or one of your beneficiaries. Anything else is bad input: 422.',
  createdStatus: 'Creating a transfer does not move money. The status is pending until it is confirmed.',
  balanceAfterCreate: 'Nothing moves on create. The sender still has the start balance of 800000 cents.',
  balanceAfterConfirm: 'Confirm takes 5000 cents from the sender: 800000 - 5000.',
  receiverBalance: 'ACC-1002 is an account in this bank, so it receives 5000 cents: 1500000 + 5000.',
  confirmAgain: 'A transfer can be confirmed only once. The second try is a state conflict: 409.',
  addBeneficiary: 'A new beneficiary gives 201 Created.',
  duplicateBeneficiary: 'The same beneficiary twice gives 409.',
  confirmStatus: 'A good confirm gives 200.',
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
