import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from './load-config.js';

test('valid JSON is returned', () => {
  assert.deepEqual(loadConfig('{"retries":2}'), { retries: 2 }, 'Valid config should be parsed and returned.');
});
test('invalid JSON throws a descriptive error', () => {
  assert.throws(() => loadConfig('{oops'), (e) => e instanceof Error && e.message.startsWith('Invalid config: '), 'Broken JSON should throw an Error whose message starts with "Invalid config: ". Silently returning undefined hides the real problem.');
});
test('the original error is kept as the cause', () => {
  try {
    loadConfig('{oops');
    assert.fail('loadConfig should have thrown for broken JSON.');
  } catch (e) {
    assert.ok(e.cause instanceof SyntaxError, 'Pass { cause: e } to the new Error so the original SyntaxError is not lost.');
  }
});
