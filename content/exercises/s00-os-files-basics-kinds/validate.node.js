import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isHidden, kindOf } from './kinds.js';

test('names starting with a dot are hidden', () => {
  assert.equal(isHidden('.gitignore'), true, '.gitignore starts with a dot, so it should be hidden.');
  assert.equal(isHidden('.env'), true, '.env starts with a dot, so it should be hidden.');
});
test('ordinary names are not hidden, even if they contain a dot later', () => {
  assert.equal(isHidden('notes.txt'), false, 'notes.txt does not START with a dot. Only the first character matters.');
  assert.equal(isHidden('my.config.json'), false, 'A dot in the middle does not hide a file.');
});
test('source files and documents are text', () => {
  assert.equal(kindOf('js'), 'text', 'A .js file is plain text that Node reads. It is not a program itself.');
  assert.equal(kindOf('md'), 'text', 'md (Markdown) is text.');
  assert.equal(kindOf('json'), 'text', 'json is text.');
});
test('launchable files are programs', () => {
  assert.equal(kindOf('exe'), 'program', 'exe is a Windows program.');
  assert.equal(kindOf('sh'), 'program', 'sh is a shell script meant to be run.');
  assert.equal(kindOf('ps1'), 'program', 'ps1 is a PowerShell script meant to be run.');
});
test('zip family is archive, unknown is other', () => {
  assert.equal(kindOf('zip'), 'archive', 'zip is an archive.');
  assert.equal(kindOf('gz'), 'archive', 'gz is an archive.');
  assert.equal(kindOf('png'), 'other', 'png is not in any of our lists, so it is "other".');
  assert.equal(kindOf(''), 'other', 'No extension at all falls into "other".');
});
