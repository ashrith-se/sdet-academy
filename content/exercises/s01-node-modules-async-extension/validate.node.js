import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './ext.js';

test('the ending is .json', () => {
  assert.equal(m.ext, '.json', `path.extname("${m.file}") gave "${m.ext}". Change the file name so it ends with .json.`);
});
