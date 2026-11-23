import { test } from 'node:test';
import assert from 'node:assert/strict';
import { failedRequests } from './requests.ts';

const entries = [
  { method: 'GET', url: '/report.html', status: 200 },
  { method: 'GET', url: '/logo.png', status: 404 },
  { method: 'GET', url: '/style.css', status: 304 },
  { method: 'GET', url: '/api/report', status: 500 },
  { method: 'GET', url: '/old', status: 302 },
  { method: 'GET', url: '/api/cart', status: 401 },
];

test('a 500 and a 404 are both listed', () => {
  const got = failedRequests(entries);
  assert.ok(got.includes('500 GET /api/report'), 'The request with status 500 is missing from your list. Is 500 included by your comparison?');
  assert.ok(got.includes('404 GET /logo.png'), 'The request with status 404 is missing. Any status from 400 up is an error.');
});
test('good statuses are not listed', () => {
  const got = failedRequests(entries);
  assert.ok(!got.some((line) => line.includes('/report.html') || line.includes('/style.css') || line.includes('/old')), 'A request with status 200, 304 or 302 is in your list. Those are not errors.');
});
test('the list keeps the order of the requests', () => {
  assert.deepEqual(failedRequests(entries), ['404 GET /logo.png', '500 GET /api/report', '401 GET /api/cart'], 'Expected the three error requests in the same order as the input.');
});
