import { test } from 'node:test';
import assert from 'node:assert/strict';
import { itemLabel, cartTotal, sample } from './cart.ts';
test('itemLabel shows the item name and price', () => {
  assert.equal(itemLabel({ name: 'Mug', price: 9.5 }), 'Mug: $9.5', 'Expected "Mug: $9.5". Check the property name you read from item.');
});
test('cartTotal returns a number rounded to 2 decimals', () => {
  const t = cartTotal([{ name: 'a', price: 0.1 }, { name: 'b', price: 0.2 }]);
  assert.equal(typeof t, 'number', 'cartTotal must return a number, but toFixed gives a string.');
  assert.equal(t, 0.3, '0.1 + 0.2 should come back as 0.3 after rounding to 2 decimals.');
});
test('sample price is a real number', () => {
  assert.equal(sample.price, 9.5, 'sample.price should be the number 9.5, not the text "9.50".');
});
