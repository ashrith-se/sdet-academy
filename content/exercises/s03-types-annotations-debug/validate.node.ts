import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scores, addScore, point } from './scores.ts';
test('scores are all numbers', () => {
  assert.deepEqual(scores, [90, 85, 70], 'scores should be [90, 85, 70] with no quotes.');
});
test('addScore adds a number and returns the new length', () => {
  const list = [1];
  assert.equal(addScore(list, 2), 2, 'After adding to a 1-item list the length is 2.');
  assert.deepEqual(list, [1, 2], 'The number 2 (not the text "2") should be in the list.');
});
test('point is [3, 4]', () => {
  assert.deepEqual(point, [3, 4], 'point is an (x, y) tuple: [3, 4].');
});
