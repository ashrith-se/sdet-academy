import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './startscript.js';

test('npm start finds a start script', () => {
  assert.equal(m.scripts.start, 'node server.js', 'npm start runs the script named start. Rename serve to start and keep the command node server.js.');
});
