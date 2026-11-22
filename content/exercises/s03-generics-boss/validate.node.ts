import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ok, err, mapResult, unwrapOr, attempt } from './result.ts';
test('ok and err build tagged results', () => {
  assert.deepEqual(ok(1), { ok: true, value: 1 }, 'ok(1) is { ok: true, value: 1 }.');
  assert.deepEqual(err('bad'), { ok: false, error: 'bad' }, 'err("bad") is { ok: false, error: "bad" }.');
});
test('mapResult transforms only successes', () => {
  assert.deepEqual(mapResult(ok(2), (n) => n * 10), { ok: true, value: 20 }, 'A success is transformed.');
  assert.deepEqual(mapResult(err('nope'), (n: number) => n * 10), { ok: false, error: 'nope' }, 'An error passes through unchanged.');
});
test('unwrapOr falls back on errors', () => {
  assert.equal(unwrapOr(ok(3), 0), 3, 'A success returns its value.');
  assert.equal(unwrapOr(err('x'), 9), 9, 'An error returns the fallback.');
  assert.equal(unwrapOr(ok(0), 5), 0, 'A success value of 0 is still a value (not "missing").');
});
test('attempt turns throws into errors', () => {
  assert.deepEqual(attempt(() => 'fine'), { ok: true, value: 'fine' }, 'No throw gives a success.');
  assert.deepEqual(attempt(() => { throw new Error('boom'); }), { ok: false, error: 'boom' }, 'An Error becomes its message.');
  assert.deepEqual(attempt(() => { throw 'text'; }), { ok: false, error: 'text' }, 'A thrown string becomes that string.');
});
