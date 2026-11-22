import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addToCart } from './cart.js';

const base = process.env.PRACTICE_URL;
await fetch(`${base}/__reset`, { method: 'POST' });
const login = await fetch(`${base}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
const { token } = await login.json();

test('adding 2 of product 1 gives 201 and count 2', async () => {
  const r = await addToCart(token, 1, 2);
  assert.equal(r.status, 201, `Expected 201 Created but got ${r.status} (${JSON.stringify(r.body)}). 401 = header problem (format "Bearer <token>"). 400 = the server could not read the body: is content-type set to application/json?`);
  assert.equal(r.body.count, 2, `Expected count 2 after adding 2 items, got ${r.body.count}.`);
});
test('the cart remembers earlier items', async () => {
  const r = await addToCart(token, 2, 1);
  assert.equal(r.status, 201, `Expected 201 but got ${r.status}.`);
  assert.equal(r.body.count, 3, `Expected count 3 (2 + 1), got ${r.body.count}.`);
  assert.equal(r.body.items.length, 2, 'The cart should now contain two different products.');
});
test('quantity 0 is rejected with 400', async () => {
  const r = await addToCart(token, 3, 0);
  assert.equal(r.status, 400, `Expected 400 for quantity 0, got ${r.status}.`);
});
test('a bad token is rejected with 401', async () => {
  const r = await addToCart('not-a-real-token', 1, 1);
  assert.equal(r.status, 401, `Expected 401 for an unknown token, got ${r.status}.`);
});
