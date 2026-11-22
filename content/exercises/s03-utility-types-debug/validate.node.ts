import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactOf, updateUser, defaults, team } from './roster.ts';
test('contactOf returns id and email', () => {
  assert.deepEqual(contactOf({ id: 1, email: 'a@example.test', name: 'A' }), { id: 1, email: 'a@example.test' }, 'Expected { id, email }.');
});
test('updateUser keeps unchanged fields', () => {
  assert.deepEqual(updateUser({ id: 1, email: 'a', name: 'A' }, { name: 'B' }), { id: 1, email: 'a', name: 'B' }, 'Only the changed field should differ.');
});
test('defaults cover every role', () => {
  assert.deepEqual(defaults, { admin: 3, tester: 2, guest: 1 }, 'guest should be 1.');
});
test('the team is named Quality', () => {
  assert.equal(team.name, 'Quality', 'The team name should be "Quality". Create it with that value instead of reassigning.');
});
