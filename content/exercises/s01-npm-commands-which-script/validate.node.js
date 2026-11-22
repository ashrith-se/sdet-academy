import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './scripts.js';

test('npm run hello starts node hello.js', () => {
  assert.equal(m.commandStarted, 'node hello.js', `You wrote "${m.commandStarted}". npm run hello looks up the script named hello and runs the command behind that name.`);
});
