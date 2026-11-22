import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeRun } from './summary.js';

const run = () => [
  { name: 'pay', status: 'fail', ms: 300 },
  { name: 'login', status: 'pass', ms: 100 },
  { name: 'cart', status: 'fail', ms: 301 },
  { name: 'home', status: 'skip', ms: 0 },
];

test('counts every status', () => {
  const s = summarizeRun(run());
  assert.equal(s.total, 4, 'total should be 4.');
  assert.equal(s.passed, 1, 'passed should be 1.');
  assert.equal(s.failed, 2, 'failed should be 2.');
  assert.equal(s.skipped, 1, 'skipped should be 1.');
});
test('average is rounded to a whole number', () => {
  assert.equal(summarizeRun(run()).avgMs, 175, '(300 + 100 + 301 + 0) / 4 = 175.25, which rounds to 175.');
});
test('finds the slowest test', () => {
  assert.equal(summarizeRun(run()).slowest, 'cart', 'The slowest is "cart" (301 ms).');
});
test('ties go to the first slowest test', () => {
  const tie = [{ name: 'a', status: 'pass', ms: 5 }, { name: 'b', status: 'pass', ms: 5 }];
  assert.equal(summarizeRun(tie).slowest, 'a', 'On a tie the FIRST test wins. Use > not >= when comparing.');
});
test('failed names are sorted alphabetically', () => {
  assert.deepEqual(summarizeRun(run()).failedNames, ['cart', 'pay'], 'Expected ["cart", "pay"], sorted alphabetically.');
});
test('empty run is handled', () => {
  assert.deepEqual(summarizeRun([]), { total: 0, passed: 0, failed: 0, skipped: 0, avgMs: 0, slowest: null, failedNames: [] }, 'An empty run: zeros, avgMs 0 (not NaN), slowest null, empty failedNames.');
});
test('the input is not modified', () => {
  const input = run();
  const before = JSON.stringify(input);
  summarizeRun(input);
  assert.equal(JSON.stringify(input), before, 'Do not sort or change the input array. Copy before sorting.');
});
