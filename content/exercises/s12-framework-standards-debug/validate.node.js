import { test } from 'node:test';
import assert from 'node:assert/strict';
import { specFileName } from './names.js';

test('a two word title works', () => {
  assert.equal(specFileName('Login page'), 'login-page.spec.ts', 'Two words should give login-page.spec.ts.');
});

test('a long title gets a dash for every space', () => {
  assert.equal(
    specFileName('Login with wrong password'),
    'login-with-wrong-password.spec.ts',
    'Every space must become a dash. replace() changes only the first match.',
  );
});

test('extra spaces around the title are removed', () => {
  assert.equal(specFileName('  Cart total  '), 'cart-total.spec.ts', 'Spaces at the start and the end must not become dashes.');
});
