import { test } from 'node:test';
import assert from 'node:assert/strict';
import { login, addAll, cartCount } from './session.ts';
const base = process.env.PRACTICE_URL ?? '';
test('log in, add three products, count three', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const token = await login(base, 'user@example.test', 'Password123!');
  assert.equal(typeof token, 'string', 'login should return the token text.');
  assert.equal(await cartCount(base, token), 0, 'A fresh cart is empty (is the Bearer header right?).');
  await addAll(base, token, [1, 2, 3]);
  assert.equal(await cartCount(base, token), 3, 'After addAll resolves, all three adds must have finished: wait for every request.');
});
