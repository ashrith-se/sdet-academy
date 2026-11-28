import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pkg } from './package-json.ts';

test('the test script runs the real command', () => {
  assert.equal(pkg.scripts.test, 'playwright test', 'The test script must be exactly "playwright test". The word "playwrite" is a spelling mistake, so npm cannot find it.');
  assert.equal(pkg.scripts.lint, 'eslint .', 'Leave the lint script as it was.');
});

test('the test tool is a dev dependency, with its version unchanged', () => {
  assert.equal(pkg.devDependencies['@playwright/test'], '1.63.0', 'Put "@playwright/test": "1.63.0" in devDependencies. Keep the same version.');
  assert.equal(pkg.dependencies['@playwright/test'], undefined, 'Remove @playwright/test from dependencies. A production install does not need the test tool.');
});

test('no version says latest or star', () => {
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const [name, range] of Object.entries(all)) {
    assert.ok(/^[\^~]?\d+\.\d+\.\d+$/.test(range), name + ' has the version "' + range + '". Use a number like 5.9.3. The words latest and * give a different install every day.');
  }
  assert.ok(pkg.devDependencies.typescript.endsWith('5.9.3'), 'Use TypeScript 5.9.3 (this course uses it). A number such as 5.9.3 or ^5.9.3 is fine.');
});

test('the other packages stay where they were', () => {
  assert.equal(pkg.dependencies.dotenv, '16.4.5', 'dotenv is needed at run time. Keep it in dependencies with the same version.');
  assert.ok(pkg.devDependencies.eslint, 'eslint belongs in devDependencies. Do not delete it.');
});
