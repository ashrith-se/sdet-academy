import { test } from 'node:test';
import assert from 'node:assert/strict';
import { longestPassStreak } from './streak.js';

test('finds the longest streak in the middle', () => {
  assert.equal(longestPassStreak(['pass', 'pass', 'fail', 'pass']), 2, 'Two passes in a row, then a fail breaks the run: answer 2.');
  assert.equal(longestPassStreak(['fail', 'pass', 'pass', 'pass', 'fail', 'pass']), 3, 'The longest run is the three in the middle.');
});
test('a streak at the very end still counts', () => {
  assert.equal(longestPassStreak(['fail', 'pass', 'pass', 'pass']), 3, 'The run ends with the array, not with a fail. Update `best` while counting, not only when a run is broken.');
});
test('empty input and no passes give 0', () => {
  assert.equal(longestPassStreak([]), 0, 'An empty list has no streak: 0.');
  assert.equal(longestPassStreak(['fail', 'skip']), 0, 'No pass at all: 0.');
});
test('skips and unknown values break the run', () => {
  assert.equal(longestPassStreak(['pass', 'skip', 'pass']), 1, '"skip" is not "pass", so it breaks the streak: answer 1.');
});
test('ties return the shared length', () => {
  assert.equal(longestPassStreak(['pass', 'pass', 'fail', 'pass', 'pass']), 2, 'Two streaks of 2: the answer is 2, not 4.');
});
test('everything passing', () => {
  assert.equal(longestPassStreak(['pass', 'pass', 'pass']), 3, 'All pass: the streak is the whole array.');
});
