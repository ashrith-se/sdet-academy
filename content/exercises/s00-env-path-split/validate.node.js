import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitPath } from './splitpath.js';

test('unix PATH uses colons', () => {
  assert.deepEqual(splitPath('/usr/local/bin:/usr/bin:/bin', 'unix'), ['/usr/local/bin', '/usr/bin', '/bin'], 'On macOS/Linux the separator is a colon. Keep the order.');
});
test('windows PATH uses semicolons, not colons', () => {
  assert.deepEqual(splitPath('C:\\Windows;C:\\Program Files\\nodejs', 'windows'), ['C:\\Windows', 'C:\\Program Files\\nodejs'], 'On Windows the separator is a semicolon. A colon is part of the drive letter C:.');
});
test('empty entries are dropped', () => {
  assert.deepEqual(splitPath('/a::/b:', 'unix'), ['/a', '/b'], 'Empty pieces from :: or a trailing colon are not folders.');
  assert.deepEqual(splitPath('', 'windows'), [], 'An empty PATH has no folders.');
});
