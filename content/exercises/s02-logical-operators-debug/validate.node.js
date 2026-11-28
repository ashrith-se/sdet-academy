import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retriesFrom } from './retries.js';

test('retries 0 stays 0', () => {
  assert.strictEqual(retriesFrom({ retries: 0 }), 0, `retriesFrom({ retries: 0 }) gave ${retriesFrom({ retries: 0 })}. The user asked for 0 on purpose. The operator || treats 0 as missing. Use ?? instead.`);
});
test('a given number is kept', () => {
  assert.strictEqual(retriesFrom({ retries: 5 }), 5, 'A given number such as 5 must be kept.');
});
test('a missing retries uses the default 3', () => {
  assert.strictEqual(retriesFrom({}), 3, 'When retries is not given, the default is 3.');
  assert.strictEqual(retriesFrom({ retries: undefined }), 3, 'retries: undefined also means "not given".');
  assert.strictEqual(retriesFrom({ retries: null }), 3, 'retries: null also means "not given".');
});
