import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './listen.js';

test('the server listens on the loopback address only', () => {
  assert.ok(['127.0.0.1', 'localhost', '::1'].includes(m.listenHost), `The host is "${m.listenHost}". Use the loopback address 127.0.0.1 (also called localhost) so only this computer can connect.`);
});
test('the port stays 4320', () => {
  assert.equal(m.listenPort, 4320, 'Leave the port as 4320.');
});
