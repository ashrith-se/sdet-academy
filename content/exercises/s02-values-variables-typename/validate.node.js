import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typeName } from './typename.js';

test('plain primitives keep their typeof name', () => {
  assert.equal(typeName(42), 'number', 'typeName(42) should be "number". Fall back to typeof for normal values.');
  assert.equal(typeName('hi'), 'string', 'typeName("hi") should be "string".');
  assert.equal(typeName(true), 'boolean', 'typeName(true) should be "boolean".');
  assert.equal(typeName(undefined), 'undefined', 'typeName(undefined) should be "undefined".');
});
test('null is reported as "null", not "object"', () => {
  assert.equal(typeName(null), 'null', 'typeof null is the famous lie "object". Check value === null before falling back to typeof.');
});
test('arrays are reported as "array"', () => {
  assert.equal(typeName([1, 2]), 'array', 'Use Array.isArray(value) to spot arrays; typeof says "object".');
  assert.equal(typeName([]), 'array', 'An empty array is still an array.');
});
test('plain objects and functions are still reported by typeof', () => {
  assert.equal(typeName({}), 'object', 'A plain object should be "object".');
  assert.equal(typeName(() => 1), 'function', 'A function should be "function".');
});
