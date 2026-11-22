import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './fixmode.js';

test('the string is a valid 10 character permission string', () => {
  assert.equal(typeof m.fixedMode, 'string', 'fixedMode must be text in quote marks.');
  assert.equal(m.fixedMode.length, 10, `Your string "${m.fixedMode}" has ${m.fixedMode.length} characters. A full permission string has exactly 10: one for the type and nine letters or dashes.`);
});
test('the owner can now run the file', () => {
  assert.equal(m.fixedMode[3], 'x', `The owner group is "${m.fixedMode.slice(1, 4)}". The third letter must be x so the owner may run the file.`);
});
test('nobody else gained the right to write', () => {
  assert.equal(m.fixedMode[5], '-', 'The group must not get write access. Change only the owner x.');
  assert.equal(m.fixedMode[8], '-', 'Others must not get write access. Change only the owner x.');
});
