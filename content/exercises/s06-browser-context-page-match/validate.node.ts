import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whatIsIt } from './three-words.ts';

test('browser is the whole program', () => {
  assert.equal(whatIsIt.browser, 'A', 'Leave browser as A.');
});
test('context is a clean profile', () => {
  assert.equal(whatIsIt.context, 'B', 'You wrote "' + whatIsIt.context + '". A context holds cookies and storage, like a fresh profile. That is B.');
});
test('page is one tab', () => {
  assert.equal(whatIsIt.page, 'C', 'You wrote "' + whatIsIt.page + '". A page is one tab. That is C.');
});
