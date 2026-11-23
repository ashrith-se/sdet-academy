import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addToCart } from './cartapi.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('the item is added with status 201', async () => {
  await fetch(BASE + '/__reset', { method: 'POST' });
  const result = await addToCart(BASE);
  assert.equal(result.status, 201, 'Expected status 201 (created) but got ' + result.status + '. A 404 means the address is wrong. A 400 means the body is wrong.');
});
test('the cart count is 1 after adding one item', async () => {
  const result = await addToCart(BASE);
  assert.equal(result.count, 1, 'Expected a cart count of 1 but got ' + result.count + '.');
});
