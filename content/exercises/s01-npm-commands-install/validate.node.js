import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyNpm } from './install.js';

const REG = { vitest: '3.0.5', express: '5.1.0', '@playwright/test': '1.63.0', zod: '3.24.1' };
const BASE = { name: 'demo', version: '1.0.0', dependencies: { zod: '^3.0.0' } };
test('npm install name saves a caret range in dependencies', () => {
  const r = applyNpm(BASE, ['install', 'express'], REG);
  assert.deepEqual(r.pkg.dependencies, { express: '^5.1.0', zod: '^3.0.0' }, 'Saved as ^ plus the latest version, keys alphabetical.');
  assert.equal(r.pkg.name, 'demo', 'Other fields stay.');
});
test('the input object is not modified', () => {
  const copy = structuredClone(BASE);
  applyNpm(BASE, ['install', 'express'], REG);
  assert.deepEqual(BASE, copy, 'Return a new object. structuredClone makes a deep copy.');
});
test('-D / --save-dev go to devDependencies', () => {
  assert.deepEqual(applyNpm(BASE, ['i', '-D', 'vitest'], REG).pkg.devDependencies, { vitest: '^3.0.5' }, 'Short flag and alias.');
  assert.deepEqual(applyNpm(BASE, ['install', '--save-dev', '@playwright/test'], REG).pkg.devDependencies, { '@playwright/test': '^1.63.0' }, 'Scoped names work too.');
});
test('versions can be requested, and exact saving drops the caret', () => {
  assert.deepEqual(applyNpm(BASE, ['install', 'vitest@2.1.0', '-D'], REG).pkg.devDependencies, { vitest: '^2.1.0' }, 'A requested version is used instead of the latest, still with ^.');
  assert.deepEqual(applyNpm(BASE, ['install', '-E', '-D', '@playwright/test@1.63.0'], REG).pkg.devDependencies, { '@playwright/test': '1.63.0' }, '@scope/name@version: the version starts at the LAST @. -E saves exactly.');
});
test('several names, and unknown packages', () => {
  assert.deepEqual(applyNpm(BASE, ['install', 'express', 'vitest'], REG).pkg.dependencies, { express: '^5.1.0', vitest: '^3.0.5', zod: '^3.0.0' }, 'Every name is installed.');
  assert.deepEqual(applyNpm(BASE, ['install', 'no-such-pkg'], REG), { error: 'E404 no-such-pkg' }, 'The registry does not know it: E404.');
});
test('uninstall, global installs and a bare install', () => {
  const withBoth = { name: 'd', dependencies: { zod: '^3.0.0' }, devDependencies: { vitest: '^3.0.5' } };
  const r = applyNpm(withBoth, ['uninstall', 'zod'], REG).pkg;
  assert.equal(r.dependencies?.zod, undefined, 'zod is gone.');
  assert.deepEqual(r.devDependencies, { vitest: '^3.0.5' }, 'Everything else stays.');
  assert.deepEqual(applyNpm(withBoth, ['remove', 'vitest'], REG).pkg.devDependencies ?? {}, {}, 'remove is an alias of uninstall.');
  assert.deepEqual(applyNpm(BASE, ['install', '-g', 'express'], REG).pkg, BASE, 'A global install does not touch package.json: it installs into a system or user location.');
  assert.deepEqual(applyNpm(BASE, ['install'], REG).pkg, BASE, 'install with no names only installs what is already listed.');
});
