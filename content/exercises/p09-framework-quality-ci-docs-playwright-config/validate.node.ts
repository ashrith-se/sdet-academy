import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildConfig } from './playwright-config.ts';

test('on the build server a failed test is retried twice', () => {
  const c = buildConfig(true, 'http://127.0.0.1:4320');
  assert.equal(c.retries, 2, 'On the build server (isCi true) retries must be 2. You have ' + c.retries + '.');
});

test('on your own computer there are no retries', () => {
  const c = buildConfig(false, 'http://127.0.0.1:4320');
  assert.equal(c.retries, 0, 'Locally retries must be 0, so a flaky test is seen at once and not hidden.');
});

test('build server settings: forbidOnly, 2 workers, html report that does not open', () => {
  const c = buildConfig(true, 'http://127.0.0.1:4320');
  assert.equal(c.forbidOnly, true);
  assert.equal(c.workers, 2);
  const names = c.reporter.map((r) => r[0]);
  assert.deepEqual(names, ['list', 'html']);
  assert.deepEqual(c.reporter[1], ['html', { open: 'never' }], 'The html reporter must use open: "never" on the build server.');
});

test('local settings: workers chosen by Playwright, only the list reporter', () => {
  const c = buildConfig(false, 'http://127.0.0.1:4320');
  assert.equal(c.forbidOnly, false);
  assert.equal(c.workers, undefined);
  assert.deepEqual(c.reporter, [['list']]);
});

test('the address and the evidence settings come from the arguments and the plan', () => {
  const c = buildConfig(false, 'http://127.0.0.1:9999');
  assert.equal(c.use.baseURL, 'http://127.0.0.1:9999', 'baseURL must be the second argument. A test must never contain a web address.');
  assert.equal(c.use.trace, 'on-first-retry');
  assert.equal(c.use.screenshot, 'only-on-failure');
  assert.equal(c.testDir, './tests');
  assert.equal(c.fullyParallel, true);
});

test('Playwright accepts the object', async () => {
  const { defineConfig } = await import('@playwright/test');
  const c = buildConfig(true, 'http://127.0.0.1:4320');
  const result = defineConfig(c as any);
  assert.equal(result.retries, 2, 'The object must be a valid Playwright config.');
});
