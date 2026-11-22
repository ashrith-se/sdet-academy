import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dissectUrl } from './dissect.js';

test('a full URL with every part', () => {
  assert.deepEqual(dissectUrl('http://localhost:4320/shop.html?q=mug&page=2#top'), {
    scheme: 'http', host: 'localhost', port: 4320, path: '/shop.html', query: { q: 'mug', page: '2' }, fragment: 'top',
  }, 'scheme://host:port/path?query#fragment. Query values are strings; port is a number; the fragment has no # sign.');
});
test('default ports and the root path', () => {
  assert.deepEqual(dissectUrl('https://example.test'), { scheme: 'https', host: 'example.test', port: 443, path: '/', query: {}, fragment: '' }, 'No port in the URL: https means 443. No path means "/".');
  assert.equal(dissectUrl('http://example.test/a').port, 80, 'http defaults to 80.');
});
test('query values are decoded', () => {
  assert.deepEqual(dissectUrl('http://x.test/s?q=blue%20mug&tag=a+b').query, { q: 'blue mug', tag: 'a b' }, '%20 and + both mean a space in a query string.');
});
test('invalid text throws', () => {
  assert.throws(() => dissectUrl('not a url'), 'A URL needs a scheme like http://. Let the URL class throw.');
});
