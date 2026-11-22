import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './build.js';

test('the command line is node app.js --verbose', () => {
  assert.equal(m.commandLine(), 'node app.js --verbose', `Your command line is "${m.commandLine()}". The goal is "node app.js --verbose": the flag goes AFTER the file name.`);
});
