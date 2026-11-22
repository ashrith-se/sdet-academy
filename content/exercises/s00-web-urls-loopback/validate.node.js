import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './loopback.js';

test('localhost is 127.0.0.1', () => {
  assert.equal(m.loopbackAddress, '127.0.0.1', `You wrote "${m.loopbackAddress}". The loopback address, "this computer", is 127.0.0.1.`);
});
