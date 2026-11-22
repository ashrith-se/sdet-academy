import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authorize } from './authorize.js';

const sessions = {
  abc123: { email: 'ann@example.test', role: 'user' },
  root999: { email: 'boss@example.test', role: 'admin' },
};

test('public routes need no token', () => {
  assert.deepEqual(authorize({}, null, sessions), { status: 200, body: { public: true } }, 'requiredRole null means anyone may enter.');
});
test('a missing Authorization header is 401', () => {
  assert.deepEqual(authorize({}, 'user', sessions), { status: 401, body: { error: 'Missing token' } }, 'No credentials at all: 401 "Missing token".');
});
test('header names are case-insensitive', () => {
  assert.deepEqual(authorize({ AUTHORIZATION: 'Bearer abc123' }, 'user', sessions), { status: 200, body: { email: 'ann@example.test' } }, 'HTTP header names ignore letter case: lowercase them before looking up.');
});
test('a malformed header is 401', () => {
  for (const bad of ['abc123', 'Basic abc123', 'Bearer', 'Bearer a b', 'bearer abc123']) {
    assert.deepEqual(authorize({ authorization: bad }, 'user', sessions), { status: 401, body: { error: 'Malformed Authorization header' } }, `"${bad}" is not exactly "Bearer <token>": expected 401 Malformed Authorization header.`);
  }
});
test('an unknown token is 401', () => {
  assert.deepEqual(authorize({ authorization: 'Bearer nope' }, 'user', sessions), { status: 401, body: { error: 'Invalid token' } }, 'A well-formed but unknown token: 401 "Invalid token".');
  assert.deepEqual(authorize({ authorization: 'Bearer constructor' }, 'user', sessions), { status: 401, body: { error: 'Invalid token' } }, 'Careful: "constructor" is a property every object has. Only tokens the sessions object owns are valid (Object.hasOwn).');
});
test('a user on an admin route is 403, not 401', () => {
  assert.deepEqual(authorize({ authorization: 'Bearer abc123' }, 'admin', sessions), { status: 403, body: { error: 'Forbidden' } }, 'The server knows who Ann is, but she may not enter: that is 403, not 401.');
});
test('an admin may use user routes and admin routes', () => {
  assert.deepEqual(authorize({ authorization: 'Bearer root999' }, 'user', sessions), { status: 200, body: { email: 'boss@example.test' } }, 'Admins may use everything.');
  assert.deepEqual(authorize({ authorization: 'Bearer root999' }, 'admin', sessions), { status: 200, body: { email: 'boss@example.test' } }, 'Admins may use admin routes.');
});
