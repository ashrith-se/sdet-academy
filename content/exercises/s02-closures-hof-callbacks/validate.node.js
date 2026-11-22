import { test } from 'node:test';
import assert from 'node:assert/strict';
import { repeat, passedNames, upperAll } from './callbacks.js';

test('repeat calls the callback with each index', () => {
  const seen = [];
  repeat(3, (i) => seen.push(i));
  assert.deepEqual(seen, [0, 1, 2], 'repeat(3, cb) should call cb(0), cb(1), cb(2).');
  const none = [];
  repeat(0, (i) => none.push(i));
  assert.deepEqual(none, [], 'repeat(0, cb) should never call the callback.');
});
test('passedNames keeps only passing names', () => {
  const results = [{ name: 'login', status: 'pass' }, { name: 'cart', status: 'fail' }, { name: 'pay', status: 'pass' }];
  assert.deepEqual(passedNames(results), ['login', 'pay'], 'Expected ["login", "pay"]: filter by status first, then map to name.');
  assert.deepEqual(passedNames([]), [], 'An empty list gives an empty list.');
});
test('upperAll returns a new uppercased array and leaves the input alone', () => {
  const words = ['a', 'bc'];
  assert.deepEqual(upperAll(words), ['A', 'BC'], 'Every word should be uppercased.');
  assert.deepEqual(words, ['a', 'bc'], 'Do not change the input array; map builds a new one.');
});
