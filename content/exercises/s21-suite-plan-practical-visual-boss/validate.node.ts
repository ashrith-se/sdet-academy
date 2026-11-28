import { test } from 'node:test';
import assert from 'node:assert/strict';
import config, { academyRuns } from './suite-plan.ts';

const projects = config.projects ?? [];
const find = (name: string) => projects.find((p) => p.name === name);

test('the four browser projects and the a11y project are still there', () => {
  for (const name of ['chromium', 'firefox', 'webkit', 'mobile-chrome', 'a11y']) {
    assert.ok(find(name), 'The project "' + name + '" is missing. Do not delete the projects that were done for you.');
  }
});

test('the visual project selects @visual tests and uses one Chromium desktop browser', () => {
  const v = find('visual');
  assert.ok(v, 'Add a project named "visual".');
  assert.ok(v.grep, 'The visual project needs a grep pattern, so it runs only the visual tests.');
  const patterns = Array.isArray(v.grep) ? v.grep : [v.grep];
  assert.ok(patterns.some((g) => g.test('logo looks right @visual')), 'The grep must match a title with @visual.');
  assert.ok(patterns.every((g) => !g.test('login form shows an error @a11y')), 'The grep must NOT match a title that only has @a11y.');
  assert.equal(v.use?.defaultBrowserType, 'chromium', 'Run visual tests in one browser. Use devices["Desktop Chrome"].');
  assert.notEqual(v.use?.isMobile, true, 'Use the desktop device for visual tests, not a phone, so the screenshot size stays the same.');
});

test('academyRuns lists exactly the projects that use Chromium', () => {
  const want = projects.filter((p) => p.use?.defaultBrowserType === 'chromium').map((p) => p.name as string).sort();
  assert.deepEqual([...academyRuns].sort(), want, 'The academy only runs Chromium. Your list must name every project with a Chromium device, and no other. Expected: ' + JSON.stringify(want) + '.');
});

test('firefox and webkit are not in the academy list', () => {
  assert.ok(!academyRuns.includes('firefox') && !academyRuns.includes('webkit'), 'The academy never starts Firefox or WebKit. Leave them out of academyRuns.');
});
