import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './drawers.js';

const sorted = (list) => [...list].sort();
test('the text drawer holds only readable files', () => {
  assert.deepEqual(sorted(m.drawers.text), ['app.js', 'data.json', 'notes.md'], `The text drawer has ${JSON.stringify(m.drawers.text)}. Only notes.md, app.js and data.json are text. An .exe is a program.`);
});
test('the program drawer holds only programs', () => {
  assert.deepEqual(sorted(m.drawers.program), ['setup.exe'], `The program drawer has ${JSON.stringify(m.drawers.program)}. Only setup.exe can be started. A .zip packs files together, so it is an archive.`);
});
test('the archive drawer holds the packed files', () => {
  assert.deepEqual(sorted(m.drawers.archive), ['backup.tar.gz', 'photos.zip'], `The archive drawer has ${JSON.stringify(m.drawers.archive)}. It should hold backup.tar.gz and photos.zip.`);
});
