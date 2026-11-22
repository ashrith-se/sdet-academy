import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shout, firstChar, Counter, safeRun, readCount } from './strictflags.ts';
test('shout adds emphasis', () => {
  assert.equal(shout('hi'), 'HI!', '"hi" should become "HI!".');
});
test('firstChar handles undefined', () => {
  assert.equal(firstChar('abc'), 'a', 'First character of "abc" is "a".');
  assert.equal(firstChar(undefined), '', 'undefined gives the empty string.');
});
test('Counter starts at zero', () => {
  const c = new Counter();
  assert.equal(c.inc(), 1, 'The first inc() should return 1: count must start at 0.');
  assert.equal(readCount.call(c), 1, 'readCount reads this.count.');
});
test('safeRun reports ok or the error message', () => {
  assert.equal(safeRun(() => {}), 'ok', 'No throw is "ok".');
  assert.equal(safeRun(() => { throw new Error('bad'); }), 'bad', 'An Error gives its message.');
  assert.equal(safeRun(() => { throw 'plain'; }), 'plain', 'A thrown string is converted with String().');
});
