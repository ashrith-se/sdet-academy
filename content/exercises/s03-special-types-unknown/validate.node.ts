import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeValue } from './inspect.ts';
test('strings report their length', () => {
  assert.equal(describeValue('hello'), 'text of length 5', 'A string "hello" should give "text of length 5".');
});
test('numbers are described', () => {
  assert.equal(describeValue(42), 'number 42', 'The number 42 should give "number 42".');
});
test('everything else is "something else"', () => {
  assert.equal(describeValue(null), 'something else', 'null is neither text nor a number.');
  assert.equal(describeValue({ a: 1 }), 'something else', 'An object is neither text nor a number.');
});
