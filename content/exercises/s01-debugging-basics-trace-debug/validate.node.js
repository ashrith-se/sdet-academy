import { test } from 'node:test';
import assert from 'node:assert/strict';
import { totalPrice } from './cart.js';

test('adds up price times quantity', () => {
  assert.equal(totalPrice([{ price: 5, qty: 2 }]), 10, 'One item: 5 x 2 = 10. If it crashes: look at the loop condition. Indexes run from 0 to length - 1.');
  assert.equal(totalPrice([{ price: 5, qty: 2 }, { price: 1.5, qty: 4 }]), 16, '10 + 6 = 16.');
});
test('an empty cart is 0', () => {
  assert.equal(totalPrice([]), 0, 'No items, total 0.');
});
