import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loginAndAskMe } from './session.js';

const base = process.env.PRACTICE_URL;

test('the user cookie opens /api/me as a normal user', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await loginAndAskMe(base, 'user@example.test', 'Password123!');
  assert.equal(r.status, 200, 'Expected status 200 from /api/me. A 401 means the server did not get the cookie. Is the header named Cookie?');
  assert.equal(r.email, 'user@example.test', 'The server should know who you are from the cookie alone.');
  assert.equal(r.role, 'user', 'The user account has the role user.');
});
test('the admin cookie shows the admin role', async () => {
  const r = await loginAndAskMe(base, 'admin@example.test', 'Admin123!');
  assert.equal(r.status, 200, 'Expected status 200 from /api/me for the admin.');
  assert.equal(r.role, 'admin', 'The admin account has the role admin.');
});
test('the session cookie is HttpOnly', async () => {
  const r = await loginAndAskMe(base, 'user@example.test', 'Password123!');
  assert.equal(r.httpOnly, true, 'The Set-Cookie header should include HttpOnly. Keep the httpOnly line from the starter.');
});
