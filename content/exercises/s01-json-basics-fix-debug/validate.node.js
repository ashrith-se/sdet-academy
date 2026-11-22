import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from './config.js';

test('the config text is valid JSON', () => {
  assert.equal(typeof config, 'string', 'config must stay a string.');
  assert.doesNotThrow(() => JSON.parse(config), 'JSON.parse should accept the text. Hunt for: unquoted keys, single quotes, comments, trailing commas.');
});
test('it describes the right project', () => {
  assert.deepEqual(JSON.parse(config), { name: 'shop-tests', version: '1.0.0', tags: ['smoke', 'login'], settings: { retries: 2, headless: true } }, 'Fix the syntax only: the values must stay the same.');
});
