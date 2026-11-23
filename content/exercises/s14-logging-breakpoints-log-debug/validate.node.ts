import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartTotal } from './total.ts';

test('three items add up to 60', () => {
  assert.equal(cartTotal([10, 20, 30]), 60, 'Expected 60. The log should show totals 10, 30 and 60. Does each step ADD the price to the total?');
});
test('one item gives that item price', () => {
  assert.equal(cartTotal([5]), 5, 'One item of 5 should give a total of 5.');
});
test('an empty cart gives 0', () => {
  assert.equal(cartTotal([]), 0, 'An empty cart should give 0. Start the total at 0.');
});
