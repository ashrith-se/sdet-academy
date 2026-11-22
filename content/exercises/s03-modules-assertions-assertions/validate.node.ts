import { test } from 'node:test';
import assert from 'node:assert/strict';
import { endpoints, loginPath, assertDefined, emailOf } from './safer.ts';
test('endpoints are all strings', () => {
  assert.equal(endpoints.me, '/api/me', 'me should be "/api/me".');
  assert.equal(loginPath, '/api/login', 'loginPath is the login endpoint.');
});
test('assertDefined throws only for undefined', () => {
  assert.throws(() => assertDefined(undefined, 'thing'), { message: 'thing is not defined' }, 'undefined should throw "thing is not defined".');
  assert.doesNotThrow(() => assertDefined(0, 'zero'), '0 is defined: do not use a falsy check.');
  assert.doesNotThrow(() => assertDefined('', 'empty'), 'The empty string is defined too.');
});
test('emailOf finds users or explains what is missing', () => {
  const users = [{ id: 1, email: 'a@example.test' }];
  assert.equal(emailOf(users, 1), 'a@example.test', 'User 1 has that email.');
  assert.throws(() => emailOf(users, 2), { message: 'user 2 is not defined' }, 'A missing user should throw "user 2 is not defined".');
});
