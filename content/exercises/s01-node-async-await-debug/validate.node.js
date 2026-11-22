import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './health.js';

test('the health page answers with status 200', async () => {
  const status = await m.getHealthStatus(process.env.PRACTICE_URL);
  assert.equal(status, 200, `The function returned ${status}. fetch gives a promise. Without await you read .status from the ticket instead of from the answer.`);
});
