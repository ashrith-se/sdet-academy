import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkout } from './shop.js';

test('formats priced items', () => {
  assert.equal(checkout({ items: [{ name: 'pen', price: 1.5 }, { name: 'ink', price: 10 }] }), 'pen: 1.50\nink: 10.00', 'Expected one "name: 0.00" line per item.');
});
test('an item without a price prints n/a', () => {
  assert.equal(checkout({ items: [{ name: 'pen' }] }), 'pen: n/a', 'The trace says "reading toFixed" of undefined inside priceLine: guard the missing price.');
});
test('a cart without items gives an empty receipt', () => {
  assert.equal(checkout({}), '', 'cart.items is undefined and `.map` is called on it. Use cart.items ?? [].');
});
