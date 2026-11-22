import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getTitle } from './title.js';

test('without a document it answers instead of crashing', () => {
  assert.equal(getTitle(), 'no document', 'In Node there is no document. Guard with typeof, which never throws.');
});
test('with a document it reads the title', () => {
  globalThis.document = { title: 'Sign in' };
  try {
    assert.equal(getTitle(), 'Sign in', 'When a document exists, return its title.');
  } finally {
    delete globalThis.document;
  }
});
