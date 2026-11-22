import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './hello.js';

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

test('the script prints Hello from Node', async () => {
  const lines = await runAndCapture('./hello.js');
  assert.deepEqual(lines, ['Hello from Node'], `Your script printed ${JSON.stringify(lines)}. It should print exactly one line: Hello from Node`);
});
