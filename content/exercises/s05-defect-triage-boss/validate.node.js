import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditHistory } from './audit.js';

test('a complete valid history is ok', () => {
  assert.deepEqual(auditHistory(['new', 'assigned', 'in-progress', 'fixed', 'retest', 'closed']), { ok: true });
});
test('a defect may still be open: stopping early is valid', () => {
  assert.deepEqual(auditHistory(['new', 'assigned']), { ok: true }, 'A history can stop at any status.');
  assert.deepEqual(auditHistory(['new']), { ok: true });
});
test('a reopen loop is valid', () => {
  assert.deepEqual(auditHistory(['new', 'assigned', 'in-progress', 'fixed', 'retest', 'reopened', 'assigned', 'in-progress', 'fixed', 'retest', 'closed']), { ok: true });
});
test('skipping the retest is caught at the right index', () => {
  const r = auditHistory(['new', 'assigned', 'in-progress', 'fixed', 'closed']);
  assert.equal(r.ok, false);
  assert.equal(r.at, 4, 'The bad move is fixed -> closed, so the first bad status is at index 4.');
  assert.match(r.reason, /fixed -> closed/, 'reason should name the bad move, like "fixed -> closed is not allowed".');
});
test('a closed defect is final', () => {
  const r = auditHistory(['new', 'rejected', 'assigned']);
  assert.deepEqual([r.ok, r.at], [false, 2], 'rejected is a final status: nothing may follow it.');
});
test('the first status must be new', () => {
  const r = auditHistory(['assigned', 'in-progress']);
  assert.deepEqual([r.ok, r.at], [false, 0], 'A defect always starts as new.');
});
test('unknown statuses are reported, not crashed on', () => {
  const r = auditHistory(['new', 'banana']);
  assert.deepEqual([r.ok, r.at], [false, 1], 'banana is not a status: report index 1.');
  assert.ok(typeof r.reason === 'string' && r.reason.length > 5);
});
test('an empty history is invalid at index 0', () => {
  const r = auditHistory([]);
  assert.deepEqual([r.ok, r.at], [false, 0], 'An empty history has no new status.');
});
