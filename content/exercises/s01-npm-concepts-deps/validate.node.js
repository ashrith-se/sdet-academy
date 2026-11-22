import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeDeps } from './deps.js';

test('splits runtime and dev dependencies, sorted', () => {
  const pkg = { dependencies: { express: '^5.0.0', cors: '^2.8.5' }, devDependencies: { typescript: '~5.9.3', '@playwright/test': '1.63.0' } };
  assert.deepEqual(describeDeps(pkg), { runtime: ['cors', 'express'], dev: ['@playwright/test', 'typescript'], both: [], total: 4 }, 'Names only (not versions), sorted alphabetically.');
});
test('missing sections are fine', () => {
  assert.deepEqual(describeDeps({}), { runtime: [], dev: [], both: [], total: 0 }, 'A package.json without any dependencies is normal for a small project.');
  assert.deepEqual(describeDeps({ devDependencies: { vitest: '^3.0.0' } }), { runtime: [], dev: ['vitest'], both: [], total: 1 }, 'Only dev dependencies.');
});
test('a name in both sections is reported once in total', () => {
  const pkg = { dependencies: { lodash: '^4.0.0', zod: '^3.0.0' }, devDependencies: { lodash: '^4.0.0' } };
  assert.deepEqual(describeDeps(pkg), { runtime: ['lodash', 'zod'], dev: ['lodash'], both: ['lodash'], total: 2 }, 'lodash appears twice but is one package; list it in "both".');
});
