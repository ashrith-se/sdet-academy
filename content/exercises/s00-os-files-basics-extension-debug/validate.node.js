import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extensionOf } from './extension.js';

test('simple names work', () => {
  assert.equal(extensionOf('notes.txt'), 'txt', 'notes.txt should give "txt".');
});
test('extension is lowercase', () => {
  assert.equal(extensionOf('photo.PNG'), 'png', 'Compare extensions in lowercase: PNG and png are the same kind of file.');
});
test('only the last dot counts', () => {
  assert.equal(extensionOf('archive.tar.gz'), 'gz', 'The extension is what follows the LAST dot. split(".")[1] picks the wrong piece.');
  assert.equal(extensionOf('my.notes.final.md'), 'md', 'Several dots: still the last piece.');
});
test('hidden files and files without dots have no extension', () => {
  assert.equal(extensionOf('.gitignore'), '', '.gitignore is a hidden file whose name begins with a dot. It has no extension.');
  assert.equal(extensionOf('README'), '', 'No dot means no extension.');
  assert.equal(extensionOf('trailing.'), '', 'Nothing after the dot means an empty extension.');
});
