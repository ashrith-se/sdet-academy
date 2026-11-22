import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './getext.js';

test('a simple name gives its extension', () => {
  assert.equal(m.getExtension('report.pdf'), 'pdf', 'report.pdf has the extension pdf.');
});
test('a name with several dots uses the LAST dot', () => {
  assert.equal(m.getExtension('archive.tar.gz'), 'gz', 'archive.tar.gz ends with gz. Your code picked a piece from the middle. The extension is always the last piece.');
  assert.equal(m.getExtension('photo.final.png'), 'png', 'photo.final.png ends with png, not final.');
});
