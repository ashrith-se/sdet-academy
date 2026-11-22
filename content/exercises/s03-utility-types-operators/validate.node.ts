import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getField, readConfig, email, id } from './operators.ts';
test('getField reads the right property', () => {
  assert.equal(getField({ a: 1, b: 'x' }, 'b'), 'x', 'getField(obj, "b") should return obj.b.');
  assert.equal(email, 'a@example.test', 'email should be read from the user.');
  assert.equal(id, 7, 'id should be 7.');
});
test('readConfig reads from the config', () => {
  assert.equal(readConfig('retries'), 2, 'retries is 2.');
  assert.equal(readConfig('headless'), true, 'headless is true.');
  assert.equal(readConfig('baseUrl'), 'http://localhost:4320', 'baseUrl is the practice app URL.');
});
