import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTests } from './picker.js';

const tests = [
  { id: 'checkout-pay', risk: 20, minutes: 10 },
  { id: 'login', risk: 16, minutes: 8 },
  { id: 'search', risk: 9, minutes: 6 },
  { id: 'profile-photo', risk: 2, minutes: 12 },
  { id: 'cart-quantity', risk: 12, minutes: 15 },
];

test('the highest-risk tests are chosen first', () => {
  const got = pickTests(tests, 18);
  assert.deepEqual(got, ['checkout-pay', 'login'], 'With 18 minutes, the two highest risks (checkout-pay 10 + login 8) fit exactly. You got: ' + JSON.stringify(got) + '. Are you sorting the biggest risk first?');
});

test('a test that does not fit is skipped, and shorter tests after it still run', () => {
  const got = pickTests(tests, 30);
  assert.deepEqual(got, ['checkout-pay', 'login', 'search'], 'cart-quantity (risk 12, 15 min) does not fit after 18 minutes, but search (6 min) does. Expected checkout-pay, login, search. You got: ' + JSON.stringify(got) + '. Use continue, not break.');
});

test('the budget is never passed and the input list is not changed', () => {
  const copy = JSON.stringify(tests);
  const got = pickTests(tests, 5);
  assert.deepEqual(got, [], 'No test takes 5 minutes or less, so nothing is chosen.');
  assert.equal(JSON.stringify(tests), copy, 'Do not change the list you were given. Sort a copy.');
});
