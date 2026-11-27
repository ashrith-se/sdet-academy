import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passRate, flakyRate } from './metrics.js';

const run = [
  { name: 'a', attempts: ['passed'] },
  { name: 'b', attempts: ['passed'] },
  { name: 'c', attempts: ['failed', 'passed'] },
  { name: 'd', attempts: ['failed', 'failed', 'failed'] },
  { name: 'e', attempts: ['failed', 'failed', 'passed'] },
];

test('pass rate counts a test as passed when its LAST attempt passed', () => {
  assert.equal(passRate(run), 80, 'Tests a, b, c and e end with "passed", so 4 of 5 = 80. You got ' + passRate(run) + '. Look at the last attempt, not the first.');
});

test('flaky rate counts only tests that failed first and passed last', () => {
  assert.equal(flakyRate(run), 40, 'Tests c and e are flaky (failed first, passed last): 2 of 5 = 40. Test d failed every time, so it is a real failure. You got ' + flakyRate(run) + '.');
});

test('a run with no flaky tests and an empty run are handled', () => {
  const clean = [{ name: 'a', attempts: ['passed'] }, { name: 'd', attempts: ['failed', 'failed'] }];
  assert.equal(flakyRate(clean), 0, 'A test that failed every time is not flaky. Expected 0.');
  assert.equal(passRate(clean), 50, 'One of two tests ends passed: 50.');
  assert.equal(passRate([]), 0, 'An empty run must give 0, not an error.');
  assert.equal(flakyRate([]), 0, 'An empty run must give 0, not an error.');
});
