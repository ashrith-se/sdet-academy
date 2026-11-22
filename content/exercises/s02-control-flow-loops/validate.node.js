import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstFailIndex, countdown } from './loops.js';

test('firstFailIndex finds the first fail', () => {
  assert.equal(firstFailIndex(['pass', 'pass', 'fail', 'fail']), 2, 'The first "fail" is at index 2. Return the index as soon as you see it.');
  assert.equal(firstFailIndex(['fail']), 0, 'Index 0 is a valid answer: do not treat 0 as "not found".');
});
test('firstFailIndex returns -1 when there is no fail', () => {
  assert.equal(firstFailIndex(['pass', 'pass']), -1, 'No "fail" anywhere: return -1 after the loop.');
  assert.equal(firstFailIndex([]), -1, 'An empty list has no failures: -1.');
});
test('countdown counts down to 1', () => {
  assert.deepEqual(countdown(3), [3, 2, 1], 'countdown(3) should be [3, 2, 1].');
  assert.deepEqual(countdown(1), [1], 'countdown(1) should be [1].');
});
test('countdown(0) is empty', () => {
  assert.deepEqual(countdown(0), [], 'Zero means no rounds: the while condition should be false immediately.');
});
