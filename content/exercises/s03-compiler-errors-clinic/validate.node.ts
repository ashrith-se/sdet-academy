import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lookup, isDone, sum, total } from './clinic.ts';
test('lookup finds known names and defaults to 0', () => {
  assert.equal(lookup('ada'), 1, 'ada has score 1.');
  assert.equal(lookup('zed'), 0, 'Unknown names score 0, not undefined.');
});
test('isDone checks the real status', () => {
  assert.equal(isDone('done'), true, '"done" is done.');
  assert.equal(isDone('todo'), false, '"todo" is not done.');
});
test('sum and total are numbers', () => {
  assert.equal(sum, 6, '1 + 2 + 3 is 6.');
  assert.strictEqual(total, 3, '"5" - 2 should be the number 3.');
});
