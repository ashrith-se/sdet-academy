import { test } from 'node:test';
import assert from 'node:assert/strict';
import { results, failedNames, errorLength, summary, report } from './project.ts';
test('the data matches the story', () => {
  assert.deepEqual(results.map((r) => [r.name, r.durationMs]), [['login', 120], ['cart', 340], ['checkout', 80]], 'login 120 ms, cart 340 ms (a number), checkout 80 ms.');
});
test('failedNames returns names', () => {
  assert.deepEqual(failedNames(results), ['cart'], 'Only "cart" failed. Read the property called name.');
});
test('errorLength handles missing errors', () => {
  assert.equal(errorLength({ name: 'a', passed: true, durationMs: 1 }), 0, 'No error text: length 0.');
  assert.equal(errorLength({ name: 'a', passed: false, durationMs: 1, error: 'timeout' }), 7, '"timeout" has 7 characters.');
});
test('summary and report', () => {
  assert.equal(report, '2/3 passed (67%)', 'Expected "2/3 passed (67%)".');
});
