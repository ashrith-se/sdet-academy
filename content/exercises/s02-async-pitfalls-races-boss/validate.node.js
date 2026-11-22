import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from './cache.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('concurrent gets share one load', async () => {
  let loads = 0;
  const cache = createCache(async (key) => { loads++; await delay(10, null); return key + '!'; });
  const results = await Promise.all([cache.get('a'), cache.get('a'), cache.get('a')]);
  assert.deepEqual(results, ['a!', 'a!', 'a!'], 'Everybody should receive the loaded value.');
  assert.equal(loads, 1, `The loader ran ${loads} times for 3 simultaneous gets. Store the PROMISE in the map immediately, not the value after the await.`);
});
test('later gets use the cache', async () => {
  let loads = 0;
  const cache = createCache(async (key) => { loads++; return key; });
  await cache.get('a');
  await cache.get('a');
  assert.equal(loads, 1, 'A second get after the first finished should hit the cache.');
});
test('different keys are independent', async () => {
  const cache = createCache(async (key) => { await delay(key === 'slow' ? 15 : 1, null); return key; });
  const [a, b] = await Promise.all([cache.get('slow'), cache.get('fast')]);
  assert.deepEqual([a, b], ['slow', 'fast'], 'Each key returns its own value.');
  assert.equal(cache.size(), 2, 'Two keys are cached.');
});
test('failures reach all waiting callers and are not cached', async () => {
  let loads = 0;
  const cache = createCache(async () => { loads++; await delay(5, null); if (loads === 1) throw new Error('flaky load'); return 'ok now'; });
  const settled = await Promise.allSettled([cache.get('k'), cache.get('k')]);
  assert.deepEqual(settled.map((s) => s.status), ['rejected', 'rejected'], 'Both concurrent callers should see the failure.');
  assert.equal(loads, 1, 'The failing load should only have run once for the two callers.');
  assert.equal(await cache.get('k'), 'ok now', 'A failure must NOT be cached forever: the next get should call the loader again.');
  assert.equal(loads, 2, 'The loader should have been called a second time.');
});
test('clear forgets a key', async () => {
  let loads = 0;
  const cache = createCache(async (k) => { loads++; return k + loads; });
  assert.equal(await cache.get('x'), 'x1', 'First load.');
  cache.clear('x');
  assert.equal(await cache.get('x'), 'x2', 'After clear the loader should run again.');
  assert.equal(cache.size(), 1, 'One key is cached again.');
});
test('get always returns a promise, even if the loader throws synchronously', async () => {
  const cache = createCache(() => { throw new Error('sync loader failure'); });
  let p;
  assert.doesNotThrow(() => { p = cache.get('a'); }, 'get() must not throw synchronously.');
  assert.ok(p instanceof Promise, 'get() must return a Promise.');
  await assert.rejects(p, /sync loader failure/, 'The failure should arrive as a rejection.');
  assert.equal(cache.size(), 0, 'A failed load is not kept.');
});
