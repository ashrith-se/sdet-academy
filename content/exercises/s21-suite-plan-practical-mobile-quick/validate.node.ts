import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './suite-config.ts';

const projects = config.projects ?? [];
const byName = (name: string) => projects.find((p) => p.name === name);

test('the three desktop projects use the right engines', () => {
  assert.equal(byName('chromium')?.use?.defaultBrowserType, 'chromium', 'The chromium project must use the Desktop Chrome device.');
  assert.equal(byName('firefox')?.use?.defaultBrowserType, 'firefox', 'The firefox project must use the Desktop Firefox device.');
  assert.equal(byName('webkit')?.use?.defaultBrowserType, 'webkit', 'The webkit project must use the Desktop Safari device.');
});

test('there is a project named mobile-chrome', () => {
  assert.ok(byName('mobile-chrome'), 'Add a project named "mobile-chrome" to the projects list.');
});

test('the mobile project behaves like a phone', () => {
  const use = byName('mobile-chrome')?.use;
  assert.equal(use?.isMobile, true, 'A phone project needs isMobile: true. Spread devices["Pixel 7"] into use.');
  assert.equal(use?.hasTouch, true, 'A phone has a touch screen. Spread devices["Pixel 7"] into use.');
  assert.ok((use?.viewport?.width ?? 9999) < 500, 'The phone screen must be narrower than 500 pixels. Use the Pixel 7 device.');
});
