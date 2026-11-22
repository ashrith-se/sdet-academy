import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './restaurant.js';

test('the kitchen is the backend', () => {
  assert.equal(m.restaurant.kitchen, 'backend', `You wrote "${m.restaurant.kitchen}". The kitchen is hidden from the customer and does the real work on the server. That is the backend.`);
});
