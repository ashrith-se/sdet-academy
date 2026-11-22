import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './evidence.js';

test('the server sent the right price, so the page code is wrong', () => {
  assert.equal(m.bugIsIn, 'frontend', `You wrote "${m.bugIsIn}". The Network tab shows the server answered 12.5, which is right. The page then shows 0, so the mistake is in the code running in the browser: the frontend.`);
});
