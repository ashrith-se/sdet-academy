import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canCheckout } from './checkout.js';

test('logged in with items: checkout works', () => {
  assert.equal(canCheckout(true, 2), true, 'A logged-in user with 2 items must be able to check out.');
});
test('logged in with an empty cart: checkout is blocked', () => {
  assert.equal(canCheckout(true, 0), false, 'A logged-in user with 0 items must NOT check out. With "or" one true side is enough. With "and" both sides must be true.');
});
test('logged out with items: checkout is blocked', () => {
  assert.equal(canCheckout(false, 2), false, 'A user who is not logged in must NOT check out, even with items in the cart.');
});
test('logged out with an empty cart: checkout is blocked', () => {
  assert.equal(canCheckout(false, 0), false, 'Neither condition is true, so the answer is false.');
});
