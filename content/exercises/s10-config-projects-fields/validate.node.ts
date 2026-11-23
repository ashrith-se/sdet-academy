import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './my-config.ts';

test('the config is exported as the default export', () => {
  assert.ok(config && typeof config === 'object', 'Keep `export default defineConfig({ ... })` in the file.');
});

test('the test time limit is 30 seconds', () => {
  assert.equal(config.timeout, 30000, `timeout is ${config.timeout}. The task asked for 30000 milliseconds (30 seconds).`);
});

test('the other settings are still there', () => {
  assert.equal(config.expect?.timeout, 5000, 'expect.timeout should still be 5000. Change only the test timeout.');
  assert.equal(config.use?.baseURL, 'http://127.0.0.1:4320', 'use.baseURL should be unchanged.');
  assert.ok(config.projects?.some((p) => p.name === 'chromium'), 'The chromium project should still be in `projects`.');
});
