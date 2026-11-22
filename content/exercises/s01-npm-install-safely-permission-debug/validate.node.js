import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './eacces.js';

test('install locally instead of forcing a global install', () => {
  assert.equal(m.safestFix, 'install-locally-in-the-project', `You chose "${m.safestFix}". Never bypass the protections on a managed computer. A local install (in the project folder) needs no special rights and is the normal way anyway.`);
});
