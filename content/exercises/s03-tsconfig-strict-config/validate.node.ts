import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeTsconfig } from './tsconfig.ts';
const base = { target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext', strict: true, skipLibCheck: true };
test('the app config compiles into dist', () => {
  assert.deepEqual(makeTsconfig('app'), { compilerOptions: { ...base, outDir: 'dist' }, include: ['src'], exclude: ['node_modules', 'dist'] }, 'app: base options + outDir "dist", include ["src"], exclude node_modules and dist.');
});
test('the tests config only checks', () => {
  assert.deepEqual(makeTsconfig('tests'), { compilerOptions: { ...base, noEmit: true, noUncheckedIndexedAccess: true }, include: ['tests'], exclude: ['node_modules', 'dist'] }, 'tests: base options + noEmit + noUncheckedIndexedAccess, include ["tests"], and NO outDir.');
});
test('each call returns an independent object', () => {
  const a = makeTsconfig('app');
  a.include.push('extra');
  assert.deepEqual(makeTsconfig('app').include, ['src'], 'Build a fresh object each call; do not share one mutable array between calls.');
});
