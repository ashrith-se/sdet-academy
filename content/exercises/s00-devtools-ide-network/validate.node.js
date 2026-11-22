import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summariseNetwork } from './network.js';

const ENTRIES = [
  { method: 'GET', url: '/shop.html', status: 200, type: 'document', ms: 12 },
  { method: 'GET', url: '/style.css', status: 200, type: 'stylesheet', ms: 4 },
  { method: 'GET', url: '/shop.js', status: 404, type: 'script', ms: 6 },
  { method: 'GET', url: '/api/products', status: 200, type: 'fetch', ms: 85 },
  { method: 'GET', url: '/api/me', status: 401, type: 'fetch', ms: 9 },
  { method: 'GET', url: '/ads/banner.png', status: 0, type: 'image', ms: 30 },
];
test('counts requests and groups them by type', () => {
  const r = summariseNetwork(ENTRIES);
  assert.equal(r.total, 6, 'Six requests in total.');
  assert.deepEqual(r.byType, { document: 1, stylesheet: 1, script: 1, fetch: 2, image: 1 }, 'Count how many requests each type has.');
});
test('failed means 400 and above, or no answer at all (0)', () => {
  assert.deepEqual(summariseNetwork(ENTRIES).failed, ['/shop.js', '/api/me', '/ads/banner.png'], '404, 401 and the status-0 request are failures; 200s are not. Keep the original order.');
});
test('the slowest request', () => {
  assert.equal(summariseNetwork(ENTRIES).slowest, '/api/products', 'The 85 ms API call is the slowest.');
  assert.equal(summariseNetwork([{ method: 'GET', url: '/a', status: 200, type: 'fetch', ms: 5 }, { method: 'GET', url: '/b', status: 200, type: 'fetch', ms: 5 }]).slowest, '/a', 'With a tie the first one wins.');
});
test('an empty list', () => {
  assert.deepEqual(summariseNetwork([]), { total: 0, failed: [], slowest: null, byType: {} }, 'No requests: zero, empty list, null, empty object.');
});
