import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './playwright.config.ts';

test('testDir points at the tests folder', () => {
  const dir = String(config.testDir).replace(/^\.\//, '').replace(/\/$/, '');
  assert.equal(dir, 'tests', 'testDir is "' + config.testDir + '". The folder with the test files is "tests". Playwright only looks inside testDir.');
});

test('the base address is still set', () => {
  assert.equal(config.use?.baseURL, 'http://127.0.0.1:4320', 'Keep use.baseURL as it was. It lets tests write page.goto("/login.html").');
});
