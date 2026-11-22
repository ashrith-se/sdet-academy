import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileInfo, Format } from './fileutils.ts';
test('fileInfo splits name and extension', () => {
  assert.deepEqual(fileInfo('report.final.json'), { name: 'report.final', ext: 'json' }, '"report.final.json" is name "report.final", extension "json".');
  assert.deepEqual(fileInfo('README'), { name: 'README', ext: '' }, 'No extension gives an empty ext.');
});
test('Format groups helpers like a namespace would', () => {
  assert.equal(Format.upper('abc'), 'ABC', 'upper makes upper case.');
  assert.equal(Format.kebab('  Login Page  Test '), 'login-page-test', 'kebab: lower case, words joined with "-".');
});
