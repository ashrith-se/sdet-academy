import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './login.js';

test('the login address uses https', () => {
  assert.equal(new URL(m.loginUrl).protocol, 'https:', `Your address "${m.loginUrl}" does not use https. A login page must be sent over https so nobody on the way can read the password.`);
});
test('host and path stay the same', () => {
  const u = new URL(m.loginUrl);
  assert.equal(u.hostname, 'shop.example.test', 'Keep the host shop.example.test.');
  assert.equal(u.pathname, '/login', 'Keep the path /login.');
});
