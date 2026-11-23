import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countProducts } from './apicount.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('the count is the number of all products, not only the first page', async () => {
  const all = (await (await fetch(BASE + '/api/products?pageSize=50')).json()) as { items: unknown[] };
  const count = await countProducts(BASE);
  assert.equal(count, all.items.length, 'Expected ' + all.items.length + ' products (all pages) but got ' + count + '. The "items" list holds only the first page. Use the "total" field.');
});
test('the answer is a number', async () => {
  assert.equal(typeof (await countProducts(BASE)), 'number', 'The function must return a number.');
});
