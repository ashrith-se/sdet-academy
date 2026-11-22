import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './orderStates.js';

const T = { 'created:pay': 'paid', 'paid:ship': 'shipped', 'shipped:deliver': 'delivered', 'created:cancel': 'cancelled', 'paid:cancel': 'cancelled' };
const next = (from, event) => T[from + ':' + event] ?? 'rejected';

test('cases are { from, event, expected } objects', () => {
  const list = cases();
  assert.ok(Array.isArray(list) && list.length >= 8, 'Keep at least 8 cases.');
  for (const c of list) assert.ok(c && typeof c.from === 'string' && typeof c.event === 'string' && typeof c.expected === 'string', 'Each case needs string from, event, expected.');
});

test('every expectation matches the lifecycle', () => {
  for (const c of cases()) {
    assert.equal(c.expected, next(c.from, c.event), 'Wrong expectation: from "' + c.from + '" with "' + c.event + '" you expect "' + c.expected + '". Is there an arrow for that in the lifecycle? If not, the answer is "rejected".');
  }
});

test('all five valid transitions are still covered', () => {
  const got = new Set(cases().map((c) => c.from + ':' + c.event));
  for (const k of Object.keys(T)) assert.ok(got.has(k), 'The valid transition ' + k.replace(':', ' --') + '--> is no longer tested. Do not delete cases, correct them.');
});

test('at least four invalid transitions are tested', () => {
  const invalid = cases().filter((c) => next(c.from, c.event) === 'rejected');
  assert.ok(invalid.length >= 4, 'State testing needs invalid moves too: you have ' + invalid.length + '.');
});
