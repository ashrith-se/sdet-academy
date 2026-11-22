import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeSessionCookie } from './sessionCookie.js';

const parts = (s) => s.split(';').map((p) => p.trim());

test('the cookie starts with the encoded name=value pair', () => {
  assert.equal(parts(makeSessionCookie('abc 123;x'))[0], 'session=abc%20123%3Bx', 'The value must be encoded with encodeURIComponent so spaces and semicolons cannot break the header.');
});
test('HttpOnly is set so page scripts cannot read the cookie', () => {
  assert.ok(parts(makeSessionCookie('t')).includes('HttpOnly'), 'Add "HttpOnly" as an attribute.');
});
test('Secure is set so it only travels over https', () => {
  assert.ok(parts(makeSessionCookie('t')).includes('Secure'), 'Add "Secure" as an attribute.');
});
test('SameSite=Lax limits cross-site sending', () => {
  assert.ok(parts(makeSessionCookie('t')).includes('SameSite=Lax'), 'Add "SameSite=Lax".');
});
test('Path and Max-Age are set', () => {
  const p = parts(makeSessionCookie('t'));
  assert.ok(p.includes('Path=/'), 'Add "Path=/" so the cookie is valid across the site.');
  assert.ok(p.includes('Max-Age=3600'), 'Add "Max-Age=3600" so the session ends after an hour.');
});
