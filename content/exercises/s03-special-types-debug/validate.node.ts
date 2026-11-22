import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readAge } from './readage.ts';
test('a numeric age is returned', () => {
  assert.equal(readAge('{"age":42}'), 42, '{"age":42} should give the number 42.');
});
test('a text age is converted to a number', () => {
  assert.strictEqual(readAge('{"age":"42"}'), 42, '{"age":"42"} should give the NUMBER 42, not the text "42".');
});
test('a missing age throws', () => {
  assert.throws(() => readAge('{}'), Error, 'A payload without age must throw an Error, not return undefined.');
});
test('a non-numeric age throws', () => {
  assert.throws(() => readAge('{"age":"abc"}'), Error, '"abc" is not a number: throw an Error, do not return NaN.');
});
