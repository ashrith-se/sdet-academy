import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whoAmI } from './whoami.js';

await fetch(`${process.env.PRACTICE_URL}/__reset`, { method: 'POST' });

test('valid credentials give the account email', async () => {
  assert.equal(await whoAmI('user@example.test', 'Password123!'), 'user@example.test', 'After login, call GET /api/me with "Authorization: Bearer <token>" and return its email field.');
});
test('a wrong password gives null', async () => {
  assert.equal(await whoAmI('user@example.test', 'wrong'), null, 'A failed login (401) must return null. Check login.ok before going on.');
});
test('an unknown user gives null', async () => {
  assert.equal(await whoAmI('nobody@example.test', 'Password123!'), null, 'An unknown user cannot log in: return null.');
});
