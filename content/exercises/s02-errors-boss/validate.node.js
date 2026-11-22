import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retry } from './retry.js';

test('returns the first success and stops', () => {
  let calls = 0;
  assert.equal(retry(() => { calls++; return 'ok'; }, 3), 'ok', 'A function that works on the first try should return its result.');
  assert.equal(calls, 1, 'Stop at the first success: fn ran ' + calls + ' times.');
});
test('retries until it works and passes the attempt number', () => {
  const seen = [];
  const result = retry((n) => { seen.push(n); if (n < 3) throw new Error('flaky'); return 'third time lucky'; }, 5);
  assert.equal(result, 'third time lucky', 'The third attempt succeeds, so return its value.');
  assert.deepEqual(seen, [1, 2, 3], 'fn should receive attempt numbers 1, 2, 3 and then stop.');
});
test('throws a summary error with the last cause after all attempts', () => {
  let n = 0;
  assert.throws(() => retry(() => { n++; throw new Error('fail ' + n); }, 3), (e) => {
    assert.equal(e.message, 'Failed after 3 attempts: fail 3', 'Message should be "Failed after 3 attempts: <last message>".');
    assert.equal(e.cause?.message, 'fail 3', 'cause should be the LAST error thrown.');
    return true;
  });
  assert.equal(n, 3, 'fn should be called exactly 3 times.');
});
test('non-Error throws are described with String()', () => {
  assert.throws(() => retry(() => { throw 'plain text'; }, 2), (e) => e.message === 'Failed after 2 attempts: plain text', 'A thrown string should become "Failed after 2 attempts: plain text".');
});
test('bad attempts throw RangeError before calling fn', () => {
  let called = false;
  for (const bad of [0, -1, 1.5, '3', undefined, NaN]) {
    assert.throws(() => retry(() => { called = true; }, bad), RangeError, `attempts = ${String(bad)} should throw a RangeError.`);
  }
  assert.equal(called, false, 'fn must not run when attempts is invalid.');
});
test('a single attempt that fails still reports', () => {
  assert.throws(() => retry(() => { throw new Error('x'); }, 1), /Failed after 1 attempts: x/, 'With attempts = 1 the message is "Failed after 1 attempts: x".');
});
