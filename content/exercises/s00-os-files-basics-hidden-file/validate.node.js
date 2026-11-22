import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './hidden.js';

test('the hidden file is the one that starts with a dot', () => {
  assert.equal(m.hiddenFile, '.env', `You chose "${m.hiddenFile}". A hidden file name STARTS with a dot. Which of README.md, notes.txt and .env does that?`);
});
