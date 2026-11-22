import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './diagnose.js';

test('script A is a syntax problem', () => {
  assert.equal(m.diagnosis.A, 'syntax', 'A SyntaxError means the code is not valid language.');
});
test('script B is a type problem', () => {
  assert.equal(m.diagnosis.B, 'type', `You wrote "${m.diagnosis.B}". "Cannot read properties of undefined" is a TypeError: a dot was used on a missing value.`);
});
test('script C is a missing file', () => {
  assert.equal(m.diagnosis.C, 'file-not-found', `You wrote "${m.diagnosis.C}". ENOENT means "no such file or directory".`);
});
