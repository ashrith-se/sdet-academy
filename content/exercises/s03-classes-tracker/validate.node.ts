import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LoginTracker, resetFromOutside } from './tracker.ts';
test('a new tracker is not locked and keeps its email', () => {
  const t = new LoginTracker('a@example.test');
  assert.equal(t.email, 'a@example.test', 'The constructor should store the email.');
  assert.equal(t.isLocked(), false, 'No failures yet: not locked.');
});
test('three failures lock the account', () => {
  const t = new LoginTracker('a@example.test');
  t.recordFailure(); t.recordFailure();
  assert.equal(t.isLocked(), false, 'Two failures are not enough.');
  t.recordFailure();
  assert.equal(t.isLocked(), true, 'Three failures lock it.');
});
test('reset unlocks the account', () => {
  const t = new LoginTracker('a@example.test');
  for (let i = 0; i < 3; i++) t.recordFailure();
  resetFromOutside(t);
  assert.equal(t.isLocked(), false, 'After a reset the account is unlocked: failures must start again at 0.');
});
