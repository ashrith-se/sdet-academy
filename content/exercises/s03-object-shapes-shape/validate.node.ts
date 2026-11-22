import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mug, label } from './product.ts';
test('the mug has the right values', () => {
  assert.deepEqual(mug, { id: 1, name: 'Mug', price: 9.5 }, 'Do not change the mug object.');
});
test('label formats a product', () => {
  assert.equal(label(mug), '#1 Mug ($9.50)', 'Expected "#1 Mug ($9.50)".');
});
