import { test } from 'node:test';
import assert from 'node:assert/strict';
import { totalMs, countByStatus } from './reduce.js';

test('totalMs sums durations', () => {
  assert.equal(totalMs([{ ms: 120 }, { ms: 340 }, { ms: 90 }]), 550, '120 + 340 + 90 = 550.');
  assert.equal(totalMs([]), 0, 'An empty list sums to 0. Did you pass the starting value 0 to reduce?');
});
test('countByStatus groups and counts', () => {
  const r = [{ status: 'pass' }, { status: 'fail' }, { status: 'pass' }];
  assert.deepEqual(countByStatus(r), { pass: 2, fail: 1 }, 'Expected { pass: 2, fail: 1 }.');
  assert.deepEqual(countByStatus([]), {}, 'No results: an empty object.');
});
