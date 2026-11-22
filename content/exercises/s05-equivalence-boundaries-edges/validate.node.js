import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boundaries } from './boundaries.js';

function rule(q, o = {}) {
  const lo = o.lo ?? 1, hi = o.hi ?? 99, t5 = o.t5 ?? 10, t10 = o.t10 ?? 50;
  const loOk = o.loStrict ? q > lo : q >= lo;
  const hiOk = o.hiStrict ? q < hi : q <= hi;
  if (!Number.isInteger(q) || !loOk || !hiOk) return null;
  if (q >= t10) return 10;
  if (q >= t5) return 5;
  return 0;
}
const reference = (q) => rule(q);
const bugs = {
  'the 5% discount starts at 11 instead of 10 (> instead of >=)': (q) => rule(q, { t5: 11 }),
  'the 5% discount starts at 9 instead of 10': (q) => rule(q, { t5: 9 }),
  'the 10% discount starts at 51 instead of 50': (q) => rule(q, { t10: 51 }),
  'the 10% discount starts at 49 instead of 50': (q) => rule(q, { t10: 49 }),
  'quantity 1 is rejected (> 1 instead of >= 1)': (q) => rule(q, { loStrict: true }),
  'quantity 0 is accepted (>= 0 instead of >= 1)': (q) => rule(q, { lo: 0 }),
  'quantity 99 is rejected (< 99 instead of <= 99)': (q) => rule(q, { hiStrict: true }),
  'quantity 100 is accepted (<= 100 instead of <= 99)': (q) => rule(q, { hi: 100 }),
};

test('returns a short list of whole numbers (at most 10)', () => {
  const list = boundaries();
  assert.ok(Array.isArray(list) && list.every((n) => Number.isInteger(n)), 'boundaries() must return an array of whole numbers.');
  assert.ok(list.length >= 1 && list.length <= 10, 'Boundary testing is precise, not exhaustive: use at most 10 values (you gave ' + list.length + ').');
});

for (const [name, buggy] of Object.entries(bugs)) {
  test('your edge values catch the off-by-one: ' + name, () => {
    const caught = boundaries().some((q) => buggy(q) !== reference(q));
    assert.ok(caught, 'This off-by-one survived: "' + name + '". Do you test the value exactly ON that edge and the value just outside it?');
  });
}
