import { test } from 'node:test';
import assert from 'node:assert/strict';
import { login } from './login.js';

const base = process.env.PRACTICE_URL;
await fetch(`${base}/__reset`, { method: 'POST' });

test('valid credentials give 200 and a token', async () => {
  const r = await login('user@example.test', 'Password123!');
  assert.equal(r.status, 200, `Expected status 200 but got ${r.status}. Is login sending a POST with a JSON body to /api/login?`);
  assert.equal(typeof r.body.token, 'string', 'The body of a successful login must contain a token string.');
});
test('a wrong password gives 401 and the error text', async () => {
  const r = await login('user@example.test', 'nope');
  assert.equal(r.status, 401, `Expected 401 for a wrong password but got ${r.status}.`);
  assert.equal(r.body.error, 'Invalid email or password', 'The error message should be exactly "Invalid email or password".');
});
test('an unknown user gives 401', async () => {
  const r = await login('nobody@example.test', 'Password123!');
  assert.equal(r.status, 401, `Expected 401 for an unknown user but got ${r.status}.`);
});
