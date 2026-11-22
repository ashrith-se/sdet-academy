import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdictReport } from './report.js';

const double = (n) => n * 2;

test('all green: counts and summary', () => {
  const r = verdictReport([{ id: 'a', input: 1, expected: 2 }, { id: 'b', input: 5, expected: 10 }], double);
  assert.deepEqual(r, { total: 2, passed: 2, failed: 0, summary: '2/2 passed', failures: [] }, 'Two correct cases: total 2, passed 2, failed 0, summary "2/2 passed", no failures.');
});
test('red cases are listed with expected and actual', () => {
  const r = verdictReport([{ id: 'a', input: 1, expected: 2 }, { id: 'b', input: 5, expected: 11 }], double);
  assert.equal(r.summary, '1/2 passed', 'One of two passes: "1/2 passed".');
  assert.deepEqual(r.failures, [{ id: 'b', expected: 11, actual: 10 }], 'failures must contain only failing cases, each as { id, expected, actual } with the REAL actual value.');
  assert.equal(r.failed, 1);
});
test('a crashing case fails, with the message, and the rest still run', () => {
  const boom = (n) => { if (n === 0) throw new Error('division by zero'); return 10 / n; };
  const r = verdictReport([{ id: 'x', input: 0, expected: 0 }, { id: 'y', input: 5, expected: 2 }], boom);
  assert.deepEqual(r.failures, [{ id: 'x', expected: 0, actual: 'threw: division by zero' }], 'A throwing case is a failure with actual "threw: <message>". Did a try/catch stop the whole run?');
  assert.equal(r.passed, 1, 'The second case must still run and pass.');
});
test('strict comparison: the text "2" is not the number 2', () => {
  const r = verdictReport([{ id: 's', input: 1, expected: 2 }], (n) => String(n * 2));
  assert.equal(r.failed, 1, 'The function returned the text "2" but the number 2 was expected. Compare strictly.');
});
test('arrays compare by content', () => {
  const r = verdictReport([{ id: 'arr', input: 3, expected: [3, 3] }], (n) => [n, n]);
  assert.equal(r.failed, 0, 'Two arrays with identical content should pass.');
});
test('no cases: zeros and "0/0 passed"', () => {
  assert.deepEqual(verdictReport([], double), { total: 0, passed: 0, failed: 0, summary: '0/0 passed', failures: [] }, 'An empty run is reported honestly as 0/0 (not as a pass percentage).');
});
