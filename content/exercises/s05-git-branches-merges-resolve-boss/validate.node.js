import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolved } from './resolved.js';

test('no conflict markers are left', () => {
  assert.ok(!/^(<{7}|={7}|>{7})/m.test(resolved), 'Remove all three marker lines (<<<<<<< HEAD, =======, >>>>>>> feature/lint).');
});
test('the file is valid JSON', () => {
  assert.doesNotThrow(() => JSON.parse(resolved), 'The result is not valid JSON. Check the commas: one between entries, none after the last one.');
});
test('the scripts follow the team decision', () => {
  const pkg = JSON.parse(resolved);
  assert.equal(pkg.scripts.test, 'playwright test --reporter=html', 'test must use the html reporter (the feature branch version wins).');
  assert.equal(pkg.scripts['test:ui'], 'playwright test --ui', 'Keep your new test:ui script.');
  assert.equal(pkg.scripts.lint, 'eslint .', 'Keep their new lint script.');
  assert.deepEqual(Object.keys(pkg.scripts).sort(), ['lint', 'test', 'test:ui'], 'scripts must contain exactly test, test:ui and lint.');
});
test('nothing else changed', () => {
  const pkg = JSON.parse(resolved);
  assert.equal(pkg.name, 'academy-tests', 'name must stay academy-tests.');
  assert.equal(pkg.version, '1.0.0', 'version must stay 1.0.0.');
  assert.deepEqual(pkg.devDependencies, { '@playwright/test': '1.63.0' }, 'devDependencies must be unchanged.');
});
