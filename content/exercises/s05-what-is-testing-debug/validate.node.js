import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCase } from './runCase.js';

test('a correct answer passes and reports the real actual value', () => {
  const r = runCase({ id: 't1', input: 2, expected: 4 }, (n) => n * 2);
  assert.deepEqual(r, { id: 't1', verdict: 'pass', expected: 4, actual: 4 }, 'A correct answer should be { id, verdict: "pass", expected, actual }.');
});
test('a wrong answer fails and shows what the code REALLY returned', () => {
  const r = runCase({ id: 't2', input: 2, expected: 4 }, (n) => n + 3);
  assert.equal(r.verdict, 'fail', 'Returned 5 where 4 was expected: that must be a fail.');
  assert.equal(r.actual, 5, 'actual must be what the function returned (5), not a copy of expected.');
  assert.equal(r.expected, 4);
});
test("the text '5' is not the number 5 (strict comparison)", () => {
  const r = runCase({ id: 't3', input: 5, expected: 5 }, (n) => String(n));
  assert.equal(r.verdict, 'fail', "The function returned the TEXT '5', the requirement says the NUMBER 5. == hides this; === does not.");
});
test('a function that throws is a FAIL with the error text', () => {
  const r = runCase({ id: 't4', input: '', expected: 0 }, () => { throw new Error('empty input'); });
  assert.equal(r.verdict, 'fail', 'A crash is never a pass.');
  assert.equal(r.actual, 'threw: empty input', 'actual should be "threw: <message>".');
});
test('arrays with the same content pass, different content fails', () => {
  assert.equal(runCase({ id: 't5', input: 3, expected: [1, 2, 3] }, (n) => [1, 2, n]).verdict, 'pass', 'Two different array objects with the same content must pass.');
  assert.equal(runCase({ id: 't6', input: 4, expected: [1, 2, 3] }, (n) => [1, 2, n]).verdict, 'fail', 'Different array content must fail.');
});
