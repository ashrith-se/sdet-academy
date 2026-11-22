import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagnose } from './diagnose.js';

function boom(fn) { try { fn(); } catch (e) { return e; } }

test('undefined and null property reads', () => {
  assert.equal(diagnose(boom(() => { const o = undefined; return o.name; })), 'missing-value', '"Cannot read properties of undefined" means the value before the dot is missing.');
  assert.equal(diagnose(boom(() => { const o = null; return o.name; })), 'missing-value', 'null behaves the same way.');
});
test('calling something that is not a function', () => {
  assert.equal(diagnose(boom(() => { const o = {}; o.go(); })), 'not-a-function', '"o.go is not a function" should be "not-a-function".');
});
test('unknown names', () => {
  assert.equal(diagnose(boom(() => { return doesNotExist + 1; })), 'not-defined', 'A ReferenceError "x is not defined" should be "not-defined".');
});
test('re-assigning a const', () => {
  assert.equal(diagnose(boom(() => { const c = 1; c = 2; })), 'const-assignment', '"Assignment to constant variable" should be "const-assignment".');
});
test('bad JSON', () => {
  assert.equal(diagnose(boom(() => JSON.parse('{bad'))), 'bad-json', 'JSON.parse failures are SyntaxErrors: "bad-json".');
});
test('anything else', () => {
  assert.equal(diagnose(new Error('custom')), 'other', 'A plain custom error is "other".');
  assert.equal(diagnose(boom(() => new Array(-1))), 'other', 'A RangeError is "other" in this helper.');
});
