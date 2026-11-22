import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAccount } from './account.js';

test('a single deposit works', async () => {
  const a = createAccount();
  await a.deposit(10);
  assert.equal(a.getBalance(), 10, 'One deposit of 10 should give a balance of 10.');
});
test('concurrent deposits all count', async () => {
  const a = createAccount();
  await Promise.all([a.deposit(10), a.deposit(5), a.deposit(1)]);
  assert.equal(a.getBalance(), 16, 'Expected 16 (10 + 5 + 1). A smaller number means a lost update: deposit read the balance BEFORE waiting, then wrote back a stale value.');
});
test('sequential deposits still add up', async () => {
  const a = createAccount();
  await a.deposit(3);
  await a.deposit(4);
  assert.equal(a.getBalance(), 7, '3 then 4 should be 7.');
});
test('accounts are independent', async () => {
  const a = createAccount();
  const b = createAccount();
  await Promise.all([a.deposit(1), b.deposit(100)]);
  assert.deepEqual([a.getBalance(), b.getBalance()], [1, 100], 'Each account has its own balance.');
});
