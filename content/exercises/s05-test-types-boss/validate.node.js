import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planRun } from './plan.js';

const tests = [
  { id: 't1', area: 'login', critical: true },
  { id: 't2', area: 'cart', critical: false },
  { id: 't3', area: 'cart', critical: true },
  { id: 't4', area: 'search', critical: false },
  { id: 't5', area: 'cart', critical: false },
  { id: 't6', area: 'login', critical: false },
];

test('smoke = critical, sanity = changed area minus smoke, regression = the rest', () => {
  assert.deepEqual(planRun(tests, 'cart'), { smoke: ['t1', 't3'], sanity: ['t2', 't5'], regression: ['t4', 't6'] },
    'cart changed: smoke [t1,t3]; sanity = cart tests not already in smoke [t2,t5]; regression = everything left [t4,t6].');
});
test('a critical test in the changed area is run once (in smoke only)', () => {
  const plan = planRun(tests, 'login');
  assert.deepEqual(plan.smoke, ['t1', 't3']);
  assert.deepEqual(plan.sanity, ['t6'], 't1 is login AND critical: it already ran in smoke, so it must not repeat in sanity.');
  assert.deepEqual(plan.regression, ['t2', 't4', 't5']);
});
test('an area with no tests gives an empty sanity list', () => {
  const plan = planRun(tests, 'payments');
  assert.deepEqual(plan.sanity, [], 'No tests in the changed area: sanity is empty.');
  assert.equal(plan.smoke.length + plan.regression.length, 6, 'Every test still runs exactly once.');
});
test('no critical tests and an empty list are handled', () => {
  assert.deepEqual(planRun([{ id: 'a', area: 'x', critical: false }], 'x'), { smoke: [], sanity: ['a'], regression: [] });
  assert.deepEqual(planRun([], 'x'), { smoke: [], sanity: [], regression: [] });
});
test('the input is not modified', () => {
  const copy = JSON.parse(JSON.stringify(tests));
  planRun(tests, 'cart');
  assert.deepEqual(tests, copy, 'planRun modified the tests it was given.');
});
