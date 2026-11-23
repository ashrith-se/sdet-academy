import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uniqueEmail } from './test-data.ts';

test('the email uses the prefix and the safe domain', () => {
  const email = uniqueEmail('ada');
  assert.ok(email.startsWith('ada'), 'The email should start with the prefix, for example ada-1@example.test.');
  assert.ok(email.endsWith('@example.test'), 'Always end with @example.test. It is a made-up domain.');
});

test('two calls give two different emails', () => {
  const first = uniqueEmail('ada');
  const second = uniqueEmail('ada');
  assert.notEqual(first, second, 'Both calls returned the same email. Two tests using it would collide. Put the counter in the text.');
});

test('a hundred calls never repeat', () => {
  const seen = new Set();
  for (let i = 0; i < 100; i++) seen.add(uniqueEmail('bulk'));
  assert.equal(seen.size, 100, 'Every one of 100 emails should be different.');
});
