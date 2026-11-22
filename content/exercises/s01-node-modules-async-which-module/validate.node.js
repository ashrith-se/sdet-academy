import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './modules.js';

test('node:path is the module for paths', () => {
  assert.equal(m.moduleForPaths, 'node:path', `You wrote "${m.moduleForPaths}". node:fs reads and writes files. The tool for building and splitting paths is node:path.`);
});
