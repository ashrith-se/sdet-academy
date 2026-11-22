import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tryParse, runWithLog } from './catching.js';

test('tryParse reports success', () => {
  assert.deepEqual(tryParse('{"a":1}'), { ok: true, value: { a: 1 } }, 'Valid JSON should give { ok: true, value }.');
});
test('tryParse reports failure with the message', () => {
  const r = tryParse('{bad');
  assert.equal(r.ok, false, 'Invalid JSON should give ok: false.');
  assert.equal(typeof r.error, 'string', '`error` should be the error message TEXT (e.message).');
  assert.ok(r.error.length > 0, 'The message should not be empty.');
});
test('runWithLog logs start and end around a successful call', () => {
  const log = [];
  assert.equal(runWithLog(() => 42, log), 42, 'Return what fn returns.');
  assert.deepEqual(log, ['start', 'end'], 'Expected ["start", "end"].');
});
test('runWithLog still logs end when fn throws, and the error continues', () => {
  const log = [];
  assert.throws(() => runWithLog(() => { throw new Error('boom'); }, log), /boom/, 'The error from fn must still reach the caller. Do not swallow it.');
  assert.deepEqual(log, ['start', 'end'], '"end" must be logged even when fn throws. That is what `finally` is for.');
});
