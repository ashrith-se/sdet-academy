import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportResults, importResults } from './results-store.js';

const list = () => [
  { name: 'login', at: new Date('2024-05-17T10:00:00Z'), token: 'abc' },
  { name: 'cart', at: new Date('2024-05-17T11:00:00Z'), meta: { password: 'p', note: 'ok' } },
];

test('export leaves out token and password at any depth', () => {
  const text = exportResults(list());
  assert.ok(!text.includes('abc'), 'The token value leaked into the JSON. Drop keys named "token" in a replacer function.');
  assert.ok(!text.includes('password'), 'A nested "password" key leaked. The replacer function is called for nested keys too.');
  assert.ok(text.includes('"note":"ok"'), 'Other nested data must stay.');
});
test('export output is valid JSON text', () => {
  assert.equal(typeof exportResults(list()), 'string', 'exportResults must return a STRING of JSON.');
  assert.equal(exportResults([]), '[]', 'An empty list exports as "[]".');
});
test('import brings dates back as real Date objects', () => {
  const back = importResults(exportResults(list()));
  assert.equal(back.length, 2, 'Both results should come back.');
  assert.ok(back[0].at instanceof Date, '`at` should be a real Date again, not a string. Use new Date(text).');
  assert.equal(back[0].at.toISOString(), '2024-05-17T10:00:00.000Z', 'The date value must be preserved.');
  assert.equal(back[0].token, undefined, 'The token must not come back.');
  assert.equal(back[1].meta.note, 'ok', 'Nested data comes back.');
});
test('broken or wrong-shaped files give an empty list', () => {
  assert.deepEqual(importResults('{not json'), [], 'Invalid JSON should give [] (catch the SyntaxError).');
  assert.deepEqual(importResults(''), [], 'Empty text should give [].');
  assert.deepEqual(importResults('{"a":1}'), [], 'Valid JSON that is not an array should give [].');
  assert.deepEqual(importResults('null'), [], 'JSON null is not an array: [].');
});
test('results without a date still import', () => {
  assert.deepEqual(importResults('[{"name":"x"}]'), [{ name: 'x' }], 'A result with no `at` should come back unchanged (do not create an Invalid Date).');
});
