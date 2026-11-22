import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './port.js';

test('the practice app port is 4320', () => {
  assert.equal(typeof m.port, 'number', 'port must be a plain number without quote marks.');
  assert.equal(m.port, 4320, `You wrote ${m.port}. The practice app is at 127.0.0.1:4320, so the port is the number after the colon: 4320.`);
});
