import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pkg } from './package-object.js';

test('name and version are legal', () => {
  assert.match(pkg.name, /^(?:@[a-z0-9-][a-z0-9._~-]*\/)?[a-z0-9-][a-z0-9._~-]*$/, 'name must be lowercase, without spaces or capitals.');
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/, 'version must be three numbers: 1.0.0, not 1.0.');
});
test('module type, private flag and the test script', () => {
  assert.equal(pkg.type, 'module', 'The allowed values of "type" are "module" and "commonjs". Check the spelling.');
  assert.equal(pkg.private, true, 'private: true stops "npm publish" from releasing the project by accident.');
  assert.equal(pkg.scripts?.test, 'playwright test', 'The command is "playwright test": check the spelling of the tool name.');
});
test('dependencies are in the right sections', () => {
  assert.ok(pkg.devDependencies && typeof pkg.devDependencies['@playwright/test'] === 'string', '@playwright/test is a test tool: it belongs to devDependencies, with its version.');
  assert.equal(pkg.dependencies?.['@playwright/test'], undefined, 'It must not stay in dependencies as well.');
  assert.equal(typeof pkg.dependencies?.express, 'string', 'express is needed at run time: keep it in dependencies.');
});
