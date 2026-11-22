import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describe as d } from './describe.js';

test('numbers, strings and booleans show their value', () => {
  assert.equal(d(42), 'number: 42', 'Numbers should read "number: 42".');
  assert.equal(d(0), 'number: 0', 'Zero is a number too. A check like `if (value)` would wrongly skip it.');
  assert.equal(d('hi'), 'string: "hi"', 'Strings should be wrapped in double quotes: string: "hi".');
  assert.equal(d(''), 'string: ""', 'An empty string is still a string. Do not treat falsy values as missing.');
  assert.equal(d(false), 'boolean: false', 'false is a boolean, not "nothing".');
});
test('null and undefined are named', () => {
  assert.equal(d(null), 'null', 'null should read "null" (remember typeof null is "object").');
  assert.equal(d(undefined), 'undefined', 'undefined should read "undefined".');
});
test('arrays report their length', () => {
  assert.equal(d([1, 2, 3]), 'array of 3', 'Arrays should read "array of 3".');
  assert.equal(d([]), 'array of 0', 'An empty array is "array of 0".');
});
test('objects and functions', () => {
  assert.equal(d({ a: 1 }), 'object', 'A plain object should read "object".');
  assert.equal(d(() => 1), 'function', 'A function should read "function".');
});
