import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './transcripts.js';

test('transcript 1 ended with exit code 0', () => {
  assert.equal(m.verdicts.first, 'passed', 'Exit code 0 means passed.');
});
test('transcript 2 ended with exit code 1', () => {
  assert.equal(m.verdicts.second, 'failed', 'Exit code 1 means failed. The error text on the screen agrees.');
});
test('transcript 3 had a warning on stderr but ended with exit code 0', () => {
  assert.equal(m.verdicts.third, 'passed', 'A warning on stderr is not a failure. The exit code is 0, so the verdict is passed.');
});
