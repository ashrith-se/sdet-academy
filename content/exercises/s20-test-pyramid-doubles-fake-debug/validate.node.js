import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeFakeCart } from './cart.js';

test('the fake keeps state: an added item can be listed', () => {
  const cart = makeFakeCart();
  cart.add('mug', 2);
  assert.deepEqual(cart.list(), [{ sku: 'mug', qty: 2 }], 'After add("mug", 2) the list must hold one item with qty 2. Got: ' + JSON.stringify(cart.list()));
  assert.equal(cart.count(), 2, 'count() must add up all quantities. Expected 2.');
});

test('a new fake cart starts empty, even after another cart was used', () => {
  const first = makeFakeCart();
  first.add('mug', 1);
  const second = makeFakeCart();
  assert.equal(second.count(), 0, 'A new cart must be empty. It held ' + second.count() + ' item(s). Is the items list shared by every cart? Create it inside makeFakeCart.');
  assert.deepEqual(second.list(), [], 'The second cart must list nothing. Tests must not see each other\'s data.');
});

test('adding the same product again adds to its quantity', () => {
  const cart = makeFakeCart();
  cart.add('mug', 1);
  cart.add('mug', 2);
  assert.deepEqual(cart.list(), [{ sku: 'mug', qty: 3 }], 'The real cart would show one line with qty 3 (1 + 2). Got: ' + JSON.stringify(cart.list()) + '. Use += to add to the old quantity.');
});

test('different products stay on separate lines', () => {
  const cart = makeFakeCart();
  cart.add('mug', 1);
  cart.add('pen', 4);
  assert.equal(cart.list().length, 2, 'Two products must give two lines.');
  assert.equal(cart.count(), 5, 'count() must be 1 + 4 = 5.');
});
