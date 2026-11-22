import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initials, average, clamp } from './toolbox.ts';
test('initials takes the first letter of each word', () => {
  assert.equal(initials('ada lovelace'), 'AL', '"ada lovelace" should give "AL".');
  assert.equal(initials('  grace   brewster  hopper '), 'GBH', 'Extra spaces must be ignored.');
});
test('initials of empty text is empty', () => {
  assert.equal(initials(''), '', 'Empty text should give an empty string.');
});
test('average works, including the empty array', () => {
  assert.equal(average([2, 4, 9]), 5, 'Average of 2, 4, 9 is 5.');
  assert.equal(average([]), 0, 'Empty array should give 0 (not NaN).');
});
test('clamp keeps numbers inside the range', () => {
  assert.equal(clamp(5, 0, 10), 5, 'Inside the range: unchanged.');
  assert.equal(clamp(-3, 0, 10), 0, 'Below min: return min.');
  assert.equal(clamp(99, 0, 10), 10, 'Above max: return max.');
});
