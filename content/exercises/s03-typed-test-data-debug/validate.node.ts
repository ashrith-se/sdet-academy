import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeUser } from './users.ts';

test('makeUser() gives the default user', () => {
  assert.deepEqual(makeUser(), { id: 1, name: 'Mina Test', email: 'mina@example.test', role: 'user' }, 'With no overrides, makeUser must give the default user.');
});
test('an override replaces only that field', () => {
  const admin = makeUser({ role: 'admin' });
  assert.equal(admin.role, 'admin', 'The override role: "admin" must be used.');
  assert.equal(admin.name, 'Mina Test', 'Fields you did not override must keep their default.');
});
test('an override does not leak into the next call', () => {
  makeUser({ role: 'admin', name: 'Sam Test' });
  const next = makeUser();
  assert.equal(next.role, 'user', `The next user has role "${next.role}". The first call changed the shared defaults object. Return a NEW object: { ...defaults, ...overrides }.`);
  assert.equal(next.name, 'Mina Test', 'The name was also changed by the earlier call.');
});
test('each call gives a different object', () => {
  assert.notStrictEqual(makeUser(), makeUser(), 'Two calls must give two separate objects, so a test can change its own copy.');
});
