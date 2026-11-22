import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './visit.js';

test('the visit finds the page (status 200)', async () => {
  const status = await m.visit(process.env.PRACTICE_URL);
  assert.equal(status, 200, `The server answered ${status} for "${m.PAGE}". 404 means "not found": the address is wrong. Try the page /login.html.`);
});
