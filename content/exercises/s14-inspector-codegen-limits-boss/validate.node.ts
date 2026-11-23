import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limits } from './limits.ts';

test('a: codegen does not decide what to check', () => {
  assert.equal(limits.a, false, 'Codegen records actions. It does not know what the page should show. The answer is false.');
});
test('b: a recording is a draft for review', () => {
  assert.equal(limits.b, true, 'A recording is a good first draft, but a person must review it. The answer is true.');
});
test('c: codegen prefers user-facing locators', () => {
  assert.equal(limits.c, true, 'Codegen prefers getByRole, getByLabel and similar locators. The answer is true.');
});
test('d: codegen does not organise your data or names', () => {
  assert.equal(limits.d, false, 'Codegen names a test "test" and writes data into the code. You must clean this up. The answer is false.');
});
test('e: a recording is not ready to keep as it is', () => {
  assert.equal(limits.e, false, 'A recording needs checks, names and data cleanup. The answer is false.');
});
