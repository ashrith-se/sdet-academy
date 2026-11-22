import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './extension.js';

test('the extension of holiday-photo.jpg is jpg', () => {
  assert.equal(m.extension, 'jpg', `You wrote "${m.extension}". The extension is the ending after the LAST dot in holiday-photo.jpg, written without the dot.`);
});
