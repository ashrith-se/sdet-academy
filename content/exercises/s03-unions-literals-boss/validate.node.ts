import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escalate, sortByPriority, normaliseId } from './bugs.ts';
test('escalate moves up one level and stops at high', () => {
  assert.equal(escalate('low'), 'medium', 'low escalates to medium.');
  assert.equal(escalate('medium'), 'high', 'medium escalates to high.');
  assert.equal(escalate('high'), 'high', 'high stays high.');
});
test('sortByPriority puts high first and keeps ties in order', () => {
  const bugs = [
    { id: 'a', title: 'A', priority: 'low' as const },
    { id: 'b', title: 'B', priority: 'high' as const },
    { id: 'c', title: 'C', priority: 'medium' as const },
    { id: 'd', title: 'D', priority: 'high' as const },
  ];
  assert.deepEqual(sortByPriority(bugs).map((b) => b.id), ['b', 'd', 'c', 'a'], 'Expected high (b, d in original order), then medium (c), then low (a).');
});
test('sortByPriority does not change the input', () => {
  const bugs = [{ id: 'a', title: 'A', priority: 'low' as const }, { id: 'b', title: 'B', priority: 'high' as const }];
  sortByPriority(bugs);
  assert.deepEqual(bugs.map((b) => b.id), ['a', 'b'], 'Sort a copy ([...bugs]), not the original array.');
});
test('normaliseId handles numbers and text', () => {
  assert.equal(normaliseId(7), 'BUG-007', '7 should become "BUG-007".');
  assert.equal(normaliseId(1234), 'BUG-1234', 'Numbers longer than 3 digits are not cut.');
  assert.equal(normaliseId('  bug-9 '), 'BUG-9', 'Strings are trimmed and upper-cased.');
});
