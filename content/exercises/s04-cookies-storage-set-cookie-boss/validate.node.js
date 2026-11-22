import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSetCookie } from './setCookie.js';

test('a bare cookie has no attributes', () => {
  assert.deepEqual(parseSetCookie('theme=dark'), { name: 'theme', value: 'dark', attrs: {} }, 'Only name=value: attrs must be an empty object.');
});
test('flags become true, max-age becomes a number, names are lowercase', () => {
  assert.deepEqual(
    parseSetCookie('session=abc123; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600'),
    { name: 'session', value: 'abc123', attrs: { path: '/', httponly: true, secure: true, samesite: 'Lax', 'max-age': 3600 } },
    'Flags (HttpOnly, Secure) become true; Max-Age must be a number; keys are lowercase; other values stay text.',
  );
});
test('the cookie value is URL-decoded but attribute values are not', () => {
  const r = parseSetCookie('name=Ann%20Lee; Domain=example.test');
  assert.equal(r.value, 'Ann Lee', 'Decode the cookie value with decodeURIComponent.');
  assert.equal(r.attrs.domain, 'example.test', 'Attribute values stay as they are.');
});
test('Expires keeps its commas and colons', () => {
  const r = parseSetCookie('id=1; Expires=Wed, 21 Oct 2026 07:28:00 GMT');
  assert.equal(r.attrs.expires, 'Wed, 21 Oct 2026 07:28:00 GMT', 'Split the attribute at the FIRST "=" only and never split on commas.');
});
test('values may contain equals signs', () => {
  assert.deepEqual(parseSetCookie('token=a==; Secure'), { name: 'token', value: 'a==', attrs: { secure: true } }, 'Split name=value at the first "=" only.');
});
