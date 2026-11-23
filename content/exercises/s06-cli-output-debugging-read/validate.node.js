import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './run-report.js';

test('the failed file is the cart file', () => {
  assert.equal(answers.failedFile, 'tests/cart.spec.js', 'You wrote "' + answers.failedFile + '". Find the line with the cross mark: its file is tests/cart.spec.js.');
});
test('two tests passed', () => {
  assert.equal(answers.passedCount, 2, 'You wrote ' + answers.passedCount + '. The last line says how many passed.');
});
test('the exit code is 1 because a test failed', () => {
  assert.equal(answers.exitCode, 1, 'You wrote ' + answers.exitCode + '. Exit code 0 means every test passed. Any failure makes it 1.');
});
