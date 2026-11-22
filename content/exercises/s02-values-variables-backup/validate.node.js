import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup } from './backup.js';

test('the backup has the same items', () => {
  assert.deepEqual(makeBackup([1, 2, 3]), [1, 2, 3], 'The backup should contain the same items as the original.');
});
test('the backup is a different array, not a shared link', () => {
  const a = [1, 2];
  const b = makeBackup(a);
  assert.notEqual(b, a, 'You returned the SAME array. Two variables pointing at one array is sharing, not copying. Build a new array.');
});
test('changing the original later does not change the backup', () => {
  const a = ['x'];
  const b = makeBackup(a);
  a.push('y');
  assert.deepEqual(b, ['x'], 'The backup changed when the original changed, so they still share data. Copy with [...list].');
});
