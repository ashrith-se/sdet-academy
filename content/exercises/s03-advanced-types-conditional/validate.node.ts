import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describe, yes, el, e1 } from './advanced.ts';
test('describe formats an endpoint', () => {
  assert.equal(describe('POST /api/cart'), 'POST -> /api/cart', 'Expected "POST -> /api/cart".');
  assert.equal(describe(e1), 'GET -> /api/users', 'e1 should describe as "GET -> /api/users".');
});
test('the sample values are intact', () => {
  assert.equal(yes, true, 'Do not change the sample values.');
  assert.equal(el, 'x', 'Do not change the sample values.');
});
