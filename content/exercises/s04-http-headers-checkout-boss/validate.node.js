import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkout } from './checkout.js';

const reset = () => fetch(`${process.env.PRACTICE_URL}/__reset`, { method: 'POST' });
const good = { email: 'user@example.test', password: 'Password123!' };

test('a normal shopping trip returns the order', async () => {
  await reset();
  const r = await checkout({ ...good, items: [{ productId: 1, qty: 2 }, { productId: 2, qty: 1 }] });
  assert.deepEqual(r, { ok: true, orderId: 'ORD-1001', total: 54, itemCount: 3 }, `Expected a successful order ORD-1001 with total 54 (2 x 12.50 + 29.00) and 3 items. Got ${JSON.stringify(r)}.`);
});
test('wrong credentials are reported with the server message', async () => {
  await reset();
  const r = await checkout({ email: 'user@example.test', password: 'wrong', items: [{ productId: 1, qty: 1 }] });
  assert.equal(r.ok, false, 'A wrong password must NOT succeed. Check the login response before carrying on.');
  assert.equal(r.error, 'Invalid email or password', `error should be the message from the server body, got ${JSON.stringify(r.error)}.`);
});
test('an unknown product stops the trip with the server message', async () => {
  await reset();
  const r = await checkout({ ...good, items: [{ productId: 1, qty: 1 }, { productId: 999, qty: 1 }] });
  assert.deepEqual(r, { ok: false, error: 'Invalid product or quantity' }, `Got ${JSON.stringify(r)}. A 400 from the cart must be reported, not ignored.`);
});
test('an empty basket is refused by the order step', async () => {
  await reset();
  const r = await checkout({ ...good, items: [] });
  assert.deepEqual(r, { ok: false, error: 'Cart is empty' }, `Got ${JSON.stringify(r)}. With no items the order call answers 400 "Cart is empty".`);
});
test('a failed trip does not break the next one', async () => {
  await reset();
  await checkout({ ...good, items: [{ productId: 999, qty: 1 }] });
  const r = await checkout({ ...good, items: [{ productId: 4, qty: 4 }] });
  assert.equal(r.ok, true, `The next trip should work, got ${JSON.stringify(r)}.`);
  assert.equal(r.total, 19, 'Total for 4 x 4.75 is 19.');
  assert.equal(r.orderId, 'ORD-1001', 'No order was created by the failed trip, so this is the first order.');
});
