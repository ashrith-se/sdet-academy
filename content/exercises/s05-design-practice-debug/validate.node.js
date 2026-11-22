import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findRedundantE2E } from './redundant.js';

const suite = () => [
  { id: 'u1', level: 'unit', rule: 'discount-tiers', journey: false },
  { id: 'e1', level: 'e2e', rule: 'discount-tiers', journey: false },
  { id: 'e2', level: 'e2e', rule: 'checkout-payment', journey: true },
  { id: 'a1', level: 'api', rule: 'checkout-payment', journey: false },
  { id: 'e3', level: 'e2e', rule: 'avatar-upload', journey: false },
  { id: 'e4', level: 'e2e', rule: 'search-term', journey: false },
  { id: 'a2', level: 'api', rule: 'search-term', journey: false },
];

test('an E2E test whose rule is already covered lower down is redundant', () => {
  assert.deepEqual(findRedundantE2E(suite()), ['e1', 'e4'], 'e1 (discount-tiers, covered by unit u1) and e4 (search-term, covered by api a2) are redundant; in the original order.');
});
test('an E2E test that is the only check of its rule is NOT redundant', () => {
  assert.ok(!findRedundantE2E(suite()).includes('e3'), 'e3 is the only test of avatar-upload: removing it would lose coverage. A test must not count itself as "another test".');
});
test('a critical journey is never redundant, even if the rule is covered lower down', () => {
  assert.ok(!findRedundantE2E(suite()).includes('e2'), 'e2 is a critical user journey: keep it even though api test a1 checks the same rule.');
});
test('two E2E tests of the same rule do not make each other redundant', () => {
  const list = [{ id: 'x1', level: 'e2e', rule: 'r', journey: false }, { id: 'x2', level: 'e2e', rule: 'r', journey: false }];
  assert.deepEqual(findRedundantE2E(list), [], 'Only a LOWER-level test (unit or api) makes an E2E redundant.');
});
test('unit and api tests are never returned and the input is untouched', () => {
  const list = suite();
  const out = findRedundantE2E(list);
  assert.ok(!out.includes('u1') && !out.includes('a1') && !out.includes('a2'), 'Only E2E tests can be redundant E2E tests.');
  assert.deepEqual(list, suite(), 'The input was modified.');
  assert.deepEqual(findRedundantE2E([]), []);
});
