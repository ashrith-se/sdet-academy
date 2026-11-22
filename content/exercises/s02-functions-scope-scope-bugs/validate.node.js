import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grade, total } from './scope-bugs.js';

test('grade returns pass at or above 50', () => {
  assert.equal(grade(70), 'pass', 'A ReferenceError ("label is not defined") means `label` was declared inside the { } block and is invisible at the return. Declare it with `let` BEFORE the if.');
  assert.equal(grade(50), 'pass', 'Boundary: 50 is a pass.');
});
test('grade returns fail below 50', () => {
  assert.equal(grade(10), 'fail', 'grade(10) should be "fail".');
});
test('total adds two numbers', () => {
  assert.equal(total(2, 3), 5, 'total(2, 3) should be 5. If you got undefined, the function never used `return`.');
});
