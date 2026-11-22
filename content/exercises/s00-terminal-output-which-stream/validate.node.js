import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './streams.js';

test('errors travel on stderr', () => {
  assert.equal(m.errorMessagesGoTo, 'stderr', `You wrote "${m.errorMessagesGoTo}". Normal results use stdout. Errors use stderr (standard error).`);
});
