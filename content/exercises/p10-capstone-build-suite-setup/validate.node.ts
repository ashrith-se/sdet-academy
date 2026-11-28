import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './shop-setup.ts';

const base = process.env.PRACTICE_URL as string;
const hints: Record<string, string> = {
  previewShipping: 'Shipping is $5.00 when the subtotal is under $50.00. The cart holds 2 x $12.50 = $25.00.',
  previewTotal: 'Total = subtotal + shipping = 25 + 5.',
  emptyAddressStatus: 'An address with no fields is invalid input. The shop answers 422 (validation error).',
  placedStatus: 'A new order was created. The shop answers 201 (created).',
  shownTotal: 'The order read back from the API must show the same total as the checkout page.',
  historyCount: 'One order was placed, so the history holds one order.',
  historyAfterCleanup: 'After the reset the shop is empty again, so the history holds no orders.',
};

test('the answers match what a healthy shop does', async () => {
  const seen: Record<string, number> = await observe(base);
  for (const key of Object.keys(hints)) {
    assert.equal(expected[key], seen[key], key + ': you wrote ' + JSON.stringify(expected[key]) + ' but the shop gave ' + JSON.stringify(seen[key]) + '. ' + hints[key]);
  }
});

test('the robot gives the same answers when it runs twice', async () => {
  const a = await observe(base);
  const b = await observe(base);
  assert.deepEqual(b, a, 'The second run gave other answers. The robot must clean up, so every run starts from the same shop.');
});
