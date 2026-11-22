import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageScore, topName } from './scores.ts';
test('averageScore ignores missing scores', () => {
  assert.equal(averageScore([{ name: 'a', score: 4 }, { name: 'b' }, { name: 'c', score: 8 }]), 6, 'Only the scores 4 and 8 count: average 6.');
});
test('averageScore of nothing is 0', () => {
  assert.equal(averageScore([]), 0, 'An empty list averages to 0, not NaN.');
  assert.equal(averageScore([{ name: 'a' }]), 0, 'No scores at all averages to 0, not NaN.');
});
test('topName finds the best scorer', () => {
  assert.equal(topName([{ name: 'a', score: 4 }, { name: 'b', score: 9 }, { name: 'c' }]), 'b', 'b has the highest score.');
  assert.equal(topName([{ name: 'a' }]), '', 'No scores: empty string.');
  assert.equal(topName([]), '', 'No rows: empty string.');
});
test('topName does not reorder the input', () => {
  const rows = [{ name: 'a', score: 1 }, { name: 'b', score: 5 }, { name: 'c', score: 3 }];
  topName(rows);
  assert.deepEqual(rows.map((r) => r.name), ['a', 'b', 'c'], 'Do not sort the caller\'s array.');
});
