import { test } from 'node:test';
import assert from 'node:assert/strict';
import { peek } from './peek.js';

const r = await peek();
test('the status is 200', () => assert.equal(r.status, 200, `Expected 200 but got ${r.status}.`));
test('the content type says JSON', () => assert.ok(String(r.contentType).startsWith('application/json'), `contentType should start with application/json, got ${r.contentType}. Read it from res.headers.get('content-type').`));
test('the server forbids caching', () => assert.equal(r.cacheControl, 'no-store', `cacheControl should be "no-store", got ${r.cacheControl}.`));
test('pageSize=2 returns two items but the total counts everything', () => {
  assert.equal(r.itemCount, 2, `itemCount should be 2 (pageSize=2), got ${r.itemCount}. Is the query string in the URL?`);
  assert.equal(r.total, 24, `total should be 24 (all products), got ${r.total}.`);
});
test('the first product is the first one in the catalogue', () => assert.equal(r.firstName, 'Test Pyramid Poster', `firstName should be "Test Pyramid Poster", got ${r.firstName}.`));
