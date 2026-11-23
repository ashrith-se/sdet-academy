import { test } from 'node:test';
import assert from 'node:assert/strict';

async function load(isCI: boolean) {
  const before = process.env.CI;
  if (isCI) process.env.CI = '1';
  else delete process.env.CI;
  try {
    return (await import(`./ci-config.ts?ci=${isCI ? 'on' : 'off'}`)).default;
  } finally {
    if (before === undefined) delete process.env.CI;
    else process.env.CI = before;
  }
}

test('on your computer there are no retries, so every failure is visible', async () => {
  const c = await load(false);
  assert.equal(c.retries, 0, `retries is ${c.retries} on your computer. Use 0 so a flaky test cannot hide.`);
});

test('on CI there are 2 retries', async () => {
  const c = await load(true);
  assert.equal(c.retries, 2, `retries is ${c.retries} on CI. The task asked for 2.`);
});

test('workers: default on your computer, 2 on CI', async () => {
  assert.equal((await load(false)).workers, undefined, 'On your computer, workers should be undefined (the default).');
  assert.equal((await load(true)).workers, 2, 'On CI, workers should be 2.');
});

test('forbidOnly is true only on CI', async () => {
  assert.equal((await load(true)).forbidOnly, true, 'On CI, forbidOnly must be true.');
  assert.equal((await load(false)).forbidOnly, false, 'On your computer, forbidOnly must be false.');
});

test('the settings that were already there stay', async () => {
  const c = await load(false);
  assert.equal(c.fullyParallel, true, 'Keep fullyParallel: true.');
  assert.equal(c.timeout, 30000, 'Keep timeout: 30000.');
});
