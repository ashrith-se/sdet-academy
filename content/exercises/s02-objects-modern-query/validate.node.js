import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQuery } from './query.js';

test('joins pairs with &', () => {
  assert.equal(buildQuery({ q: 'shoes', page: 2 }), 'q=shoes&page=2', 'Expected "q=shoes&page=2": key=value pairs joined with &.');
});
test('encodes special characters', () => {
  assert.equal(buildQuery({ q: 'red shoes' }), 'q=red%20shoes', 'Wrap each value in encodeURIComponent so spaces become %20.');
});
test('empty object gives an empty string', () => {
  assert.equal(buildQuery({}), '', 'No params means an empty string.');
});
test('undefined values are skipped', () => {
  assert.equal(buildQuery({ a: 1, b: undefined, c: 3 }), 'a=1&c=3', 'Properties whose value is undefined should be left out.');
});
