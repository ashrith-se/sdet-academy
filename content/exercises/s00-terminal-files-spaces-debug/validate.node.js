import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './spaces.js';

test('the folder name is wrapped in quotes', () => {
  assert.ok(/^cd\s+("My Documents"|'My Documents')\s*$/.test(m.commandLine), `Your command is: ${m.commandLine}   It must be cd followed by "My Documents" in quote marks, so the shell keeps the two words together as one folder name.`);
});
