import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './sum.js';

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

test('sum of 2 and 3 is 5', async () => {
  let result;
  const lines = await runAndCapture(() => { result = m.sum([2, 3]); });
  assert.equal(result, 5, 'sum([2, 3]) returned ' + result + '. The prints were: ' + JSON.stringify(lines) + '. After adding 2 the total should be 2, so it must have started at 0.');
});
test('sum of nothing is 0', async () => {
  let result;
  await runAndCapture(() => { result = m.sum([]); });
  assert.equal(result, 0, 'The sum of an empty list should be 0.');
});
