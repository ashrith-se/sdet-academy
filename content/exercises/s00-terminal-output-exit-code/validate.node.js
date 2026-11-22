import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './exitcode.js';

test('exit code 0 means success', () => {
  assert.equal(m.successCode, 0, `You wrote ${m.successCode}. Zero means success. Any other number, such as 1, means the program reported a problem.`);
});
