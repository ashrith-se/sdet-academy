import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './insurance-onboarding.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  age18: 201,
  age17: 422,
  age17Field: 'dateOfBirth',
  age70: 201,
  age71: 422,
  firstPolicyId: 'POL-3001',
  firstPolicyStatus: 'active',
  firstPolicyEnds: '2027-03-02',
  premiumUnder50: 12000,
  premiumFrom50: 15000,
  adjusterStarts: 403,
  badFields: 'fullName,email,dateOfBirth,product',
};
const must = ['age18', 'age17', 'age70', 'age71', 'premiumUnder50', 'premiumFrom50', 'adjusterStarts'];
const why = {
  age18: 'Exactly 18 years old on 2026-03-02 is allowed. A created policy answers 201.',
  age17: 'One day before the 18th birthday the person is 17. Bad input is 422.',
  age70: 'Born 1955-03-03 is exactly 70 years old on 2026-03-02. Both ends are included, so 201.',
  age71: 'Born 1955-03-02 is already 71. Bad input is 422.',
  premiumUnder50: 'The home product costs 12000 cents for people under 50.',
  premiumFrom50: 'People aged 50 or more pay a loading of 25 percent: 12000 x 1.25 = 15000.',
  adjusterStarts: 'Only a customer starts a policy. An adjuster has the wrong role: 403.',
  age17Field: 'The error names the dateOfBirth field.',
  firstPolicyId: 'The first new policy after a reset is POL-3001.',
  firstPolicyStatus: 'A new policy is active.',
  firstPolicyEnds: 'A policy ends one year after the start date.',
  badFields: 'All four fields are wrong, so the error names all four.',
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
