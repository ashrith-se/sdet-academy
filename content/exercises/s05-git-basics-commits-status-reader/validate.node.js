import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readStatus } from './status.js';

test('the four basic situations', () => {
  assert.deepEqual(
    readStatus(' M app.js\nM  login.js\n?? notes.txt\nMM both.js'),
    { staged: ['both.js', 'login.js'], unstaged: ['app.js', 'both.js'], untracked: ['notes.txt'] },
    'Line format is XY<space>path. X = staging area, Y = working tree, ?? = untracked. MM means both staged and modified again.',
  );
});
test('new, deleted and untracked files', () => {
  assert.deepEqual(
    readStatus('A  new.js\nD  old.js\n D gone.js\n?? a.log'),
    { staged: ['new.js', 'old.js'], unstaged: ['gone.js'], untracked: ['a.log'] },
    'A and D in the FIRST column are staged changes; D in the SECOND column is an unstaged deletion.',
  );
});
test('a clean repository prints nothing', () => {
  assert.deepEqual(readStatus(''), { staged: [], unstaged: [], untracked: [] }, 'Empty text means three empty lists.');
});
test('paths with spaces and the leading space of the line are preserved', () => {
  assert.deepEqual(
    readStatus(' M my notes.txt\n?? sub/dir/file.js'),
    { staged: [], unstaged: ['my notes.txt'], untracked: ['sub/dir/file.js'] },
    'The path is everything after the first three characters; do not trim the line before reading the two status letters.',
  );
});
