import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './my-config.js';

const projects = config.projects ?? [];
const byName = (n) => projects.find((p) => p.name === n);

test('there are three projects named chromium, firefox and webkit', () => {
  assert.deepEqual(projects.map((p) => p.name).sort(), ['chromium', 'firefox', 'webkit'], `Your projects are: ${projects.map((p) => p.name).join(', ')}. Keep exactly chromium, firefox and webkit.`);
});

test('each project uses the browser engine that matches its name', () => {
  for (const name of ['chromium', 'firefox', 'webkit']) {
    const engine = byName(name)?.use?.defaultBrowserType;
    assert.equal(engine, name, `The project "${name}" runs the "${engine}" engine. Its device settings must come from the matching device (Desktop Chrome, Desktop Firefox or Desktop Safari).`);
  }
});

test('webkit uses the Safari desktop settings', () => {
  const ua = byName('webkit')?.use?.userAgent ?? '';
  assert.ok(!ua.includes('Chrome/'), 'The webkit project still has a Chrome browser text. Use devices["Desktop Safari"].');
  assert.ok(ua.includes('Safari/'), 'The Safari browser text should contain "Safari/". Did you spell the device name exactly: Desktop Safari?');
});

test('the other settings stay the same', () => {
  assert.equal(config.use?.baseURL, 'http://127.0.0.1:4320', 'Keep the baseURL setting. You only change one device name.');
});
