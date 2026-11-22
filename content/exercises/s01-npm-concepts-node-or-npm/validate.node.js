import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './who.js';

test('node runs JavaScript, npm manages packages', () => {
  assert.equal(m.runsJavaScript, 'node', `You wrote "${m.runsJavaScript}". npm does not run your code. It installs packages. node is the program that runs JavaScript.`);
});
