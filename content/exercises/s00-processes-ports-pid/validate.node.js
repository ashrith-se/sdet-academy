import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './pid.js';

test('the PID is the last column, not the port', () => {
  assert.notEqual(m.pid, 4320, '4320 is the PORT (the number after the colon). The PID is the last column of the line.');
  assert.equal(m.pid, 12345, `You wrote ${m.pid}. The PID is the last number on the line: 12345.`);
});
