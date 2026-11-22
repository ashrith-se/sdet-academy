import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSearch } from './latest-wins.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('a slow old request is ignored when a newer one exists', async () => {
  const fetcher = (q) => delay(q === 'a' ? 40 : 5, 'results for ' + q);
  const search = createSearch(fetcher);
  const first = search('a');
  const second = search('ab');
  assert.equal(await second, 'results for ab', 'The newest search should deliver its results.');
  assert.equal(await first, null, 'The OLD search "a" finished after "ab" was requested: it is stale and must resolve with null.');
});
test('a single search simply returns its results', async () => {
  const search = createSearch((q) => delay(2, [q, q]));
  assert.deepEqual(await search('x'), ['x', 'x'], 'With no competition the search returns the results.');
});
test('sequential searches are each fresh', async () => {
  const search = createSearch((q) => delay(2, q.toUpperCase()));
  assert.equal(await search('a'), 'A', 'First search is fresh.');
  assert.equal(await search('b'), 'B', 'Second search is fresh too: a finished search is not "stale".');
});
test('each search function has its own counter', async () => {
  const s1 = createSearch((q) => delay(10, 'one ' + q));
  const s2 = createSearch((q) => delay(10, 'two ' + q));
  const [r1, r2] = await Promise.all([s1('x'), s2('x')]);
  assert.deepEqual([r1, r2], ['one x', 'two x'], 'Two independent searches must not make each other stale. Keep the counter INSIDE createSearch.');
});
test('fetch errors still reject', async () => {
  const search = createSearch(async () => { throw new Error('offline'); });
  await assert.rejects(search('x'), /offline/, 'Errors from the fetcher should still reject the search.');
});
