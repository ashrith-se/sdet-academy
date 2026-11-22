import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whichCommand } from './which.js';

const UNIX_FILES = ['/usr/bin/node', '/opt/node24/bin/node', '/usr/bin/git', '/home/sam/app/tool'];
const WIN_FILES = ['C:\\Windows\\System32\\where.exe', 'C:\\Program Files\\nodejs\\node.exe', 'C:\\Tools\\build.cmd', 'C:\\Tools\\build.exe', 'C:\\Old\\Node.EXE'];
test('unix: first folder wins and names are case-sensitive', () => {
  assert.equal(whichCommand('node', '/opt/node24/bin:/usr/bin', UNIX_FILES, 'unix'), '/opt/node24/bin/node', 'First PATH folder containing the command wins.');
  assert.equal(whichCommand('Node', '/opt/node24/bin:/usr/bin', UNIX_FILES, 'unix'), null, 'Unix file names are case-sensitive: Node is not node.');
});
test('unix: current folder is not searched, but explicit paths work', () => {
  assert.equal(whichCommand('tool', '/usr/bin', UNIX_FILES, 'unix'), null, 'A command in the current folder is NOT found by name: PATH is the only search list.');
  assert.equal(whichCommand('/home/sam/app/tool', '/usr/bin', UNIX_FILES, 'unix'), '/home/sam/app/tool', 'A name with a slash is a path: no PATH search, just check it exists.');
  assert.equal(whichCommand('/nope/tool', '/usr/bin', UNIX_FILES, 'unix'), null, 'Explicit path to a missing file: not found.');
});
test('windows: tries the PATHEXT extensions', () => {
  assert.equal(whichCommand('node', 'C:\\Windows\\System32;C:\\Program Files\\nodejs', WIN_FILES, 'windows'), 'C:\\Program Files\\nodejs\\node.exe', 'Typing "node" finds node.exe: Windows appends .com, .exe, .bat, .cmd in turn.');
});
test('windows: extension order inside one folder, then folder order', () => {
  assert.equal(whichCommand('build', 'C:\\Tools', WIN_FILES, 'windows'), 'C:\\Tools\\build.exe', '.exe comes before .cmd in the extension list.');
  assert.equal(whichCommand('node', 'C:\\Old;C:\\Program Files\\nodejs', WIN_FILES, 'windows'), 'C:\\Old\\Node.EXE', 'Case-insensitive match, first folder wins, result keeps the original spelling from files.');
});
test('windows: a name that already has an extension, and misses', () => {
  assert.equal(whichCommand('build.cmd', 'C:\\Tools', WIN_FILES, 'windows'), 'C:\\Tools\\build.cmd', 'build.cmd is tried as written.');
  assert.equal(whichCommand('python', 'C:\\Tools;;C:\\Windows', WIN_FILES, 'windows'), null, 'Not found anywhere: the shell says "not recognised". Empty PATH entries must not crash.');
  assert.equal(whichCommand('C:\\Tools\\build.cmd', 'C:\\Windows', WIN_FILES, 'windows'), 'C:\\Tools\\build.cmd', 'A name with a backslash is a path: PATH is skipped.');
});
