import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSettings, assertDefined } from './settings.ts';
test('defaults apply when optional values are missing', () => {
  assert.deepEqual(loadSettings({ BASE_URL: 'http://x.test' }), { baseUrl: 'http://x.test', retries: 2, headless: true }, 'retries defaults to 2 and headless to true.');
});
test('values are parsed', () => {
  assert.deepEqual(loadSettings({ BASE_URL: 'u', RETRIES: '0', HEADLESS: 'false' }), { baseUrl: 'u', retries: 0, headless: false }, 'RETRIES "0" is the number 0; HEADLESS "false" is the boolean false.');
});
test('BASE_URL is required', () => {
  assert.throws(() => loadSettings({}), Error, 'Missing BASE_URL must throw.');
  assert.throws(() => loadSettings({ BASE_URL: '' }), Error, 'An empty BASE_URL counts as missing.');
});
test('bad optional values throw', () => {
  for (const env of [{ RETRIES: 'abc' }, { RETRIES: '-1' }, { RETRIES: '1.5' }, { RETRIES: '' }, { HEADLESS: 'yes' }, { HEADLESS: 'TRUE' }]) {
    assert.throws(() => loadSettings({ BASE_URL: 'u', ...env }), Error, `${JSON.stringify(env)} is invalid and must throw.`);
  }
});
test('assertDefined throws a readable message', () => {
  assert.throws(() => assertDefined(undefined, 'X'), { message: 'X is required' }, 'Message should be "X is required".');
  assert.doesNotThrow(() => assertDefined('', 'X'), 'The empty string is defined; only undefined throws.');
});
