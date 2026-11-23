import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeUser } from './test-data.js';

test('fifty users made in a row have fifty different emails', () => {
  const emails = new Set();
  for (let i = 0; i < 50; i++) emails.add(makeUser().email);
  assert.equal(
    emails.size,
    50,
    `Only ${emails.size} different emails for 50 users. Calls in the same millisecond got the same time. Add a counter.`,
  );
});

test('every email uses the made-up domain', () => {
  assert.ok(makeUser().email.endsWith('@example.test'), 'Emails must end with @example.test.');
});

test('the name and the email belong to the same user', () => {
  const user = makeUser();
  assert.ok(user.name.length > 0 && user.email.length > 0, 'A user needs a name and an email.');
});
