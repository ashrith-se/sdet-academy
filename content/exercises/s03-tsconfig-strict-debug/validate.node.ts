import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from './badconfig.ts';
test('the config has the intended values', () => {
  assert.deepEqual(config, { compilerOptions: { target: 'ES2022', module: 'NodeNext', strict: true, skipLibCheck: true, outDir: 'dist' }, include: ['src'] }, 'Expected target ES2022, module NodeNext, strict true, skipLibCheck true, outDir "dist" and include ["src"].');
});
