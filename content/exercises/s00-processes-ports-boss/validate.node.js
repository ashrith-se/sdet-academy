import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './decide.js';

test('a server you started is stopped with Ctrl+C in its own terminal', () => {
  assert.equal(m.decisions.mine, 'press-ctrl-c', `You chose "${m.decisions.mine}". When you started the server and can see its terminal, Ctrl+C lets the program close down properly. That is the gentlest option.`);
});
test('an unknown process is never stopped without asking', () => {
  assert.equal(m.decisions.unknown, 'ask-first', `You chose "${m.decisions.unknown}". If you do not recognise a process, do not stop it. Ask the person who owns the computer or the project first.`);
});
