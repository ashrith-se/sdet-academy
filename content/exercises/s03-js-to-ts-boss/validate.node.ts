import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retry, memoize, uniqueBy, tryParseJson } from './toolkit.ts';
test('retry succeeds after transient failures', async () => {
  let calls = 0;
  const result = await retry(async () => { calls += 1; if (calls < 3) throw new Error('flaky ' + calls); return 'done'; }, 5);
  assert.equal(result, 'done', 'The third attempt succeeds.');
  assert.equal(calls, 3, 'Stop retrying after the first success.');
});
test('retry rejects with the last error', async () => {
  let calls = 0;
  await assert.rejects(retry(async () => { calls += 1; throw new Error('fail ' + calls); }, 3), { message: 'fail 3' }, 'After 3 failed attempts reject with the LAST error ("fail 3").');
  await assert.rejects(retry(async () => 1, 0), { message: 'attempts must be >= 1' }, 'attempts below 1 is a usage error.');
});
test('memoize runs the function once per distinct arguments', () => {
  let runs = 0;
  const add = memoize((a: number, b: number) => { runs += 1; return a + b; });
  assert.equal(add(1, 2), 3, '1 + 2 is 3.');
  assert.equal(add(1, 2), 3, 'Same arguments, same answer.');
  assert.equal(runs, 1, 'The second call must come from the cache.');
  add(2, 1);
  assert.equal(runs, 2, 'Different arguments run the function again.');
});
test('memoize caches undefined results too', () => {
  let runs = 0;
  const nothing = memoize((_n: number): undefined => { runs += 1; return undefined; });
  nothing(1); nothing(1);
  assert.equal(runs, 1, 'An undefined result is still a cached result.');
});
test('uniqueBy keeps the first item per key', () => {
  assert.deepEqual(uniqueBy([{ id: 1, v: 'a' }, { id: 2, v: 'b' }, { id: 1, v: 'c' }], (x) => x.id), [{ id: 1, v: 'a' }, { id: 2, v: 'b' }], 'The first item for each id wins.');
});
test('tryParseJson never throws', () => {
  assert.deepEqual(tryParseJson('{"a":1}'), { ok: true, value: { a: 1 } }, 'Valid JSON gives ok: true and the value.');
  const bad = tryParseJson('{nope');
  assert.equal(bad.ok, false, 'Invalid JSON gives ok: false.');
});
