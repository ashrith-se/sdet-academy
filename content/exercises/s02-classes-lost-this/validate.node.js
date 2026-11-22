import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Clicker, makeButton } from './clicker.js';

test('the handler works when detached from the button', () => {
  const clicker = new Clicker();
  const { onClick } = makeButton(clicker);
  onClick();
  onClick();
  assert.equal(clicker.count, 2, 'Two clicks should give count 2. A TypeError about `count` of undefined means `this` was lost when the method was detached. Call it ON the clicker: () => clicker.click().');
});
test('the handler returns the new count and buttons are independent', () => {
  const a = new Clicker();
  const b = new Clicker();
  const { onClick: clickA } = makeButton(a);
  const { onClick: clickB } = makeButton(b);
  assert.equal(clickA(), 1, 'The handler should return the new count.');
  clickA();
  assert.deepEqual([a.count, b.count], [2, 0], 'Each button controls its own clicker.');
  assert.equal(clickB(), 1, 'b starts from 0.');
});
