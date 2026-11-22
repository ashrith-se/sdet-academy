import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './status.js';

test('2xx is ok', () => {
  assert.equal(m.describeStatus(200), 'ok', '200 means OK.');
  assert.equal(m.describeStatus(201), 'ok', '201 (created) is also a success.');
});
test('4xx is a client error', () => {
  assert.equal(m.describeStatus(404), 'client-error', '404 means the request asked for something that does not exist: the client made a mistake.');
  assert.equal(m.describeStatus(401), 'client-error', '401 means you are not logged in: a client error.');
});
test('5xx is a server error', () => {
  assert.equal(m.describeStatus(500), 'server-error', `500 gave "${m.describeStatus(500)}". A 500 means the server failed, so the group is server-error.`);
  assert.equal(m.describeStatus(503), 'server-error', '503 (service unavailable) is also the server\'s problem.');
});
