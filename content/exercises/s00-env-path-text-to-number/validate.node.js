import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './port.js';

test('port is a real number', () => {
  assert.equal(typeof m.port, 'number', `port is still ${typeof m.port}. Environment variables are text. Wrap env.PORT in Number( ) to get a number.`);
});
test('port is 4320', () => {
  assert.equal(m.port, 4320, 'After Number(env.PORT) the value should be 4320.');
});
