import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './my-config.ts';

const options = config.expect?.toHaveScreenshot ?? {};

test('the config has toHaveScreenshot settings', () => {
  assert.ok(config.expect?.toHaveScreenshot, 'The config needs expect: { toHaveScreenshot: { ... } }. Keep that block.');
});

test('up to 50 different pixels are allowed', () => {
  assert.equal(options.maxDiffPixels, 50, `maxDiffPixels is ${options.maxDiffPixels}. Allow up to 50 different pixels: write 50.`);
});

test('animations stay disabled', () => {
  assert.equal(options.animations, 'disabled', 'Keep animations: "disabled". Moving things make pictures differ.');
});

test('the screen size stays fixed at 800 by 600', () => {
  const v = config.use?.viewport;
  assert.deepEqual(v, { width: 800, height: 600 }, 'Keep the fixed viewport. A picture taken at another size can never match the baseline.');
});
