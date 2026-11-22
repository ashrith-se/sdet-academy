import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requirePositive } from './throwing.js';

test('returns positive numbers unchanged', () => {
  assert.equal(requirePositive(5), 5, 'A positive number should be returned as is.');
});
test('throws a TypeError for non-numbers', () => {
  assert.throws(() => requirePositive('abc'), (e) => e instanceof TypeError && e.message.includes('"abc"'), 'A string should throw a TypeError whose message includes the received value "abc".');
  assert.throws(() => requirePositive(NaN), TypeError, 'NaN is typeof "number" but not a usable number: throw a TypeError.');
});
test('throws a RangeError for zero and negatives', () => {
  assert.throws(() => requirePositive(-3), (e) => e instanceof RangeError && e.message.includes('-3'), 'A negative number should throw a RangeError mentioning -3.');
  assert.throws(() => requirePositive(0), RangeError, '0 is not positive: RangeError.');
});
