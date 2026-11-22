import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCounter } from './counter.js';

test('counts up with the name in the label', () => {
  const next = makeCounter('Ann');
  assert.equal(next(), 'Ann #1', 'First call: "Ann #1". If you see a TypeError, read its message; if a ReferenceError, look for a misspelt name.');
  assert.equal(next(), 'Ann #2', 'Second call: the counter remembers.');
});
test('counters are independent', () => {
  const a = makeCounter('A');
  const b = makeCounter('B');
  a();
  a();
  assert.equal(b(), 'B #1', 'Each counter has its own count.');
  assert.equal(a(), 'A #3', 'a is on its third call.');
});
