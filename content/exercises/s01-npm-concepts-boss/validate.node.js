import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lockInSync } from './lockcheck.js';

const lockOf = (root) => ({ lockfileVersion: 3, packages: { '': { name: 'demo', version: '1.0.0', ...root } } });
const PKG = { name: 'demo', dependencies: { express: '^5.0.0' }, devDependencies: { '@playwright/test': '1.63.0', typescript: '~5.9.3' } };
test('matching files are in sync', () => {
  const lock = lockOf({ dependencies: { express: '^5.0.0' }, devDependencies: { '@playwright/test': '1.63.0', typescript: '~5.9.3' } });
  assert.deepEqual(lockInSync(PKG, lock), { inSync: true, missing: [], extra: [], changed: [] }, 'Same names, same sections, same ranges: in sync.');
});
test('a dependency added to package.json but not installed', () => {
  const lock = lockOf({ dependencies: { express: '^5.0.0' }, devDependencies: { '@playwright/test': '1.63.0' } });
  assert.deepEqual(lockInSync(PKG, lock), { inSync: false, missing: ['typescript'], extra: [], changed: [] }, 'typescript is declared but the lock does not know it: "npm ci" would refuse. Run "npm install" to update the lock.');
});
test('a dependency removed from package.json but still in the lock', () => {
  const lock = lockOf({ dependencies: { express: '^5.0.0', cors: '^2.0.0' }, devDependencies: { '@playwright/test': '1.63.0', typescript: '~5.9.3' } });
  assert.deepEqual(lockInSync(PKG, lock), { inSync: false, missing: [], extra: ['cors'], changed: [] }, 'cors is recorded but nobody declares it any more.');
});
test('a changed range or a package that moved between sections', () => {
  const lock = lockOf({ dependencies: { express: '^4.19.0', typescript: '~5.9.3' }, devDependencies: { '@playwright/test': '1.63.0' } });
  assert.deepEqual(lockInSync(PKG, lock), { inSync: false, missing: [], extra: [], changed: ['express', 'typescript'] }, 'express has a different range; typescript moved from devDependencies to dependencies.');
});
test('a missing or empty lock file means everything is missing', () => {
  assert.deepEqual(lockInSync(PKG, null).missing, ['@playwright/test', 'express', 'typescript'], 'No lock: nothing is recorded. The names are sorted.');
  assert.deepEqual(lockInSync({}, undefined), { inSync: true, missing: [], extra: [], changed: [] }, 'No dependencies and no lock: nothing to disagree about.');
});
