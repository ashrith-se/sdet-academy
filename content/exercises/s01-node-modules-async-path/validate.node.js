import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeFile, addSuffix } from './pathparts.js';

test('a normal file path', () => {
  assert.deepEqual(describeFile('src/tests/login.spec.ts'), { dir: 'src/tests', base: 'login.spec.ts', name: 'login.spec', ext: '.ts' }, 'name is the base without the LAST extension; ext keeps the dot.');
});
test('no folder, no extension and hidden files', () => {
  assert.deepEqual(describeFile('README'), { dir: '', base: 'README', name: 'README', ext: '' }, 'No folder and no dot.');
  assert.deepEqual(describeFile('.gitignore'), { dir: '', base: '.gitignore', name: '.gitignore', ext: '' }, 'A leading dot marks a hidden file, not an extension.');
  assert.deepEqual(describeFile('archive.tar.gz'), { dir: '', base: 'archive.tar.gz', name: 'archive.tar', ext: '.gz' }, 'Only the last dot starts the extension.');
});
test('suffix goes before the extension', () => {
  assert.equal(addSuffix('src/a.test.js', '-copy'), 'src/a.test-copy.js', 'Keep the folder and the extension.');
  assert.equal(addSuffix('notes.txt', '-v2'), 'notes-v2.txt', 'No folder: just the file name.');
  assert.equal(addSuffix('Makefile', '.bak'), 'Makefile.bak', 'No extension: append at the end.');
});
