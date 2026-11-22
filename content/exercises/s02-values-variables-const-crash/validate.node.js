import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countPassed } from './count-passed.js';

test('counts the pass entries', () => {
  assert.equal(countPassed(['pass', 'fail', 'pass']), 2, 'Expected 2 passes. If you saw "Assignment to constant variable", the counter needs `let`, not `const`.');
});
test('an empty list counts zero', () => {
  assert.equal(countPassed([]), 0, 'No results means 0 passes.');
});
test('no passes at all counts zero', () => {
  assert.equal(countPassed(['fail', 'skip']), 0, 'Only the exact text "pass" counts.');
});
