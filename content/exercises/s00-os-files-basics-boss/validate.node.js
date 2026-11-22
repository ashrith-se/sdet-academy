import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanListing } from './listing.js';

const LIST = [
  'total 40',
  'drwxr-xr-x  5 sam staff  160 Jan  2 10:42 .',
  'drwxr-xr-x 12 sam staff  384 Jan  2 10:40 ..',
  'drwxr-xr-x  3 sam staff   96 Jan  2 10:42 .git',
  '-rw-r--r--  1 sam staff   12 Jan  2 10:42 .gitignore',
  '-rwxr-xr-x  1 sam staff  120 Jan  2 10:42 build.sh',
  '-rw-r--r--  1 sam staff   40 Jan  2 10:42 my notes.txt',
  'drwxr-xr-x  2 sam staff   64 Jan  2 10:42 src',
  '-rwx------  1 sam staff  500 Jan  2 10:42 deploy tool',
];
test('finds hidden entries but not . and ..', () => {
  assert.deepEqual(scanListing(LIST).hidden, ['.git', '.gitignore'], 'Hidden = names starting with a dot, except the special entries "." (this folder) and ".." (parent). Sorted alphabetically.');
});
test('finds executable regular files, not folders', () => {
  assert.deepEqual(scanListing(LIST).executables, ['build.sh', 'deploy tool'], 'Executable = a regular file (type "-") with an x somewhere in its mode. Folders show x so you can enter them, but they are not programs. File names may contain spaces.');
});
test('ignores noise lines and handles an empty listing', () => {
  assert.deepEqual(scanListing(['total 0']), { hidden: [], executables: [] }, 'A listing with only "total 0" has nothing to report.');
  assert.deepEqual(scanListing([]), { hidden: [], executables: [] }, 'An empty list gives two empty arrays.');
});
test('a hidden executable is reported in both lists', () => {
  const r = scanListing(['-rwxr-xr-x  1 a b  1 Feb  3 09:00 .hook.sh']);
  assert.deepEqual(r.hidden, ['.hook.sh'], 'Hidden because of the leading dot.');
  assert.deepEqual(r.executables, ['.hook.sh'], 'Executable because of the x bits. A file can be both.');
});
