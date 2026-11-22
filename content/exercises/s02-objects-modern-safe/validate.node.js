import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cityOf, retriesOf } from './safe.js';

test('cityOf reads a present city', () => {
  assert.equal(cityOf({ address: { city: 'Oslo' } }), 'Oslo', 'Expected "Oslo".');
});
test('cityOf survives missing pieces', () => {
  assert.equal(cityOf({}), 'unknown', 'No address: a TypeError means you read .city of undefined. Use ?. and ?? "unknown".');
  assert.equal(cityOf({ address: {} }), 'unknown', 'Address without city: "unknown".');
  assert.equal(cityOf(null), 'unknown', 'user is null: "unknown", no crash.');
});
test('retriesOf uses the default only when missing', () => {
  assert.equal(retriesOf({}), 3, 'No retries configured: the default is 3.');
  assert.equal(retriesOf({ retries: 5 }), 5, 'A configured 5 stays 5.');
  assert.equal(retriesOf({ retries: 0 }), 0, '0 is a real choice ("never retry"). `||` replaces 0; `??` does not.');
});
