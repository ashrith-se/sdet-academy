import { test } from 'node:test';
import assert from 'node:assert/strict';
import { riskScore } from './risk.js';

test('checkout with likelihood 4 and impact 5 scores 20', () => {
  const got = riskScore({ likelihood: 4, impact: 5 });
  assert.equal(got, 20, 'You returned ' + got + '. The score is likelihood TIMES impact: 4 x 5 = 20.');
});

test('the score puts a likely, serious risk above a rare, small one', () => {
  const big = riskScore({ likelihood: 3, impact: 3 });
  const lopsided = riskScore({ likelihood: 5, impact: 1 });
  assert.equal(big, 9, '3 x 3 must be 9. You returned ' + big + '.');
  assert.ok(big > lopsided, 'A 3 x 3 risk (9) must score higher than a 5 x 1 risk (5). Adding the numbers gives a tie, so use times.');
});
