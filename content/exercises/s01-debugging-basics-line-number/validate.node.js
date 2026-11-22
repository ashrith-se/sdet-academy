import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './line.js';

test('the crash happened on line 7', () => {
  assert.equal(m.brokenLine, 7, `You wrote ${m.brokenLine}. In app.js:7:15 the first number after the file name is the line (7) and the second is the column (15).`);
});
