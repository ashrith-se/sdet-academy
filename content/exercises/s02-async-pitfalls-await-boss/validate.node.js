import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitFor } from './wait-for.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('resolves with the truthy value as soon as the condition holds', async () => {
  let calls = 0;
  const value = await waitFor(() => (++calls >= 3 ? 'ready' : false), { intervalMs: 5, timeoutMs: 500 });
  assert.equal(value, 'ready', 'Resolve with the truthy value the condition returned.');
  assert.equal(calls, 3, `The condition should be checked until it is truthy, then polling stops. It was called ${calls} times.`);
});
test('an already-true condition resolves immediately', async () => {
  const start = Date.now();
  assert.equal(await waitFor(() => 42), 42, 'Check right away before sleeping.');
  assert.ok(Date.now() - start < 100, 'Do not sleep before the first check.');
});
test('an async condition that is false is NOT treated as success', async () => {
  let calls = 0;
  const value = await waitFor(async () => { await wait(2); return ++calls >= 3 ? 'async ready' : false; }, { intervalMs: 5, timeoutMs: 500 });
  assert.equal(value, 'async ready', 'A Promise is always truthy! You must `await condition()` before testing its value.');
  assert.equal(calls, 3, 'An async false must keep polling until the third check.');
});
test('times out with a helpful error', async () => {
  const start = Date.now();
  await assert.rejects(waitFor(() => false, { timeoutMs: 40, intervalMs: 5 }), (e) => e instanceof Error && e.message === 'Timed out after 40ms', 'Never-true conditions must reject with "Timed out after 40ms".');
  const elapsed = Date.now() - start;
  assert.ok(elapsed >= 30 && elapsed < 400, `The timeout should happen near the deadline (about 40 ms), took ${elapsed} ms.`);
});
test('a throwing condition is polled again and becomes the cause on timeout', async () => {
  let calls = 0;
  assert.equal(await waitFor(() => { if (++calls < 3) throw new Error('not yet'); return 'ok'; }, { intervalMs: 3, timeoutMs: 500 }), 'ok', 'Errors mean "not yet": poll again.');
  await assert.rejects(waitFor(async () => { throw new Error('always broken'); }, { timeoutMs: 30, intervalMs: 5 }), (e) => e.message === 'Timed out after 30ms' && e.cause?.message === 'always broken', 'When it times out after errors, `cause` should be the last error.');
});
test('checks never overlap', async () => {
  let running = 0;
  let overlap = false;
  let calls = 0;
  await waitFor(async () => {
    running++;
    if (running > 1) overlap = true;
    await wait(8);
    running--;
    return ++calls >= 4;
  }, { intervalMs: 1, timeoutMs: 1000 });
  assert.equal(overlap, false, 'Two checks ran at the same time. Wait for a check to finish before scheduling the next one (a loop with await, not setInterval).');
});
