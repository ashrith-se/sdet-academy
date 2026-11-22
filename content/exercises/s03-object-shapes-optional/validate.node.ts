import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withEmail, isRemembered } from './creds.ts';
test('withEmail returns a copy with the new email', () => {
  const a = { email: 'a@example.test', password: 'pw' };
  const b = withEmail(a, 'b@example.test');
  assert.equal(b.email, 'b@example.test', 'The returned object should have the new email.');
  assert.equal(b.password, 'pw', 'Other fields must be copied across.');
});
test('withEmail does not change the original', () => {
  const a = { email: 'a@example.test', password: 'pw' };
  withEmail(a, 'b@example.test');
  assert.equal(a.email, 'a@example.test', 'The original object must stay unchanged.');
});
test('isRemembered is a real boolean', () => {
  assert.strictEqual(isRemembered({ email: 'e', password: 'p' }), false, 'Missing rememberMe should give false (not undefined).');
  assert.strictEqual(isRemembered({ email: 'e', password: 'p', rememberMe: true }), true, 'rememberMe: true should give true.');
  assert.strictEqual(isRemembered({ email: 'e', password: 'p', rememberMe: false }), false, 'rememberMe: false should give false.');
});
