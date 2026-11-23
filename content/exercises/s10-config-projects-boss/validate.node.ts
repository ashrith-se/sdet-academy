import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './my-config.ts';

const projects = config.projects ?? [];
const byName = (n) => projects.find((p) => p.name === n);

test('there are three projects with these names', () => {
  assert.deepEqual(projects.map((p) => p.name).sort(), ['chromium', 'mobile', 'setup'], `Your projects are: ${projects.map((p) => p.name).join(', ')}. Expected setup, chromium and mobile.`);
});

test('mobile uses the Pixel 7 phone settings', () => {
  const m = byName('mobile');
  assert.ok(m, 'Add a project named mobile.');
  assert.equal(m.use?.isMobile, true, 'mobile should use { ...devices["Pixel 7"] }. That device is a phone (isMobile is true).');
  assert.ok(m.use?.viewport && m.use.viewport.width < 600, 'The phone screen should be narrow. Did you spread devices["Pixel 7"] into use?');
});

test('mobile waits for setup', () => {
  assert.ok((byName('mobile')?.dependencies ?? []).includes('setup'), 'Add dependencies: ["setup"] to the mobile project.');
});

test('chromium is still a desktop project that waits for setup', () => {
  const c = byName('chromium');
  assert.ok(c && !c.use?.isMobile, 'chromium should stay a desktop project.');
  assert.ok((c.dependencies ?? []).includes('setup'), 'chromium must still depend on setup.');
});
