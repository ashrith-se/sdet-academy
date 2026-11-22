import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isProduct, isProductPage, fetchProductPage } from './models.ts';
const base = process.env.PRACTICE_URL ?? '';
const good = { id: 1, name: 'Mug', category: 'gadgets', price: 9.99, stock: 3 };
test('isProduct accepts products and rejects junk', () => {
  assert.equal(isProduct(good), true, 'A complete product is a Product.');
  for (const junk of [null, 1, {}, { ...good, price: '9.99' }, { ...good, name: 5 }, { id: 1 }]) {
    assert.equal(isProduct(junk), false, `${JSON.stringify(junk)} is not a Product: check every field type.`);
  }
});
test('isProductPage checks the wrapper and every item', () => {
  assert.equal(isProductPage({ items: [good], total: 1, page: 1, pageSize: 10 }), true, 'A page with products and numbers is valid.');
  assert.equal(isProductPage({ items: [{}], total: 1, page: 1, pageSize: 10 }), false, 'A broken item makes the page invalid.');
  assert.equal(isProductPage({ items: [], total: '0', page: 1, pageSize: 10 }), false, 'total must be a number.');
  assert.equal(isProductPage(null), false, 'null is not a page.');
});
test('fetchProductPage returns the first page of products', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const page = await fetchProductPage(base, '');
  assert.equal(page.page, 1, 'The first page has page = 1.');
  assert.ok(page.items.length > 0 && page.total >= page.items.length, 'There should be products.');
});
test('searching filters the products', async () => {
  const page = await fetchProductPage(base, 'mug');
  assert.ok(page.items.length >= 1, 'Searching "mug" should find at least one product.');
  assert.ok(page.items.every((p) => p.name.toLowerCase().includes('mug')), 'Every result name should contain "mug". If not, the search is being ignored.');
});
test('a missing endpoint reports the HTTP status', async () => {
  await assert.rejects(fetchProductPage(base + '/nope', ''), { message: 'HTTP 404' }, 'A non-ok response should throw Error("HTTP 404").');
});
