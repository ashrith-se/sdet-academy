import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isUser, greeting } from './guard.ts';
test('real users are recognised', () => {
  assert.equal(isUser({ id: 1, email: 'a@example.test' }), true, 'An object with a number id and a string email is a User.');
  assert.equal(greeting({ id: 1, email: 'a@example.test' }), 'Hello, a@example.test', 'Greeting uses the email.');
});
test('junk is rejected', () => {
  for (const junk of [null, undefined, 5, 'x', {}, { id: 1 }, { email: 'a' }, { id: '1', email: 'a' }, { id: 1, email: 5 }]) {
    assert.equal(isUser(junk), false, `${JSON.stringify(junk)} is not a User: check both fields and their types.`);
  }
  assert.equal(greeting({ id: 1 }), 'Hello, stranger', 'No email: not a user.');
});
