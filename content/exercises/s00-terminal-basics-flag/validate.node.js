import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './anatomy.js';

test('the command is node', () => {
  assert.equal(m.parts.command, 'node', 'The command is the first word: the program you start.');
});
test('the argument is the file the program works on', () => {
  assert.equal(m.parts.argument, 'app.js', 'app.js is the argument: what node should work on.');
});
test('the flag is the part that starts with dashes', () => {
  assert.equal(m.parts.flag, '--verbose', `You wrote "${m.parts.flag}". A flag is an option that starts with a dash. In "node app.js --verbose" that is --verbose.`);
});
