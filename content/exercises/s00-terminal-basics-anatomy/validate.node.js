import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from './anatomy.js';

test('command, flags and arguments are separated', () => {
  assert.deepEqual(parseCommand('git commit -m "fix typo"'), { command: 'git', flags: ['-m'], args: ['commit', 'fix typo'] }, 'git is the command, -m a flag, "commit" and "fix typo" arguments. Quotes must group "fix typo".');
});
test('long flags and several flags', () => {
  assert.deepEqual(parseCommand('npm install --save-dev -D vitest'), { command: 'npm', flags: ['--save-dev', '-D'], args: ['install', 'vitest'] }, 'Both - and -- start a flag.');
});
test('a lone dash is an argument, not a flag', () => {
  assert.deepEqual(parseCommand('cd -'), { command: 'cd', flags: [], args: ['-'] }, 'cd - means "previous folder": it is an argument.');
});
test('double dash stops flag parsing', () => {
  assert.deepEqual(parseCommand('rm -- -weird-file.txt'), { command: 'rm', flags: [], args: ['-weird-file.txt'] }, 'After -- everything is an argument, so you can name files that start with a dash. The -- itself is dropped.');
});
test('empty line and command only', () => {
  assert.deepEqual(parseCommand(''), { command: '', flags: [], args: [] }, 'Empty input: empty command.');
  assert.deepEqual(parseCommand('pwd'), { command: 'pwd', flags: [], args: [] }, 'Just a command.');
});
