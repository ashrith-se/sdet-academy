import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeUrl, buildUrl } from './urls.js';

test('a full URL is split into its parts', () => {
  assert.deepEqual(
    describeUrl('https://shop.example.test:8443/products/7?q=tea&page=2#reviews'),
    { protocol: 'https', host: 'shop.example.test', port: '8443', path: '/products/7', query: { q: 'tea', page: '2' }, hash: 'reviews' },
    'Check each part: protocol without the colon, hostname only (no port), the port as text, pathname, query as an object, hash without #.',
  );
});
test('missing parts become empty values', () => {
  assert.deepEqual(
    describeUrl('http://127.0.0.1/'),
    { protocol: 'http', host: '127.0.0.1', port: '', path: '/', query: {}, hash: '' },
    'No port, query or hash: port and hash are empty strings, query is an empty object.',
  );
});
test('a default port is not reported', () => {
  assert.equal(describeUrl('https://example.test:443/x').port, '', 'The URL class hides the default port of the protocol (443 for https), so the answer is an empty string.');
});
test('buildUrl encodes spaces and numbers', () => {
  assert.equal(buildUrl('http://localhost:4320', '/api/products', { q: 'coffee mug', page: 2 }), 'http://localhost:4320/api/products?q=coffee+mug&page=2', 'Use URL + searchParams so spaces are encoded for you.');
});
test('buildUrl with no params has no question mark', () => {
  assert.equal(buildUrl('http://localhost:4320', '/health'), 'http://localhost:4320/health', 'With no params the URL must end after the path.');
});
test('buildUrl encodes dangerous characters', () => {
  assert.equal(buildUrl('http://x.test', '/s', { q: 'a&b=c' }), 'http://x.test/s?q=a%26b%3Dc', 'Characters like & and = inside a value must be percent-encoded or they would split the query.');
});
