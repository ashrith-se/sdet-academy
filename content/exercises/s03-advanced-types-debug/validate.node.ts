import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isList, partial, url } from './typelevel.ts';
test('isList is true', () => {
  assert.equal(isList, true, 'A number[] is an array, so isList should be true.');
});
test('partial and url keep their values', () => {
  assert.deepEqual(partial, { a: 1 }, 'partial should be { a: 1 }.');
  assert.equal(url, 'https://example.test/cart', 'url should be the cart URL.');
});
