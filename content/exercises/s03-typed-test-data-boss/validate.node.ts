import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeOrder, renamed } from './orders.ts';

test('makeOrder() gives the default order', () => {
  assert.deepEqual(
    makeOrder(),
    { id: 1, total: 25, status: 'new', customer: { id: 7, name: 'Mina Test', email: 'mina@example.test' } },
    'With no overrides, the order has id 1, total 25, status "new" and the default customer.',
  );
});
test('a top-level override replaces that field', () => {
  const o = makeOrder({ status: 'paid', total: 99 });
  assert.equal(o.status, 'paid', 'The override status: "paid" must be used.');
  assert.equal(o.total, 99, 'The override total: 99 must be used.');
  assert.equal(o.customer.name, 'Mina Test', 'The customer must stay the default when it is not overridden.');
});
test('a partial customer changes only the given fields', () => {
  assert.equal(renamed.customer.name, 'Zed Test', 'The customer name must be "Zed Test".');
  assert.equal(renamed.customer.email, 'mina@example.test', `The email is "${renamed.customer.email}". The partial customer replaced the whole default customer. Put ...overrides BEFORE the customer line, so the merged customer comes last and wins.`);
  assert.equal(renamed.customer.id, 7, 'The customer id must keep its default, 7.');
});
test('changing one order does not change the next one', () => {
  const a = makeOrder();
  a.customer.name = 'Changed In A Test';
  assert.equal(makeOrder().customer.name, 'Mina Test', 'The default customer was shared and changed. Build a new customer object each time.');
});
