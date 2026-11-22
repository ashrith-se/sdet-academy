import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './hello.js';

test('the message says Hello, happy world!', () => {
  assert.equal(
    m.message,
    'Hello, happy world!',
    `Your message is "${m.message}" but the goal is "Hello, happy world!". Change only the word grumpy, and keep the capital H, the comma and the !`,
  );
});
