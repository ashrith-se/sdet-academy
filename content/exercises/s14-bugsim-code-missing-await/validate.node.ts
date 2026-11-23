import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartCountAfterAdd } from './cart.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('adding one item gives a cart count of 1', async () => {
  await fetch(BASE + '/__reset', { method: 'POST' });
  const count = await cartCountAfterAdd(BASE);
  assert.equal(count, 1, 'Expected a cart count of 1 after adding one item, but got ' + count + '. If the error said "json is not a function", a call is missing await.');
});
