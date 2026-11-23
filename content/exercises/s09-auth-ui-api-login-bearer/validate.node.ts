import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getMe } from './me.ts';

const base = process.env.PRACTICE_URL ?? '';
const login = async (email: string, password: string): Promise<string> => {
  const res = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return ((await res.json()) as { token: string }).token;
};

test('a valid token tells the server who you are', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const token = await login('user@example.test', 'Password123!');
  const me = await getMe(base, token);
  assert.equal(me.email, 'user@example.test', 'getMe should return the email of the logged-in user. A 401 error means the Authorization header is wrong: it needs "Bearer " before the token.');
  assert.equal(me.role, 'user', 'The role of user@example.test is user.');
});
test('the admin token shows the admin role', async () => {
  const token = await login('admin@example.test', 'Admin123!');
  const me = await getMe(base, token);
  assert.equal(me.role, 'admin', 'The admin token should give the role admin.');
});
test('a made-up token is refused', async () => {
  await assert.rejects(() => getMe(base, 'not-a-real-token'), undefined, 'A token the server never created must give an error, not a result.');
});
