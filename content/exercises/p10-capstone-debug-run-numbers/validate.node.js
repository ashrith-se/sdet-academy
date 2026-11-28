import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './report-numbers.js';

// The report lives here too, so changing the starter data cannot make a wrong answer pass.
const T = (id, status, ...tries) => ({ id, status, results: tries.map((s, i) => ({ retry: i, status: s })) });
const report = [
  T('chromium-T01', 'expected', 'passed'),
  T('chromium-T02', 'expected', 'passed'),
  T('chromium-T03', 'expected', 'passed'),
  T('chromium-T04', 'unexpected', 'failed', 'failed', 'failed'),
  T('chromium-T05', 'flaky', 'failed', 'passed'),
  T('chromium-T06', 'skipped', 'skipped'),
  T('chromium-T07', 'expected', 'passed'),
  T('firefox-T01', 'expected', 'passed'),
  T('firefox-T02', 'expected', 'passed'),
  T('firefox-T03', 'flaky', 'failed', 'failed', 'passed'),
  T('firefox-T04', 'unexpected', 'failed', 'failed', 'failed'),
  T('firefox-T05', 'expected', 'passed'),
  T('firefox-T06', 'skipped', 'skipped'),
  T('firefox-T07', 'expected', 'passed'),
];
const count = (s) => report.filter((t) => t.status === s).length;
const ids = (s) => report.filter((t) => t.status === s).map((t) => t.id).sort();

test('the counts add up to the report', () => {
  assert.equal(answer.total, report.length, 'total: the report has ' + report.length + ' tests. You wrote ' + JSON.stringify(answer.total) + '.');
  assert.equal(answer.passed, count('expected'), 'passed: count the tests with status "expected". A flaky test is NOT a clean pass. Expected ' + count('expected') + ', you wrote ' + JSON.stringify(answer.passed) + '.');
  assert.equal(answer.failed, count('unexpected'), 'failed: count the tests with status "unexpected". Expected ' + count('unexpected') + ', you wrote ' + JSON.stringify(answer.failed) + '.');
  assert.equal(answer.flaky, count('flaky'), 'flaky: count the tests with status "flaky". Expected ' + count('flaky') + ', you wrote ' + JSON.stringify(answer.flaky) + '.');
  assert.equal(answer.skipped, count('skipped'), 'skipped: count the tests with status "skipped". Expected ' + count('skipped') + ', you wrote ' + JSON.stringify(answer.skipped) + '.');
  assert.equal(answer.passed + answer.failed + answer.flaky + answer.skipped, answer.total, 'passed + failed + flaky + skipped must equal total. Every test is in exactly one group.');
});

test('retries used counts every try after the first one', () => {
  const want = report.flatMap((t) => t.results).filter((r) => r.retry > 0).length;
  assert.equal(answer.retriesUsed, want, 'retriesUsed: count the entries in results where retry is above 0, over all tests. Expected ' + want + ', you wrote ' + JSON.stringify(answer.retriesUsed) + '.');
});

test('the pass rate is honest', () => {
  const active = report.length - count('skipped');
  const want = Math.floor((count('expected') * 100) / active);
  const flattering = Math.floor(((count('expected') + count('flaky')) * 100) / active);
  assert.equal(answer.passRatePercent, want, 'passRatePercent = clean passes / (total - skipped) x 100, rounded down. Flaky tests do not count as passes. Expected ' + want + ', you wrote ' + JSON.stringify(answer.passRatePercent) + '. Counting flaky as passed would give a flattering ' + flattering + '.');
});

test('the verdict and the lists name the right tests', () => {
  assert.equal(answer.verdict, 'red', 'verdict: when any test failed after all retries the run is red. You wrote ' + JSON.stringify(answer.verdict) + '.');
  assert.ok(Array.isArray(answer.failedIds) && Array.isArray(answer.flakyIds), 'failedIds and flakyIds must be lists of ids.');
  assert.deepEqual([...answer.failedIds].sort(), ids('unexpected'), 'failedIds must list the tests with status "unexpected": ' + JSON.stringify(ids('unexpected')) + '. You wrote ' + JSON.stringify(answer.failedIds) + '.');
  assert.deepEqual([...answer.flakyIds].sort(), ids('flaky'), 'flakyIds must list the tests with status "flaky": ' + JSON.stringify(ids('flaky')) + '. You wrote ' + JSON.stringify(answer.flakyIds) + '.');
});
