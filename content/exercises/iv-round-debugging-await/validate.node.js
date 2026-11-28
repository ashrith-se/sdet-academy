import { test } from 'node:test';
import assert from 'node:assert/strict';
import { balanceAfterTransfer } from './balance.js';

const base = process.env.PRACTICE_URL ?? '';

test('after a transfer of 5000 cents the balance is 795000', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const balance = await balanceAfterTransfer(base);
  assert.equal(balance, 795000, 'The balance of ACC-1001 starts at 800000. After a transfer of 5000 it must be 795000. You got ' + balance + '. If the error says "undefined", a Promise was used before its answer arrived. Add the missing word.');
});

test('the answer is a number and not a Promise', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const balance = await balanceAfterTransfer(base);
  assert.equal(typeof balance, 'number', 'The function must return a number. It returned ' + typeof balance + '.');
});
