import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCommand } from './build.js';

test('simple arguments stay as they are', () => {
  assert.equal(buildCommand('ls', ['-la', 'src/app.js'], 'bash'), 'ls -la src/app.js', 'Safe characters need no quotes.');
});
test('a space forces quotes, so the shell sees ONE argument', () => {
  assert.equal(buildCommand('rm', ['my notes.txt'], 'bash'), "rm 'my notes.txt'", 'Without quotes this deletes two files named my and notes.txt. Wrap it in single quotes.');
  assert.equal(buildCommand('Remove-Item', ['C:\\Program Files\\app.log'], 'powershell'), "Remove-Item 'C:\\Program Files\\app.log'", 'Windows paths with spaces need quotes too.');
});
test('dollar signs and other shell magic are neutralised by single quotes', () => {
  assert.equal(buildCommand('echo', ['$HOME'], 'bash'), "echo '$HOME'", 'Single quotes keep $HOME as literal text instead of expanding it.');
});
test('an apostrophe inside the argument', () => {
  assert.equal(buildCommand('echo', ["it's"], 'bash'), "echo 'it'\\''s'", 'bash: close the quote, add an escaped apostrophe, reopen: it then \\\' then s.');
  assert.equal(buildCommand('echo', ["it's"], 'powershell'), "echo 'it''s'", 'PowerShell: double the apostrophe.');
});
test('an empty argument is preserved', () => {
  assert.equal(buildCommand('echo', [''], 'bash'), "echo ''", 'An empty argument would vanish without quotes.');
});
