import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdict } from './verdict.ts';

test('passed on the first try is passed', () => {
  assert.equal(verdict(['passed']), 'passed', 'One try that passed is a clean pass.');
});
test('failed first and then passed is flaky', () => {
  assert.equal(verdict(['failed', 'passed']), 'flaky', 'The test failed once and then passed. That is "flaky", not "passed".');
});
test('timed out first and then passed is also flaky', () => {
  assert.equal(verdict(['timedOut', 'passed']), 'flaky', 'A timeout is a failure. A test that timed out and then passed is "flaky".');
});
test('failing on every try is failed', () => {
  assert.equal(verdict(['failed', 'failed', 'failed']), 'failed', 'All tries failed, so the verdict is "failed".');
});
test('a skipped test stays skipped', () => {
  assert.equal(verdict(['skipped']), 'skipped', 'A skipped test is not run. The verdict is "skipped".');
});
