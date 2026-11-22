import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiClient } from './client.ts';
const base = process.env.PRACTICE_URL ?? '';
test('calls before login are refused', async () => {
  const c = new ApiClient(base);
  await assert.rejects(c.getCart(), { message: 'not logged in' }, 'getCart before login must throw Error("not logged in").');
  await assert.rejects(c.addToCart(1, 1), { message: 'not logged in' }, 'addToCart before login must throw Error("not logged in").');
});
test('a wrong password is rejected', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const c = new ApiClient(base);
  await assert.rejects(c.login('user@example.test', 'wrong-password'), { message: 'login failed: 401' }, 'A bad password should throw Error("login failed: 401").');
});
test('products can be searched', async () => {
  const c = new ApiClient(base);
  const all = await c.listProducts();
  assert.ok(all.length > 0, 'listProducts() without a query returns products.');
  const mugs = await c.listProducts('mug');
  assert.ok(mugs.length >= 1 && mugs.every((p) => p.name.toLowerCase().includes('mug')), 'Searching "mug" should return only mugs.');
  assert.ok(mugs.length < all.length, 'The search must narrow the list.');
});
test('the cart tracks quantities and totals', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const c = new ApiClient(base);
  await c.login('user@example.test', 'Password123!');
  assert.equal((await c.getCart()).count, 0, 'A new cart is empty.');
  const cart = await c.addToCart(5, 2);
  assert.equal(cart.count, 2, 'Two units in the cart.');
  assert.equal(cart.items.length, 1, 'One line item.');
  assert.equal(cart.total, 19.98, '2 x 9.99 = 19.98.');
  assert.deepEqual(await c.getCart(), cart, 'getCart should return the same cart.');
});
