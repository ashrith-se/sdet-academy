import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './moduletype.js';

test('the package type allows import', () => {
  assert.equal(m.pkg.type, 'module', `The type is "${m.pkg.type}". With "commonjs" Node expects the old require() style. Use "module" for import.`);
});
