import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeMultiplier, applyTwice } from './multiplier.js';

test('makeMultiplier returns a function that multiplies', () => {
  assert.equal(typeof makeMultiplier(3), 'function', 'makeMultiplier(3) must RETURN A FUNCTION, not a number.');
  assert.equal(makeMultiplier(3)(5), 15, 'makeMultiplier(3)(5) should be 15.');
  assert.equal(makeMultiplier(0)(5), 0, 'A factor of 0 is valid.');
});
test('each multiplier remembers its own factor', () => {
  const double = makeMultiplier(2);
  const triple = makeMultiplier(3);
  assert.equal(double(10), 20, 'double(10) should be 20.');
  assert.equal(triple(10), 30, 'triple(10) should be 30: each machine remembers its own factor.');
});
test('applyTwice calls the function two times', () => {
  assert.equal(applyTwice(makeMultiplier(3), 2), 18, '2 -> 6 -> 18.');
  assert.equal(applyTwice((s) => s + '!', 'hi'), 'hi!!', 'applyTwice should work with any function, not just multipliers.');
});
