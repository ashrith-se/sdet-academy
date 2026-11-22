import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './tasks.js';

test('the first two commands stay correct', () => {
  assert.equal(m.tasks.installEverythingInPackageJson, 'npm install', 'npm install with no name installs everything listed in package.json.');
  assert.equal(m.tasks.addRuntimePackage, 'npm install express', 'This one was already right.');
});
test('a test tool is added as a dev dependency', () => {
  const words = m.tasks.addTestTool.trim().split(/\s+/);
  assert.ok(words.includes('vitest') && (words.includes('--save-dev') || words.includes('-D')), `"${m.tasks.addTestTool}" is missing the dev flag --save-dev.`);
});
test('a package is removed with uninstall', () => {
  const words = m.tasks.removePackage.trim().split(/\s+/);
  assert.ok(words[0] === 'npm' && ['uninstall', 'remove', 'rm', 'un'].includes(words[1]) && words.includes('left-pad'), `"${m.tasks.removePackage}" does not remove anything. Use npm uninstall left-pad.`);
});
