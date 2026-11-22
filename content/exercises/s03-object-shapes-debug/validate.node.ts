import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromApi, draft, displayName } from './apiuser.ts';
test('fromApi has a nickname', () => {
  assert.equal(fromApi.nickname, 'ada', 'The property is spelled "nickname" (lower case n).');
});
test('draft is a complete user', () => {
  assert.equal(draft.email, 'draft@example.test', 'draft needs email "draft@example.test".');
  assert.equal(draft.id, 8, 'Keep draft.id as 8.');
});
test('displayName uses the nickname when present', () => {
  assert.equal(displayName({ id: 1, email: 'x@example.test', nickname: 'grace' }), 'GRACE', 'Nickname "grace" becomes "GRACE".');
});
test('displayName falls back to the email name', () => {
  assert.equal(displayName({ id: 2, email: 'alan@example.test' }), 'ALAN', 'No nickname: use the part before @, upper-cased.');
});
