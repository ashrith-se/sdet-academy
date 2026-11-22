import { test } from 'node:test';
import assert from 'node:assert/strict';
import { total, totalPrice } from './price.ts';
test('total is 15', () => {
  assert.equal(total, 15, 'total should be 5 * 3 = 15.');
});
test('totalPrice still multiplies price by quantity', () => {
  assert.equal(totalPrice(2.5, 4), 10, 'Do not change totalPrice itself: 2.5 * 4 should be 10.');
});
