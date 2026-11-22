import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './errortype.js';

test('the error type is ReferenceError', () => {
  assert.equal(m.errorType, 'ReferenceError', `You wrote "${m.errorType}". The type is the word before the colon in the first line: ReferenceError. It means the code used a name that does not exist.`);
});
