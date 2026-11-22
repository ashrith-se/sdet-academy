import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './version.js';

test('the command is node with the long flag --version', () => {
  assert.equal(m.commandLine, 'node --version', `You wrote "${m.commandLine}". Long flag names start with TWO dashes. The correct command is: node --version`);
});
