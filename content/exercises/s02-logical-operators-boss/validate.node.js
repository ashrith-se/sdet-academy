import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canDelete, displayName } from './admin.js';

test('an active admin can delete', () => {
  assert.strictEqual(canDelete({ role: 'admin' }), true, 'An admin who is not suspended must be allowed to delete.');
  assert.strictEqual(canDelete({ role: 'admin', suspended: false }), true, 'suspended: false means not suspended.');
});
test('a suspended admin cannot delete', () => {
  assert.strictEqual(canDelete({ role: 'admin', suspended: true }), false, 'An admin who is suspended must NOT delete. Use !== true to check "not suspended".');
});
test('a normal user cannot delete', () => {
  assert.strictEqual(canDelete({ role: 'user' }), false, 'A normal user who is not the owner must NOT delete.');
});
test('the owner can delete, even when not an admin or when suspended', () => {
  assert.strictEqual(canDelete({ role: 'user', isOwner: true }), true, 'The owner can always delete.');
  assert.strictEqual(canDelete({ role: 'admin', suspended: true, isOwner: true }), true, 'The owner can delete even when suspended: the "or" part wins.');
});
test('canDelete gives a real true or false', () => {
  assert.strictEqual(canDelete({ role: 'user' }), false, 'Give back false, not undefined. Check isOwner with === true.');
  assert.strictEqual(canDelete({ role: 'user', isOwner: undefined }), false, 'A missing isOwner means false.');
});
test('displayName uses the nickname first', () => {
  assert.strictEqual(displayName({ nickname: 'Mo', name: 'Mona' }), 'Mo', 'The nickname comes first when it is not empty.');
});
test('displayName skips empty text', () => {
  assert.strictEqual(displayName({ nickname: '', name: 'Mona' }), 'Mona', 'Empty text for the nickname counts as missing. Use || here, because it replaces every falsy value.');
});
test('displayName falls back to guest', () => {
  assert.strictEqual(displayName({}), 'guest', 'With no nickname and no name, the answer is "guest".');
  assert.strictEqual(displayName({ nickname: '', name: '' }), 'guest', 'Two empty texts also give "guest".');
});
