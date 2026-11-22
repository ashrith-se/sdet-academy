import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './read.js';

test('the second e-mail is b@example.test', () => {
  assert.equal(m.secondEmail, 'b@example.test', `You got "${m.secondEmail}". Lists count from 0, so the second item is [1].`);
});
