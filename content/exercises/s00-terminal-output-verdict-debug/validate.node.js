import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './verdict.js';

test('exit code 0 is passed', () => {
  assert.equal(m.verdict(0), 'passed', 'Exit code 0 means success, so the verdict must be passed.');
});
test('any other exit code is failed', () => {
  assert.equal(m.verdict(1), 'failed', 'Exit code 1 means a problem, so the verdict must be failed.');
  assert.equal(m.verdict(2), 'failed', 'Every non-zero exit code means failed.');
  assert.equal(m.verdict(127), 'failed', 'Even 127 (command not found) is a failure.');
});
