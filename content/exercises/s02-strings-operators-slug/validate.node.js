import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toSlug } from './slug.js';

test('lowercases and joins words with dashes', () => {
  assert.equal(toSlug('Login Works Fine'), 'login-works-fine', 'Expected "login-works-fine". Lowercase the text and swap each space for a dash.');
});
test('trims spaces at the edges first', () => {
  assert.equal(toSlug('  Checkout '), 'checkout', 'Edge spaces should be trimmed BEFORE replacing, otherwise you get dashes at the ends.');
});
test('a single word stays a single word', () => {
  assert.equal(toSlug('Cart'), 'cart', 'No spaces means no dashes.');
});
