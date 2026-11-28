import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './crm-create.js';

const base = process.env.PRACTICE_URL;
const truth = {
  createdStatus: 201,
  createdId: 36,
  createdIsTestData: true,
  createdLocation: '/api/crm/customers/36',
  duplicateEmail: 409,
  duplicateEmailOtherCase: 409,
  badPhone: 422,
  badPhoneField: 'phone',
  emptyFields: 'name,email',
  renamed: 'Dup Renamed',
  emailOfAnotherCustomer: 409,
};
const must = ['createdStatus', 'createdId', 'duplicateEmail', 'duplicateEmailOtherCase', 'badPhone', 'emptyFields', 'emailOfAnotherCustomer'];
const why = {
  createdStatus: 'A good create answers 201 Created.',
  createdId: 'The seed has ids 1 to 35. The first new customer gets id 36.',
  duplicateEmail: 'The same email twice is a state conflict: 409.',
  duplicateEmailOtherCase: 'Emails are compared without letter case. DUP.TEST is the same email as dup.test. Answer 409.',
  badPhone: 'The text "abc" is not a phone number. Bad input is 422.',
  emptyFields: 'The error lists the wrong fields. Here the name is empty and the email is "nope". Write the two keys joined by a comma: name,email.',
  emailOfAnotherCustomer: 'Another customer already uses that email. An edit may not steal it: 409.',
  createdIsTestData: 'A customer made after the seed is marked as test data.',
  createdLocation: 'The create answer has a Location header with the address of the new customer.',
  badPhoneField: 'The error names the phone field.',
  renamed: 'A good edit returns the changed customer.',
};

test('your expected answers describe a healthy CRM', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the CRM answers the way a healthy CRM should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the CRM answered ${JSON.stringify(actual[k])} but a healthy CRM answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
