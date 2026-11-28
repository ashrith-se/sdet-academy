import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summary } from './report-summary.js';

// The run data lives here too, so changing the starter cannot make a wrong summary pass.
const run = [
  { id: 'r01', area: 'shipping-total', outcome: 'passed' },
  { id: 'r02', area: 'shipping-total', outcome: 'passed' },
  { id: 'r03', area: 'shipping-total', outcome: 'passed' },
  { id: 'r04', area: 'shipping-total', outcome: 'flaky' },
  { id: 'r05', area: 'place-order', outcome: 'passed' },
  { id: 'r06', area: 'double-submit', outcome: 'failed' },
  { id: 'r07', area: 'double-submit', outcome: 'passed' },
  { id: 'r08', area: 'confirmation-total', outcome: 'passed' },
  { id: 'r09', area: 'address-validation', outcome: 'passed' },
  { id: 'r10', area: 'address-validation', outcome: 'passed' },
  { id: 'r11', area: 'address-validation', outcome: 'skipped' },
];
const scores = { 'shipping-total': 20, 'double-submit': 15, 'confirmation-total': 12, 'address-validation': 12, 'place-order': 10 };
const count = (o) => run.filter((r) => r.outcome === o).length;
const statusOf = (area) => {
  const rows = run.filter((r) => r.area === area);
  if (rows.some((r) => r.outcome === 'failed')) return 'red';
  if (rows.some((r) => r.outcome === 'flaky' || r.outcome === 'skipped')) return 'yellow';
  return 'green';
};

test('the totals equal the run data', () => {
  assert.equal(summary.total, run.length, 'total: the run data has ' + run.length + ' tests. You wrote ' + JSON.stringify(summary.total) + '.');
  for (const o of ['passed', 'failed', 'flaky', 'skipped']) {
    assert.equal(summary[o], count(o), o + ': count the tests with outcome "' + o + '". Expected ' + count(o) + ', you wrote ' + JSON.stringify(summary[o]) + '. A flaky test is not a pass.');
  }
  assert.equal(summary.passed + summary.failed + summary.flaky + summary.skipped, summary.total, 'The four groups must add up to the total.');
});

test('each area has the right colour', () => {
  assert.ok(summary.areaStatus && typeof summary.areaStatus === 'object', 'areaStatus must be an object with one entry for each area.');
  for (const area of Object.keys(scores)) {
    assert.equal(summary.areaStatus[area], statusOf(area), 'Area "' + area + '": red if a test failed, yellow if no test failed but one is flaky or skipped, otherwise green. Expected "' + statusOf(area) + '", you wrote ' + JSON.stringify(summary.areaStatus[area]) + '.');
  }
});

test('the failed tests are named', () => {
  const want = run.filter((r) => r.outcome === 'failed').map((r) => r.id).sort();
  assert.ok(Array.isArray(summary.failedIds), 'failedIds must be a list of test ids.');
  assert.deepEqual([...summary.failedIds].sort(), want, 'failedIds must list every failed test and no other test. Expected ' + JSON.stringify(want) + ', you wrote ' + JSON.stringify(summary.failedIds) + '.');
});

test('the release advice follows the rule', () => {
  const red = Object.keys(scores).filter((a) => statusOf(a) === 'red');
  const yellow = Object.keys(scores).filter((a) => statusOf(a) === 'yellow');
  let want = 'go';
  if (red.some((a) => scores[a] >= 12)) want = 'hold';
  else if (red.length + yellow.length > 0) want = 'go-with-notes';
  assert.equal(summary.releaseAdvice, want, 'releaseAdvice: hold if an area with a score of 12 or more is red. Otherwise go-with-notes if any area is red or yellow. Otherwise go. Expected "' + want + '", you wrote ' + JSON.stringify(summary.releaseAdvice) + '.');
});
