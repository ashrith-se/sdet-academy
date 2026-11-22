import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './stars.js';

test('you collected exactly five stars', () => {
  assert.equal(typeof m.stars, 'number', 'stars should be a plain number like 5. If you wrote quote marks around it, it became text. Remove the quotes.');
  assert.equal(m.stars, 5, `You have ${m.stars} star(s) but the goal is 5. Change the number on the YOUR TURN line.`);
});
