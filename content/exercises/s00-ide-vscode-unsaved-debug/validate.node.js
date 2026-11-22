import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './unsaved.js';

test('save the file before running it', () => {
  assert.equal(m.firstFix, 'save-the-file', `You wrote "${m.firstFix}". The dot on the tab means the change exists only in the editor. node reads the file on disk, so save first (Ctrl+S).`);
});
