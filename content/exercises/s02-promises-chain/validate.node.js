import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doubleThenAdd, withDefault } from './chain.js';

test('doubleThenAdd doubles then adds', async () => {
  assert.equal(await doubleThenAdd(Promise.resolve(5), 1), 11, '5 doubled is 10, plus 1 is 11.');
});
test('doubleThenAdd lets a rejection pass through', async () => {
  await assert.rejects(doubleThenAdd(Promise.reject(new Error('nope')), 1), /nope/, 'A rejected input should stay rejected: the then-steps are skipped.');
});
test('withDefault keeps a good value', async () => {
  assert.equal(await withDefault(Promise.resolve('ok'), 'fb'), 'ok', 'A fulfilled promise keeps its value.');
});
test('withDefault replaces a rejection', async () => {
  assert.equal(await withDefault(Promise.reject(new Error('x')), 'fb'), 'fb', 'A rejected promise should give the fallback.');
});
