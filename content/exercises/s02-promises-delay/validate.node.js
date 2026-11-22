import { test } from 'node:test';
import assert from 'node:assert/strict';
import { delay, failAfter } from './delay.js';

test('delay returns a promise', () => {
  const p = delay(1, 'x');
  assert.ok(p instanceof Promise, 'delay must RETURN a Promise (use new Promise).');
});
test('delay fulfils with the value after the time', async () => {
  const start = Date.now();
  const value = await delay(30, 'ready');
  assert.equal(value, 'ready', 'The promise should fulfil with the given value.');
  assert.ok(Date.now() - start >= 25, 'The promise settled too early: it should wait about `ms` milliseconds (use setTimeout).');
});
test('failAfter rejects with an Error', async () => {
  await assert.rejects(failAfter(5, 'oat milk gone'), (e) => e instanceof Error && e.message === 'oat milk gone', 'failAfter should REJECT with new Error(message).');
});
