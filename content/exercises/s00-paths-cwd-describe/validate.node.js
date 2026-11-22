import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describePath } from './describe.js';

test('Unix absolute and relative paths', () => {
  assert.deepEqual(describePath('/home/sam/project'), { style: 'posix', absolute: true }, 'A path starting with / is absolute on macOS/Linux.');
  assert.deepEqual(describePath('src/app.js'), { style: 'posix', absolute: false }, 'No leading slash: relative to the current folder.');
  assert.deepEqual(describePath('../data/users.json'), { style: 'posix', absolute: false }, '.. means "go up one folder", but the path is still relative.');
});
test('Windows paths', () => {
  assert.deepEqual(describePath('C:\\Users\\sam'), { style: 'windows', absolute: true }, 'A drive letter plus a backslash starts at the top of that drive: absolute.');
  assert.deepEqual(describePath('src\\app.js'), { style: 'windows', absolute: false }, 'Backslashes mean Windows style, but no drive letter means relative.');
  assert.deepEqual(describePath('\\\\server\\share\\file.txt'), { style: 'windows', absolute: true }, 'A UNC path (two backslashes + server name) is a full network location: absolute.');
});
test('tilde is a shell shortcut, not an absolute path', () => {
  assert.deepEqual(describePath('~/notes.txt'), { style: 'posix', absolute: false }, 'The shell replaces ~ with your home folder BEFORE the program runs. Inside a program, "~/notes.txt" is just a relative path.');
});
