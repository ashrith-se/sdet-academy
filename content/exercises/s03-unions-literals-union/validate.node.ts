import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatId } from './union.ts';
test('strings are upper-cased', () => {
  assert.equal(formatId('login-7'), 'LOGIN-7', 'A string id should be upper-cased.');
});
test('numbers are padded to 4 digits', () => {
  assert.equal(formatId(42), '0042', '42 should become "0042".');
  assert.equal(formatId(12345), '12345', 'Longer numbers are not cut.');
});
