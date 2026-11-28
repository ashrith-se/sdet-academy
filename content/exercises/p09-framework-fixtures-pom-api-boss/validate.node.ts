import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ShopApi } from './shop-api.ts';

const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };
const api = new ShopApi(process.env.PRACTICE_URL as string);

async function ready(): Promise<void> {
  await api.reset();
  await api.login();
  await api.addToCart(1, 2);
}

beforeEach(async () => {
  await api.reset();
});

test('checkout sends the address and returns the new order', async () => {
  await ready();
  const r = await api.checkout(address, 'one');
  assert.equal(r.status, 201, 'checkout() must POST to /api/shop/checkout and return the reply. Status was ' + r.status + '.');
  assert.equal(r.body.id, 'SHOP-5001');
  assert.equal(r.body.status, 'Confirmed');
});

test('an invalid address gives status 422 with a message for the field', async () => {
  await ready();
  const r = await api.checkout({ ...address, fullName: '' });
  assert.equal(r.status, 422, 'An empty full name must be refused with 422. The shop answered ' + r.status + '.');
  assert.equal(r.body.fields.fullName, 'Full name must be 2 to 60 characters long');
});

test('sending the same checkoutId twice makes one order', async () => {
  await ready();
  const first = await api.checkout(address, 'same');
  const second = await api.checkout(address, 'same');
  assert.equal(first.status, 201);
  assert.equal(second.status, 200, 'The second send is the same order. The shop answers 200.');
  assert.equal(second.body.id, first.body.id, 'Both answers must have the same order id.');
  const list = await api.orders();
  assert.equal(list.body.orders.length, 1, 'There must be exactly one order. Found ' + list.body.orders.length + '.');
});

test('the order read again has the right numbers', async () => {
  await ready();
  const placed = await api.checkout(address, 'again');
  const again = await api.order(placed.body.id);
  assert.equal(again.status, 200);
  assert.equal(again.body.subtotal, 25);
  assert.equal(again.body.shipping, 5);
  assert.equal(again.body.total, 30, 'Two posters at 12.50 plus 5.00 shipping is 30. The shop says ' + again.body.total + '.');
});

test('the history lists every order, newest first', async () => {
  await ready();
  await api.checkout(address, 'a');
  await api.addToCart(5, 1);
  await api.checkout(address, 'b');
  const list = await api.orders();
  assert.deepEqual(list.body.orders.map((o: { id: string }) => o.id), ['SHOP-5002', 'SHOP-5001'], 'The history must list both orders, newest first. You got ' + JSON.stringify(list.body.orders.map((o: { id: string }) => o.id)));
});

test('an unknown order id gives 404', async () => {
  await ready();
  const r = await api.order('SHOP-9999');
  assert.equal(r.status, 404);
  assert.equal(r.body.code, 'ORDER_NOT_FOUND');
});
