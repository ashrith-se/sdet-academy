import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildUrl, retries } from './labels.ts';
test('buildUrl joins the base URL and path', () => {
  assert.equal(buildUrl('/api/me', ''), 'http://localhost:4320/api/me', 'With an empty query the URL is just base + path.');
});
test('buildUrl adds the query string', () => {
  assert.equal(buildUrl('/api/products', 'q=mug'), 'http://localhost:4320/api/products?q=mug', 'With a query the URL is base + path + "?" + query.');
});
test('retries ends as the number 5', () => {
  assert.equal(retries, 5, 'retries should be the number 5 (no quotes).');
});
