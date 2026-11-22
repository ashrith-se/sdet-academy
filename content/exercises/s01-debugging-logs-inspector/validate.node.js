import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './inspect.js';

test('the command pauses on the first line', () => {
  assert.equal(m.command.trim().split(/\s+/).join(' '), 'node --inspect-brk app.js', `Your command is "${m.command}". Put --inspect-brk after node and before app.js.`);
});
