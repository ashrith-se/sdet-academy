import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report, fastest, firstSettled } from './combinators.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const fail = (ms, m) => new Promise((_, rej) => setTimeout(() => rej(new Error(m)), ms));

test('report collects values and error messages without rejecting', async () => {
  const r = await report([delay(5, 'a'), fail(2, 'boom'), delay(1, 'b'), fail(3, 'bang')]);
  assert.deepEqual(r, { values: ['a', 'b'], errors: ['boom', 'bang'] }, 'Expected values ["a","b"] and errors ["boom","bang"], each in INPUT order (not finish order). Use Promise.allSettled.');
});
test('report on an empty list', async () => {
  assert.deepEqual(await report([]), { values: [], errors: [] }, 'No promises: empty arrays.');
});
test('fastest ignores failures and returns the first success', async () => {
  assert.equal(await fastest([fail(1, 'early failure'), delay(20, 'slow ok'), delay(5, 'quick ok')]), 'quick ok', 'The early FAILURE must be ignored; the first successful one wins: Promise.any.');
});
test('fastest rejects when everything fails', async () => {
  await assert.rejects(fastest([fail(1, 'x'), fail(2, 'y')]), 'When all promises reject, Promise.any rejects too.');
});
test('firstSettled follows the first outcome, even a failure', async () => {
  await assert.rejects(firstSettled([fail(1, 'fast fail'), delay(20, 'slow ok')]), /fast fail/, 'Promise.race settles like the FIRST to settle, and here that is the failure.');
  assert.equal(await firstSettled([delay(1, 'fast ok'), fail(20, 'slow fail')]), 'fast ok', 'The first to settle is the success here.');
});
