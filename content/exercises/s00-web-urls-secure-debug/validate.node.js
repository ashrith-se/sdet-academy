import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSecure } from './secure.js';

test('https is secure', () => {
  assert.equal(isSecure('https://shop.test/login'), true, 'The scheme is https: encrypted.');
  assert.equal(isSecure('HTTPS://SHOP.TEST'), true, 'The scheme is case-insensitive.');
});
test('plain http is not secure', () => {
  assert.equal(isSecure('http://shop.test'), false, 'http sends text in the clear. Not secure.');
});
test('the word https elsewhere in the URL does not count', () => {
  assert.equal(isSecure('http://evil.test/?next=https://shop.test'), false, 'Only the SCHEME (the beginning) matters, not a url mentioned in the query.');
  assert.equal(isSecure('http://https.test'), false, 'A host name containing "https" is still http.');
});
test('garbage is not secure and does not crash', () => {
  assert.equal(isSecure('not a url'), false, 'Invalid text: return false.');
  assert.equal(isSecure(''), false, 'Empty text: return false.');
});
