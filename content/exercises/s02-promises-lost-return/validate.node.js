import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orderCount } from './orders.js';

test('counts the orders of a user', async () => {
  assert.equal(await orderCount(1), 2, 'Expected 2. "Cannot read properties of undefined (reading length)" means the then-callback forgot to `return` the inner promise, so the next step got undefined.');
});
test('a user with no orders has zero', async () => {
  assert.equal(await orderCount(2), 0, 'User 2 has no orders: 0.');
});
