import { test } from 'node:test';
import assert from 'node:assert/strict';
import { first, second, third } from './requests.ts';
test('first is GET /api/me', () => {
  assert.equal(first, 'GET /api/me', 'Expected "GET /api/me".');
});
test('second comes from the steps list', () => {
  assert.deepEqual(second, ['POST /api/cart'], 'Expected ["POST /api/cart"].');
});
test('third deletes the cart item', () => {
  assert.equal(third, 'DELETE /api/cart/1', 'Expected "DELETE /api/cart/1".');
});
