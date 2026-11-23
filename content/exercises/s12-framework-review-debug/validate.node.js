import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newShippingCost } from './refactor.js';

function oldShippingCost(total) {
  if (total >= 50) return 0;
  if (total >= 20) return 3;
  return 5;
}

test('the new function matches the old one in the middle of each band', () => {
  for (const total of [0, 5, 35, 80]) {
    assert.equal(newShippingCost(total), oldShippingCost(total), `For a total of ${total} the new code must give the same cost as the old code.`);
  }
});

test('the new function matches the old one at every limit', () => {
  for (const total of [19.99, 20, 20.01, 49.99, 50, 50.01]) {
    assert.equal(
      newShippingCost(total),
      oldShippingCost(total),
      `A total of exactly ${total} gives a different cost. Limits are where refactors break: check >= against >.`,
    );
  }
});
