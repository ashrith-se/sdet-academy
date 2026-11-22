import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './checkout.js';

async function runAndCapture(fn) {
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.join(' '));
  try {
    fn();
  } finally {
    console.log = original;
  }
  return lines;
}

test('checkout prints total: 5 for prices 2 and 3', async () => {
  let result;
  const lines = await runAndCapture(() => { result = m.checkout([2, 3]); });
  assert.deepEqual(lines, ['total: 5'], `Your function printed ${JSON.stringify(lines)}. It should print exactly: total: 5`);
  assert.equal(result, 5, 'checkout should still return 5.');
});
