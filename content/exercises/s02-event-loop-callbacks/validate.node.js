import { test } from 'node:test';
import assert from 'node:assert/strict';
import { userName } from './users.js';

const call = (id) => new Promise((resolve) => userName(id, (error, value) => resolve({ error, value })));
const withTimeout = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r('TIMEOUT'), 500))]);

test('delivers the uppercased name through the callback', async () => {
  const r = await withTimeout(call(1));
  assert.notEqual(r, 'TIMEOUT', 'The callback was never called. Call it from INSIDE getUser\'s callback.');
  assert.equal(r.error, null, 'On success the first argument must be null (no error).');
  assert.equal(r.value, 'ADA', 'Expected "ADA": uppercase the name.');
});
test('passes errors along', async () => {
  const r = await withTimeout(call(99));
  assert.notEqual(r, 'TIMEOUT', 'The callback was never called for an unknown id. Forward the error: callback(error).');
  assert.ok(r.error instanceof Error, 'For an unknown id the first argument should be the Error.');
  assert.match(r.error.message, /not found/, 'The original error should be passed along unchanged.');
  assert.equal(r.value, undefined, 'No value on failure.');
});
