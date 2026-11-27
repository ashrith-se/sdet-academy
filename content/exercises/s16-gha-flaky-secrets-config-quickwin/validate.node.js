import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeConfig } from './config.js';

test('on your own computer there are no retries', () => {
  const c = makeConfig({});
  assert.equal(c.retries, 0, 'With no CI value set, retries should be 0, so you see every failure at once. You have ' + c.retries + '.');
});
test('on CI a failed test may run again 2 times', () => {
  const c = makeConfig({ CI: 'true' });
  assert.equal(c.retries, 2, 'GitHub sets CI to "true". Then retries should be 2. You have ' + c.retries + '. Try: env.CI ? 2 : 0');
});
test('an empty CI value counts as not on CI', () => {
  assert.equal(makeConfig({ CI: '' }).retries, 0, 'An empty CI value is falsy, so retries should be 0.');
});
test('test.only is forbidden on CI only', () => {
  assert.equal(makeConfig({ CI: 'true' }).forbidOnly, true, 'forbidOnly should be true on CI. A forgotten test.only would hide the rest of the suite. Keep this line as it is.');
  assert.equal(makeConfig({}).forbidOnly, false, 'On your own computer forbidOnly should be false, so you can use test.only while you work.');
});
