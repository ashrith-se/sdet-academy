import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './open.js';

test('you open the project folder', () => {
  assert.equal(m.openThe, 'folder', `You wrote "${m.openThe}". Opening the folder shows every project file in the Explorer, and the terminal starts in the right place too.`);
});
