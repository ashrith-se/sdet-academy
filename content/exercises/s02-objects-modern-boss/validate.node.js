import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUser } from './normalize.js';

const full = () => ({ id: 7, profile: { firstName: ' Ada ', lastName: 'Lovelace' }, contact: { email: 'ADA@Example.test' }, roles: ['admin', 'qa'] });

test('a complete record is normalised', () => {
  assert.deepEqual(normalizeUser(full()), { id: 7, name: 'Ada Lovelace', email: 'ada@example.test', roles: ['admin', 'qa'], isAdmin: true }, 'Expected trimmed name "Ada Lovelace", lowercased email, roles copied, isAdmin true.');
});
test('missing sections do not crash', () => {
  assert.deepEqual(normalizeUser({ id: 1 }), { id: 1, name: 'Anonymous', email: null, roles: [], isAdmin: false }, 'With no profile, contact or roles: name "Anonymous", email null, roles [], isAdmin false.');
});
test('null and undefined input are treated as empty', () => {
  assert.deepEqual(normalizeUser(null), { id: null, name: 'Anonymous', email: null, roles: [], isAdmin: false }, 'raw === null must not throw: use `raw ?? {}`.');
  assert.deepEqual(normalizeUser(undefined).roles, [], 'undefined input should also give empty roles.');
});
test('only one name part is used without extra spaces', () => {
  assert.equal(normalizeUser({ profile: { lastName: 'Lovelace' } }).name, 'Lovelace', 'Only a last name: just "Lovelace" with no leading space.');
  assert.equal(normalizeUser({ profile: { firstName: '   ', lastName: ' ' } }).name, 'Anonymous', 'Names that are only spaces count as missing.');
});
test('id 0 is kept', () => {
  assert.equal(normalizeUser({ id: 0 }).id, 0, 'id 0 is a real id. Use ?? null, not || null.');
});
test('roles are copied and raw is not modified', () => {
  const raw = full();
  const user = normalizeUser(raw);
  user.roles.push('hacker');
  assert.deepEqual(raw.roles, ['admin', 'qa'], 'The result shared the roles array with the input. Return a copy ([...roles]).');
  assert.equal(raw.profile.firstName, ' Ada ', 'Do not modify the raw record.');
});
