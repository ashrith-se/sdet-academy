import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coveragePercent, knownGaps } from './summary.js';

const areas = [
  { id: 'checkout', results: ['passed', 'passed'] },
  { id: 'login', results: ['passed', 'skipped'] },
  { id: 'search', results: ['failed', 'skipped'] },
  { id: 'cart', results: ['passed'] },
];

test('coverage counts only tests that passed', () => {
  assert.equal(coveragePercent(areas), 57, '4 of 7 tests passed, so the coverage is 57. You got ' + coveragePercent(areas) + '. A skipped test proves nothing, so it must not count.');
});

test('known gaps are the areas with no passed test', () => {
  assert.deepEqual(knownGaps(areas), ['search'], 'Only "search" has no passed test. You got ' + JSON.stringify(knownGaps(areas)) + '. Keep the areas that do NOT have a passed result.');
});

test('an area with only skipped tests is a gap, and an empty list is safe', () => {
  assert.deepEqual(knownGaps([{ id: 'profile', results: ['skipped', 'skipped'] }]), ['profile'], 'An area with only skipped tests is a gap.');
  assert.equal(coveragePercent([]), 0, 'No tests means 0 percent, not an error.');
  assert.deepEqual(knownGaps([]), [], 'No areas means no gaps.');
});
