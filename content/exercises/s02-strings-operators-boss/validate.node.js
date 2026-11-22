import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatReport } from './report.js';

test('formats a normal run', () => {
  assert.equal(formatReport('login', 7, 10), 'Login: 7/10 passed (70%)', 'Expected "Login: 7/10 passed (70%)": capitalised name, counts, rounded percentage.');
});
test('trims the name and rounds the percentage', () => {
  assert.equal(formatReport('  cart ', 1, 3), 'Cart: 1/3 passed (33%)', '1/3 is 33.33...%, which rounds to 33. The name should be trimmed first.');
  assert.equal(formatReport('cart', 2, 3), 'Cart: 2/3 passed (67%)', '2/3 is 66.66...%, which rounds UP to 67 (use Math.round).');
});
test('numeric text works like numbers', () => {
  assert.equal(formatReport('api', '7', '10'), 'Api: 7/10 passed (70%)', 'The inputs may be text. Convert with Number() so you do not glue strings or divide text.');
});
test('zero tests is handled before dividing', () => {
  assert.equal(formatReport('smoke', 0, 0), 'Smoke: no tests', 'total 0 would give NaN% from 0/0. Return "<Name>: no tests" instead.');
});
test('garbage input is reported, not crashed on', () => {
  assert.equal(formatReport('smoke', 'abc', 5), 'Smoke: invalid numbers', 'Number("abc") is NaN. Detect it with Number.isNaN and return "<Name>: invalid numbers".');
  assert.equal(formatReport('smoke', 3, 'x'), 'Smoke: invalid numbers', 'Both values must be valid numbers.');
});
test('zero passed out of some is 0%', () => {
  assert.equal(formatReport('x', 0, 4), 'X: 0/4 passed (0%)', 'passed = 0 is valid; do not treat 0 as missing.');
});
