import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseConflicts } from './conflicts.js';

test('one conflict block', () => {
  const text = 'color=red\n<<<<<<< HEAD\ntitle=Welcome\n=======\ntitle=Hello\n>>>>>>> feature/greeting\nfooter=thanks';
  assert.deepEqual(parseConflicts(text), [{ oursLabel: 'HEAD', ours: 'title=Welcome', theirsLabel: 'feature/greeting', theirs: 'title=Hello' }], 'Our side is between <<<<<<< HEAD and =======; their side between ======= and >>>>>>> name.');
});
test('no conflicts', () => {
  assert.deepEqual(parseConflicts('a=1\nb=2\n'), [], 'A normal file has no blocks: return an empty array.');
});
test('two blocks and multi-line sides', () => {
  const text = ['x', '<<<<<<< HEAD', 'a1', 'a2', '=======', 'b1', '>>>>>>> topic', 'mid', '<<<<<<< HEAD', 'c', '=======', 'd1', 'd2', '>>>>>>> topic', 'end'].join('\n');
  assert.deepEqual(parseConflicts(text), [
    { oursLabel: 'HEAD', ours: 'a1\na2', theirsLabel: 'topic', theirs: 'b1' },
    { oursLabel: 'HEAD', ours: 'c', theirsLabel: 'topic', theirs: 'd1\nd2' },
  ], 'Join the lines of each side with a newline, and keep the blocks in file order.');
});
test('an empty side (one branch deleted the lines)', () => {
  const text = '<<<<<<< HEAD\n=======\nnew line\n>>>>>>> other';
  assert.deepEqual(parseConflicts(text), [{ oursLabel: 'HEAD', ours: '', theirsLabel: 'other', theirs: 'new line' }], 'An empty side must give an empty string, not undefined.');
});
