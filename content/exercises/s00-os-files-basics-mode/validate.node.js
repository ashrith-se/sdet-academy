import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMode } from './mode.js';

test('full permissions for owner, read-only for the rest', () => {
  assert.deepEqual(parseMode('rwxr--r--'), {
    owner: { read: true, write: true, execute: true },
    group: { read: true, write: false, execute: false },
    others: { read: true, write: false, execute: false },
  }, 'Each group of three letters becomes {read, write, execute}. A dash means false.');
});
test('a typical private file', () => {
  const m = parseMode('rw-------');
  assert.equal(m.owner.write, true, 'The owner may write (w in position 2).');
  assert.equal(m.group.read, false, 'Group got three dashes, so no read.');
  assert.equal(m.others.execute, false, 'Others got three dashes, so no execute.');
});
test('execute bit is detected in any group', () => {
  assert.equal(parseMode('---r-x---').group.execute, true, 'The group part is "r-x": it CAN execute.');
  assert.equal(parseMode('---r-x---').owner.read, false, 'The owner part is "---".');
});
test('wrong length throws an Error', () => {
  assert.throws(() => parseMode('rwx'), Error, 'Only 9-character strings are valid modes. Throw an Error otherwise.');
  assert.throws(() => parseMode('-rwxr-xr-x'), Error, 'Ten characters include the file-type character. A mode is exactly 9.');
});
