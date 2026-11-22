import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewDeps } from './review.js';

const PKG = {
  dependencies: { express: '^5.0.0', lodash: '^4.17.21', dayjs: '^1.11.0', vitest: '^3.0.0' },
  devDependencies: { '@playwright/test': '1.63.0', 'left-pad': '^1.3.0', zod: '^3.0.0' },
};
const SOURCES = [
  { file: 'server.js', test: false, imports: ['express', 'node:fs', './routes.js', 'lodash/fp', 'zod'] },
  { file: 'util.js', test: false, imports: ['path', 'missing-lib/sub'] },
  { file: 'login.spec.js', test: true, imports: ['@playwright/test', '@playwright/test/internal', 'vitest', 'express'] },
];
test('unused packages are reported, sorted', () => {
  assert.deepEqual(reviewDeps(PKG, SOURCES).unused, ['dayjs', 'left-pad'], 'dayjs and left-pad are declared but no file imports them.');
});
test('missing packages are imported but undeclared', () => {
  assert.deepEqual(reviewDeps(PKG, SOURCES).missing, ['missing-lib'], 'Normalise "missing-lib/sub" to its package name. Built-ins and relative paths are not packages.');
});
test('misplaced packages move to the right section', () => {
  assert.deepEqual(reviewDeps(PKG, SOURCES).misplaced, [{ name: 'vitest', shouldBe: 'dev' }, { name: 'zod', shouldBe: 'runtime' }], 'vitest is only imported by tests (dev) but listed as runtime; zod is imported by app code but listed as dev. express is used by both, so runtime is right.');
});
test('scoped packages with sub paths and a clean project', () => {
  const clean = { dependencies: { express: '^5.0.0' }, devDependencies: { '@playwright/test': '1.63.0' } };
  const src = [{ file: 'a.js', test: false, imports: ['express'] }, { file: 'a.spec.js', test: true, imports: ['@playwright/test/lib/x'] }];
  assert.deepEqual(reviewDeps(clean, src), { unused: [], missing: [], misplaced: [] }, 'Everything declared, used and in the right section.');
  assert.deepEqual(reviewDeps({}, []), { unused: [], missing: [], misplaced: [] }, 'Empty project, empty report.');
});
