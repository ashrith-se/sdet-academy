import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exitCodeFor } from './outcomes.js';

test('passed gives 0', () => {
  assert.equal(exitCodeFor('passed'), 0, `"passed" gave ${exitCodeFor('passed')}. Success is always exit code 0.`);
});
test('tests-failed gives 1', () => {
  assert.equal(exitCodeFor('tests-failed'), 1, `"tests-failed" gave ${exitCodeFor('tests-failed')}. Check the list at the top of the file: tests-failed is 1.`);
});
test('bad-usage gives 2 and timeout gives 3', () => {
  assert.equal(exitCodeFor('bad-usage'), 2, `"bad-usage" gave ${exitCodeFor('bad-usage')}. The list says 2.`);
  assert.equal(exitCodeFor('timeout'), 3, `"timeout" gave ${exitCodeFor('timeout')}. The list says 3.`);
});
test('an unknown outcome gives 1, never 0', () => {
  assert.equal(exitCodeFor('banana'), 1, `"banana" gave ${exitCodeFor('banana')}. An unknown outcome must look like a failure. Set FALLBACK to 1.`);
  assert.equal(exitCodeFor(undefined), 1, 'A missing outcome must also give 1.');
});
test('words that exist on every object are still unknown outcomes', () => {
  assert.equal(exitCodeFor('constructor'), 1, 'The word "constructor" is not an outcome of this tool. It must give the fallback, 1.');
});
