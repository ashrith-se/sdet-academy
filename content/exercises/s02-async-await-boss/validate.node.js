import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadDashboard } from './dashboard.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('collects data and errors by key', async () => {
  const r = await loadDashboard({
    user: async () => ({ name: 'Ada' }),
    stats: () => delay(5, [1, 2]),
    news: async () => { throw new Error('news offline'); },
    legacy: () => { throw new Error('legacy exploded'); },
  });
  assert.deepEqual(r.data, { user: { name: 'Ada' }, stats: [1, 2] }, 'Successful loaders belong in `data` under their own keys.');
  assert.deepEqual(r.errors, { news: 'news offline', legacy: 'legacy exploded' }, 'Failures belong in `errors` as MESSAGES under their own keys, including loaders that throw synchronously.');
});
test('all loaders start before any finishes (parallel)', async () => {
  const log = [];
  const make = (name, ms) => async () => { log.push('start ' + name); await delay(ms, 0); log.push('end ' + name); return name; };
  await loadDashboard({ a: make('a', 15), b: make('b', 5), c: make('c', 1) });
  assert.deepEqual(log.slice(0, 3), ['start a', 'start b', 'start c'], 'Loaders ran one at a time. Start them all first (map), then wait with Promise.allSettled.');
});
test('an empty set of loaders', async () => {
  assert.deepEqual(await loadDashboard({}), { data: {}, errors: {} }, 'No loaders: { data: {}, errors: {} }.');
});
test('a loader returning undefined or falsy values is still data', async () => {
  const r = await loadDashboard({ zero: async () => 0, nothing: async () => undefined });
  assert.deepEqual(Object.keys(r.data).sort(), ['nothing', 'zero'], 'Falsy results (0, undefined) are still successes. Decide by the settled status, not by the value.');
  assert.equal(r.data.zero, 0, 'zero should be 0.');
});
test('one failure does not hide the others', async () => {
  const r = await loadDashboard({ ok: async () => 'fine', bad: async () => { throw new Error('nope'); } });
  assert.equal(r.data.ok, 'fine', 'The healthy loader must still deliver its data.');
  assert.equal(r.errors.bad, 'nope', 'The failing loader reports its message.');
});
