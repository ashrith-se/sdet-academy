import { test } from 'node:test';
import assert from 'node:assert/strict';
import { minLength, startsWith, allPass } from './validators.ts';
test('minLength accepts long enough text', () => {
  assert.equal(minLength(3)('abc'), true, '"abc" has 3 characters, which is enough for minLength(3).');
  assert.equal(minLength(3)('ab'), false, '"ab" is too short for minLength(3).');
});
test('startsWith checks the prefix', () => {
  assert.equal(startsWith('user')('user1'), true, '"user1" starts with "user".');
  assert.equal(startsWith('user')('admin'), false, '"admin" does not start with "user".');
});
test('allPass needs every validator to agree', () => {
  assert.equal(allPass([minLength(3), startsWith('u')], 'user'), true, 'Both validators accept "user".');
  assert.equal(allPass([minLength(3), startsWith('u')], 'ux'), false, 'minLength(3) rejects "ux".');
  assert.equal(allPass([], 'anything'), true, 'No validators means nothing rejects the value.');
});
