import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagnosis } from './diagnosis.ts';

test('failure A: the text was found but it was different', () => {
  assert.equal(diagnosis.A, 'wrong-value', 'A shows Expected and Received texts. The element was found, so the cause is "wrong-value". You wrote "' + diagnosis.A + '".');
});
test('failure B: an assertion waited and the element never appeared', () => {
  assert.equal(diagnosis.B, 'element-missing', 'B says "element(s) not found" inside an expect. The cause is "element-missing". You wrote "' + diagnosis.B + '".');
});
test('failure C: the locator matched two elements', () => {
  assert.equal(diagnosis.C, 'too-many-matches', 'C says "resolved to 2 elements". The cause is "too-many-matches". You wrote "' + diagnosis.C + '".');
});
test('failure D: a click waited until the test timeout', () => {
  assert.equal(diagnosis.D, 'action-timeout', 'D says "Test timeout" on a click with a call log that keeps waiting. The cause is "action-timeout". You wrote "' + diagnosis.D + '".');
});
