import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiLogin } from './login.ts';

const base = process.env.PRACTICE_URL ?? '';
const me = async (token: string): Promise<{ role?: string }> =>
  (await (await fetch(`${base}/api/me`, { headers: { authorization: `Bearer ${token}` } })).json()) as { role?: string };

test('the normal user gets a token that works', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const token = await apiLogin(base, 'user@example.test');
  assert.equal(typeof token, 'string', 'apiLogin should return the token text.');
  assert.equal((await me(token)).role, 'user', 'The token of user@example.test should belong to the role user.');
});
test('the admin gets a token that works', async () => {
  const token = await apiLogin(base, 'admin@example.test');
  assert.equal(typeof token, 'string', 'apiLogin should return a token for the admin. A wrong password gives status 401. Check the admin password: Admin123!');
  assert.equal((await me(token)).role, 'admin', 'The token of admin@example.test should belong to the role admin.');
});
