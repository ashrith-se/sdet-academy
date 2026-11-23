import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countStates } from './summary.ts';

const spec = (title: string, ...statuses: string[]) => ({ title, tests: [{ results: statuses.map((status) => ({ status })) }] });
const report = {
  suites: [
    {
      specs: [spec('a', 'passed'), spec('b', 'failed'), spec('c', 'timedOut')],
      suites: [{ specs: [spec('d', 'failed', 'passed'), spec('e', 'timedOut', 'passed'), spec('f', 'skipped')] }],
    },
  ],
};

test('a timed-out test counts as failed', () => {
  const c = countStates(report);
  assert.equal(c.failed, 2, 'Tests "b" (failed) and "c" (timedOut) are both failures. You counted ' + c.failed + ' failed.');
});
test('the other counts are right too', () => {
  const c = countStates(report);
  assert.deepEqual(c, { passed: 1, failed: 2, flaky: 2, skipped: 1 }, 'Expected passed 1, failed 2, flaky 2, skipped 1. A test that timed out and then passed is flaky, so "timedOut" must also count as a bad earlier try.');
});
