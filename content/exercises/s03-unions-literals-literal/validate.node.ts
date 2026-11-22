import { test } from 'node:test';
import assert from 'node:assert/strict';
import { results, countFails, Role, canDelete, first } from './literals.ts';
test('results hold only pass and fail', () => {
  assert.deepEqual(results, ['pass', 'fail', 'pass', 'fail'], 'The second result is "fail" (spelled correctly).');
});
test('countFails counts "fail"', () => {
  assert.equal(countFails(['pass', 'fail', 'fail']), 2, 'Two of the three are "fail".');
  assert.equal(countFails([]), 0, 'An empty list has no failures.');
});
test('Role is a plain object with the right values', () => {
  assert.equal(Role.Admin, 'admin', 'Role.Admin should be "admin".');
  assert.equal(first, 'admin', 'first should be "admin".');
});
test('only admins can delete', () => {
  assert.equal(canDelete(Role.Admin), true, 'Admins can delete.');
  assert.equal(canDelete(Role.Tester), false, 'Testers cannot delete.');
  assert.equal(canDelete(Role.Guest), false, 'Guests cannot delete.');
});
