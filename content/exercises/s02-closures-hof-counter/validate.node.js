import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCounter } from './counter.js';

test('counts up by one and remembers between calls', () => {
  const c = makeCounter();
  assert.equal(c(), 1, 'First call should return 1.');
  assert.equal(c(), 2, 'Second call should return 2: the counter must REMEMBER its value between calls (closure).');
  assert.equal(c(), 3, 'Third call should return 3.');
});
test('start value is respected', () => {
  assert.equal(makeCounter(10)(), 11, 'makeCounter(10) should start from 10, so the first call returns 11.');
});
test('two counters do not share state', () => {
  const a = makeCounter();
  const b = makeCounter();
  a(); a();
  assert.equal(b(), 1, 'Counter b must start fresh. Is `count` declared INSIDE makeCounter (not at the top of the file)?');
});
