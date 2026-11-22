import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeUser, summary, register, lock, defaultUser, quick } from './builder.ts';
test('makeUser applies overrides over the defaults', () => {
  assert.deepEqual(makeUser(), defaultUser, 'With no overrides you get the defaults.');
  assert.equal(makeUser({ admin: true }).admin, true, 'The override should win.');
  assert.equal(makeUser({ admin: true }).email, 'user@example.test', 'Other fields keep their defaults.');
  assert.equal(quick.email, 'quick@example.test', 'quick should use the overridden email.');
});
test('summary keeps only id and email', () => {
  assert.deepEqual(summary(defaultUser), { id: 1, email: 'user@example.test' }, 'Expected only { id, email }.');
});
test('register attaches the id', () => {
  assert.deepEqual(register({ email: 'a', name: 'A', admin: false }, 9), { email: 'a', name: 'A', admin: false, id: 9 }, 'The new user should carry id 9.');
});
test('lock returns a frozen copy', () => {
  const u = lock(defaultUser);
  assert.equal(Object.isFrozen(u), true, 'Use Object.freeze to freeze the copy at runtime too.');
  assert.notEqual(u, defaultUser, 'Return a copy, not the original object.');
});
