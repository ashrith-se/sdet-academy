import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './my-config.js';

const projects = config.projects ?? [];
const names = projects.map((p) => p.name);

test('project names are all different', () => {
  assert.equal(new Set(names).size, names.length, 'Two projects share a name. Every project needs its own name.');
});

test('every dependency names a project that exists', () => {
  for (const p of projects) {
    for (const dep of p.dependencies ?? []) {
      assert.ok(names.includes(dep), `Project "${p.name}" depends on "${dep}", but the projects are: ${names.join(', ')}. Playwright stops when a dependency does not exist.`);
    }
  }
});

test('chromium still waits for setup', () => {
  const chromium = projects.find((p) => p.name === 'chromium');
  assert.ok(chromium, 'Keep the chromium project.');
  assert.ok((chromium.dependencies ?? []).includes('setup'), 'chromium must keep dependencies: ["setup"].');
});

test('the setup project picks only setup files', () => {
  const setup = projects.find((p) => p.name === 'setup');
  assert.ok(setup, 'There must be a project named setup.');
  assert.ok(setup.testMatch instanceof RegExp, 'The setup project needs a testMatch pattern.');
  assert.ok(setup.testMatch.test('auth.setup.js'), 'testMatch should match a file named auth.setup.js.');
  assert.ok(!setup.testMatch.test('login.spec.js'), 'testMatch must not match normal spec files.');
});
