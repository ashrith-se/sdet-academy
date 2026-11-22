import { test } from 'node:test';
import assert from 'node:assert/strict';
import { double, fullName, makeUser, greet } from './arrows.js';

test('double multiplies by two', () => {
  assert.equal(double(4), 8, 'double(4) should be 8. Did you return the value?');
  assert.equal(double(0), 0, 'double(0) should be 0.');
});
test('fullName joins two names with a space', () => {
  assert.equal(fullName('Ada', 'Lovelace'), 'Ada Lovelace', 'Expected "Ada Lovelace" (one space between).');
});
test('makeUser returns an object', () => {
  assert.deepEqual(makeUser('Bo'), { name: 'Bo', active: true }, 'Return the object itself. With an arrow, wrap the braces in parentheses: ({ ... }).');
});
test('greet uses a default', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!', 'greet("Ada") should be "Hello, Ada!".');
  assert.equal(greet(), 'Hello, stranger!', 'With no argument the default "stranger" should be used.');
});
