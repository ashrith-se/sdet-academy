import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.js';

function load() {
  try {
    return parse(workflow);
  } catch (e) {
    const first = String(e.message).split('\n')[0];
    return assert.fail('Your YAML text does not parse. The parser says: "' + first + '". Fix this line first, then run again.');
  }
}
const steps = (wf) => (wf && wf.jobs && wf.jobs.e2e && Array.isArray(wf.jobs.e2e.steps) ? wf.jobs.e2e.steps : []);
const setupNode = (wf) => steps(wf).find((s) => String(s.uses).startsWith('actions/setup-node@'));
const checkout = (wf) => steps(wf).find((s) => String(s.uses).startsWith('actions/checkout@'));

test('the npm cache is switched on in the setup-node step', () => {
  const s = setupNode(load());
  assert.ok(s, 'Keep the actions/setup-node step.');
  assert.equal(s.with && s.with.cache, 'npm', 'setup-node needs with: cache: npm so the downloaded packages are saved. Found: ' + JSON.stringify(s.with));
  assert.equal(String(s.with['node-version']).startsWith('24'), true, 'Keep node-version: 24.');
});
test('the checkout step does not carry the cache line any more', () => {
  const c = checkout(load());
  assert.ok(c, 'Keep the actions/checkout step.');
  assert.ok(!(c.with && 'cache' in c.with), 'The checkout step has no cache option. Move the line cache: npm to the setup-node step.');
});
test('packages are installed from the lockfile', () => {
  const wf = load();
  const cmds = steps(wf).filter((s) => typeof s.run === 'string').map((s) => s.run.trim().split(/\s+/).join(' '));
  assert.ok(cmds.includes('npm ci'), 'Use the step run: npm ci. It installs exactly the versions in the lockfile. Your run steps: ' + JSON.stringify(cmds));
  assert.ok(!cmds.includes('npm install'), 'Remove run: npm install. It can change versions that nobody tested.');
});
test('the other steps are still in order', () => {
  const wf = load();
  const runs = steps(wf).filter((s) => typeof s.run === 'string').map((s) => s.run.trim().split(/\s+/).join(' '));
  assert.deepEqual(runs, ['npm ci', 'npx playwright install --with-deps chromium', 'npx playwright test'], 'Keep these run steps in this order: npm ci, browser install, test. You have: ' + JSON.stringify(runs));
  const u = steps(wf).find((s) => String(s.uses).startsWith('actions/upload-artifact@'));
  assert.ok(u && u.with && u.with.name === 'playwright-report', 'Keep the upload-artifact step with name: playwright-report.');
});
