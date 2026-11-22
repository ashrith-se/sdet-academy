import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './page.js';

async function runAndCapture(file) {
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.join(' '));
  try {
    await import(file + '?run=' + Math.random());
  } finally {
    console.log = original;
  }
  return lines;
}

test('the script runs in Node and prints My page', async () => {
  const lines = await runAndCapture('./page.js');
  assert.deepEqual(lines, ['My page'], `The script printed ${JSON.stringify(lines)}. Print the text My page. Node cannot use document.`);
});
