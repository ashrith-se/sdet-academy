import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstOnPath } from './firstonpath.js';

const FILES = ['/usr/bin/node', '/opt/node24/bin/node', '/usr/bin/git'];
test('the first folder in PATH wins', () => {
  assert.equal(firstOnPath('node', ['/opt/node24/bin', '/usr/bin'], FILES), '/opt/node24/bin/node', 'The shell searches folders in PATH order and stops at the first hit. Your loop must not walk backwards.');
});
test('later folders are used when earlier ones lack the command', () => {
  assert.equal(firstOnPath('git', ['/opt/node24/bin', '/usr/bin'], FILES), '/usr/bin/git', 'git exists only in /usr/bin, so that is the answer.');
});
test('missing commands give null: that is "command not found"', () => {
  assert.equal(firstOnPath('python', ['/opt/node24/bin', '/usr/bin'], FILES), null, 'Nothing found means the shell prints "command not found".');
});
test('the dirs array is not modified', () => {
  const dirs = ['/opt/node24/bin', '/usr/bin'];
  firstOnPath('node', dirs, FILES);
  assert.deepEqual(dirs, ['/opt/node24/bin', '/usr/bin'], 'A lookup helper must never change its inputs. reverse() sorts the array IN PLACE.');
});
