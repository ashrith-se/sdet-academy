import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valueOrFallback } from './fallback.js';

test('returns the loaded value', async () => {
  assert.equal(await valueOrFallback(async () => 42, 'fb'), 42, 'A successful load should return its value.');
});
test('async failures use the fallback', async () => {
  assert.equal(await valueOrFallback(async () => { throw new Error('x'); }, 'fb'), 'fb', 'The rejection escaped the try/catch. Inside a try, write `return await load()` so the rejection is thrown INSIDE the try block.');
});
test('synchronous throws use the fallback too', async () => {
  assert.equal(await valueOrFallback(() => { throw new Error('sync'); }, 'fb'), 'fb', 'A load function that throws immediately should also give the fallback.');
});
