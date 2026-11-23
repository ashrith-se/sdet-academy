import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './my-config.ts';

test('globalSetup is the path of a file, written as text', () => {
  assert.equal(typeof config.globalSetup, 'string', `globalSetup is a ${typeof config.globalSetup}. Playwright wants a path in quotes, such as './global-setup.js'.`);
});

test('globalSetup points to global-setup.js', () => {
  assert.ok(String(config.globalSetup).endsWith('global-setup.js'), `globalSetup is "${config.globalSetup}". It should end with global-setup.js.`);
});

test('globalTeardown is still a path', () => {
  assert.equal(config.globalTeardown, './global-teardown.js', 'Keep globalTeardown: "./global-teardown.js".');
});
