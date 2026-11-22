import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translate } from './translate.js';

test('read-only commands in both shells', () => {
  assert.equal(translate('pwd', [], 'bash'), 'pwd', 'bash: pwd');
  assert.equal(translate('pwd', [], 'powershell'), 'Get-Location', 'PowerShell: Get-Location (pwd is only an alias).');
  assert.equal(translate('list', [], 'bash'), 'ls', 'list without arguments.');
  assert.equal(translate('list', ['src'], 'powershell'), 'Get-ChildItem src', 'list with one folder.');
  assert.equal(translate('show', ['README.md'], 'powershell'), 'Get-Content README.md', 'View a file in PowerShell.');
  assert.equal(translate('show', ['README.md'], 'bash'), 'cat README.md', 'View a file in bash.');
});
test('create, copy and move', () => {
  assert.equal(translate('mkdir', ['out'], 'bash'), 'mkdir out', 'bash mkdir');
  assert.equal(translate('mkdir', ['out'], 'powershell'), 'New-Item -ItemType Directory -Path out', 'PowerShell folder creation.');
  assert.equal(translate('copy', ['a.txt', 'b.txt'], 'bash'), 'cp a.txt b.txt', 'copy in bash.');
  assert.equal(translate('move', ['a.txt', 'b.txt'], 'powershell'), 'Move-Item a.txt b.txt', 'Renaming IS moving to a new name.');
});
test('arguments with spaces are quoted', () => {
  assert.equal(translate('copy', ['my notes.txt', 'backup copy'], 'bash'), "cp 'my notes.txt' 'backup copy'", 'Use quoteArg for every argument.');
  assert.equal(translate('show', ['C:\\Program Files\\a.txt'], 'powershell'), "Get-Content 'C:\\Program Files\\a.txt'", 'Windows path with a space.');
});
test('single-file removal works', () => {
  assert.equal(translate('remove', ['old.log'], 'bash'), 'rm old.log', 'Removing one named file is allowed.');
  assert.equal(translate('remove', ['old.log'], 'powershell'), 'Remove-Item old.log', 'PowerShell: Remove-Item.');
});
test('dangerous removals are refused', () => {
  for (const bad of ['*', '*.log', '/', '~', '.', '..', '', 'build/', 'C:', 'C:\\', 'logs\\']) {
    assert.throws(() => translate('remove', [bad], 'bash'), Error, 'Refuse to remove ' + JSON.stringify(bad) + ': wildcards, roots, home, the current or parent folder and folders are not single files.');
  }
});
test('bad input is rejected', () => {
  assert.throws(() => translate('format', [], 'bash'), Error, 'Unknown action.');
  assert.throws(() => translate('copy', ['only-one'], 'bash'), Error, 'copy needs exactly two arguments.');
  assert.throws(() => translate('pwd', [], 'fish'), Error, 'Only bash and powershell are supported.');
  assert.throws(() => translate('toString', [], 'bash'), Error, 'Inherited object properties are not actions.');
});
