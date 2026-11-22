import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartTotal } from './cart-total.js';

test('adds text prices as numbers, not as joined text', () => {
  assert.strictEqual(cartTotal(['10.10', '20.20']), 30.3, 'You probably got joined text like "010.1020.20". `+=` with a string glues text. Convert with Number(price) first.');
});
test('rounds away floating point noise', () => {
  assert.strictEqual(cartTotal(['0.1', '0.2']), 0.3, '0.1 + 0.2 is 0.30000000000000004 in binary floating point. Round to 2 decimals: Math.round(total * 100) / 100.');
});
test('an empty cart totals 0', () => {
  assert.strictEqual(cartTotal([]), 0, 'No prices means a total of the number 0.');
});
