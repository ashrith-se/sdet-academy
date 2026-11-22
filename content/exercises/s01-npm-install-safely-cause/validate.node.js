import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './cause.js';

test('a timeout is a network problem', () => {
  assert.equal(m.cause, 'network', `You wrote "${m.cause}". ETIMEDOUT and "proxy" are about the network connection: the computer could not reach the package server in time.`);
});
