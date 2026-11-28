import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeUser, makeAddress, resetFactories } from './factories.ts';

const base = process.env.PRACTICE_URL as string;

test('every user gets a different email and id', () => {
  resetFactories();
  const a = makeUser();
  const b = makeUser();
  assert.notEqual(a.email, b.email, 'Two calls must give two different emails. Both were ' + a.email + '. Build the email from the counter.');
  assert.notEqual(a.id, b.id);
});

test('emails follow the pattern user<number>@example.test', () => {
  resetFactories();
  assert.equal(makeUser().email, 'user1@example.test', 'After resetFactories the first email must be user1@example.test.');
  assert.equal(makeUser().email, 'user2@example.test');
});

test('resetFactories starts the numbers again', () => {
  makeUser();
  resetFactories();
  assert.equal(makeUser().id, 'U1', 'After a reset the next id must be U1.');
});

test('overrides win over the defaults', () => {
  resetFactories();
  const u = makeUser({ email: 'custom@example.test', country: 'DE' });
  assert.equal(u.email, 'custom@example.test', 'A value that the test passes in must replace the default. Spread the overrides last.');
  assert.equal(u.country, 'DE');
  assert.equal(u.name, 'Test User 1');
});

test('only the safe test domain is used', () => {
  resetFactories();
  for (let i = 0; i < 5; i++) assert.match(makeUser().email, /@example\.test$/, 'Synthetic data only: use the domain example.test.');
});

async function json(path: string, init: RequestInit = {}) {
  const res = await fetch(base + path, init);
  return { status: res.status, body: (await res.json()) as any };
}

test('the factory address is accepted by the real shop, and a changed one is refused', async () => {
  await fetch(base + '/__reset', { method: 'POST' });
  const login = await json('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  const headers = { authorization: 'Bearer ' + login.body.token, 'content-type': 'application/json' };
  await fetch(base + '/api/cart', { method: 'POST', headers, body: JSON.stringify({ productId: 1, qty: 1 }) });
  const bad = await json('/api/shop/checkout', { method: 'POST', headers, body: JSON.stringify({ address: makeAddress({ fullName: '' }) }) });
  assert.equal(bad.status, 422, 'An address with an empty full name must be refused with 422. The shop answered ' + bad.status + '.');
  const good = await json('/api/shop/checkout', { method: 'POST', headers, body: JSON.stringify({ address: makeAddress() }) });
  assert.equal(good.status, 201, 'The default address from makeAddress must be accepted. The shop answered ' + good.status + '.');
});
