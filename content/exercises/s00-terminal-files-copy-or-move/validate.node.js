import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './copy.js';

test('cp makes a copy and keeps the original', () => {
  assert.equal(m.copyCommand, 'cp', `You wrote "${m.copyCommand}". mv moves the file (the original disappears from the old place). cp copies it, so both exist.`);
});
