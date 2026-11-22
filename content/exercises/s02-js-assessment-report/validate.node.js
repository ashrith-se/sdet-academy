import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport } from './report.js';

const sample = () => [
  { name: 'login', status: ' PASS ', durationMs: 120, tags: ['smoke', 'auth'], owner: { name: 'Ada' } },
  { name: 'cart', status: 'fail', durationMs: 340, tags: ['smoke'], owner: { name: 'Bo' } },
  { name: 'pay', status: 'Fail', durationMs: 340, tags: ['pay', 'pay'] },
  { name: 'home', status: 'skip', tags: [] , owner: { name: 'Ada' } },
  { name: 'odd', status: 'flaky', durationMs: 'fast' },
  null,
  'junk',
  { name: 'ok2', status: 'pass', durationMs: 10 },
];

test('totals normalise the status text', () => {
  const r = buildReport(sample());
  assert.deepEqual(r.totals, { pass: 2, fail: 2, skip: 1, unknown: 1 }, 'Expected pass 2, fail 2, skip 1, unknown 1. Trim and lowercase the status first; unknown words count as "unknown"; null and non-object entries are skipped.');
});
test('slowest is the largest valid duration, first wins ties', () => {
  assert.equal(buildReport(sample()).slowest, 'cart', 'cart and pay both took 340 ms: the first one ("cart") wins. Non-numeric durations ("fast") are ignored.');
});
test('byTag counts each tag once per record', () => {
  assert.deepEqual(buildReport(sample()).byTag, { smoke: 2, auth: 1, pay: 1 }, 'Expected { smoke: 2, auth: 1, pay: 1 }: a repeated tag inside one record counts once.');
});
test('owners are unique and sorted', () => {
  assert.deepEqual(buildReport(sample()).owners, ['Ada', 'Bo'], 'Expected ["Ada", "Bo"]: unique, sorted, missing owners ignored.');
});
test('passRate uses only pass and fail results', () => {
  assert.equal(buildReport(sample()).passRate, 50, '2 passes out of 4 known results is 50%. Skips and unknown statuses are not part of the rate.');
  assert.equal(buildReport([{ status: 'pass' }, { status: 'pass' }, { status: 'fail' }]).passRate, 67, '2/3 is 66.67, rounded to 67.');
});
test('no known results gives a null passRate and null slowest', () => {
  const r = buildReport([{ status: 'skip' }]);
  assert.equal(r.passRate, null, 'With no pass/fail results the pass rate is null (not NaN, not 0).');
  assert.equal(r.slowest, null, 'No valid duration: slowest is null.');
});
test('empty or invalid input behaves like an empty list', () => {
  const empty = { totals: { pass: 0, fail: 0, skip: 0, unknown: 0 }, slowest: null, byTag: {}, owners: [], passRate: null };
  assert.deepEqual(buildReport([]), empty, 'An empty list gives the empty report.');
  assert.deepEqual(buildReport(null), empty, 'null behaves like an empty list.');
  assert.deepEqual(buildReport('nope'), empty, 'A non-array behaves like an empty list.');
});
test('a duration of 0 is valid and the input is not modified', () => {
  assert.equal(buildReport([{ name: 'zero', status: 'pass', durationMs: 0 }]).slowest, 'zero', '0 is a valid duration, so "zero" is the slowest here. Do not treat 0 as missing.');
  const input = sample();
  const before = JSON.stringify(input);
  buildReport(input);
  assert.equal(JSON.stringify(input), before, 'Do not modify the input records.');
});
