import { test } from 'node:test';
import assert from 'node:assert/strict';
import { captureError } from './reporter.js';

function c() { throw new RangeError('deep problem'); }
function b() { c(); }
function a() { b(); }

test('returns null when nothing throws', () => {
  assert.equal(captureError(() => 42), null, 'No error means null.');
});
test('reports name, message and the call chain innermost first', () => {
  const r = captureError(a);
  assert.equal(r.name, 'RangeError', 'name should be the error type, "RangeError".');
  assert.equal(r.message, 'deep problem', 'message should be the error message.');
  assert.deepEqual(r.frames.slice(0, 3), ['c', 'b', 'a'], 'frames should start with the innermost function: ["c", "b", "a", ...].');
  assert.ok(r.frames.every((f) => typeof f === 'string' && f.length > 0), 'Skip frames without a function name; every entry must be a non-empty string.');
});
test('thrown strings and numbers are NonError', () => {
  assert.deepEqual(captureError(() => { throw 'oops'; }), { name: 'NonError', message: 'oops', frames: [] }, 'A thrown string should give { name: "NonError", message: "oops", frames: [] }.');
  assert.deepEqual(captureError(() => { throw 404; }), { name: 'NonError', message: '404', frames: [] }, 'A thrown number: message is String(404).');
});
test('thrown null and objects do not crash the reporter', () => {
  assert.deepEqual(captureError(() => { throw null; }), { name: 'NonError', message: 'null', frames: [] }, 'null can be thrown too. `null.stack` would crash: use instanceof Error first.');
  const r = captureError(() => { throw { code: 7 }; });
  assert.equal(r.name, 'NonError', 'A plain object is not an Error.');
});
test('custom error subclasses report their own name', () => {
  class AppError extends Error { constructor(m) { super(m); this.name = 'AppError'; } }
  assert.equal(captureError(() => { throw new AppError('x'); }).name, 'AppError', 'Use error.name so subclasses report their own type.');
});
