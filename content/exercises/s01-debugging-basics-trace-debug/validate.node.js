import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './double.js';

test('double returns 10', () => {
  assert.equal(m.double(), 10, 'double() should return 5 * 2 = 10. A ReferenceError means a name does not exist. Check the spelling against the variable at the top.');
});
