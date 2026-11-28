import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exitCodeFor } from './exitcode.js';

test('no failed tests gives exit code 0 (success)', () => {
  assert.equal(exitCodeFor(0), 0, `exitCodeFor(0) gave ${exitCodeFor(0)}. When nothing failed, the exit code must be 0, because 0 means success.`);
});
test('one failed test gives a non-zero exit code', () => {
  assert.notEqual(exitCodeFor(1), 0, 'exitCodeFor(1) gave 0. A failed test must never end with 0: the build server would show a green tick.');
});
test('many failed tests give exit code 1', () => {
  assert.equal(exitCodeFor(7), 1, `exitCodeFor(7) gave ${exitCodeFor(7)}. Any number of failures gives the same failure code, 1.`);
});
