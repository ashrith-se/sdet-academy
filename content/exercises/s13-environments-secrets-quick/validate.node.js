import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getBaseUrl } from './config.js';

test('a set BASE_URL is used', () => {
  assert.equal(getBaseUrl({ BASE_URL: 'https://staging.example.test' }), 'https://staging.example.test', 'When BASE_URL is set, return it.');
});

test('a missing BASE_URL gives the default', () => {
  assert.equal(getBaseUrl({}), 'http://127.0.0.1:4320', 'Without BASE_URL the default must be http://127.0.0.1:4320.');
});

test('an empty BASE_URL gives the default too', () => {
  assert.equal(getBaseUrl({ BASE_URL: '' }), 'http://127.0.0.1:4320', 'An empty value is as good as missing. The || operator handles this.');
});
