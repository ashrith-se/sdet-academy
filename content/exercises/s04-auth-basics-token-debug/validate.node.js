import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from './session.js';

await fetch(`${process.env.PRACTICE_URL}/__reset`, { method: 'POST' });

test('after a good login me() returns the account', async () => {
  const s = await createSession('user@example.test', 'Password123!');
  assert.equal(s.isAuthenticated(), true, 'Login with the right password should be successful.');
  const me = await s.me();
  assert.equal(me.status, 200, `me() answered ${me.status}. 401 means the server did not recognise the token you sent: print it and check where it comes from.`);
  assert.equal(me.email, 'user@example.test', 'me() should return the account email.');
});
test('a failed login stays unauthenticated', async () => {
  const s = await createSession('user@example.test', 'wrong');
  assert.equal(s.isAuthenticated(), false, 'A wrong password must not authenticate.');
  const me = await s.me();
  assert.equal(me.status, 401, 'Without a valid token the server answers 401.');
});
