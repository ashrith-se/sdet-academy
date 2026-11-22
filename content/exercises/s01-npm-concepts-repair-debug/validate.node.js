import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './manifest.js';

test('npm finds the test script under "scripts"', () => {
  assert.equal(m.pkg.scripts?.test, 'node --test', 'npm only looks inside a section called exactly "scripts". Check the spelling of the key.');
});
