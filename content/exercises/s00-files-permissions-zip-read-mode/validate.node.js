import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './mode.js';

test('the owner has no x, so cannot run build.sh', () => {
  assert.equal(typeof m.ownerCanRun, 'boolean', 'Answer with true or false, without quote marks.');
  assert.equal(m.ownerCanRun, false, 'The owner group is rw-. The third letter is x (run). A dash there means NOT allowed, so the answer is false. That is why Sam saw "Permission denied".');
});
