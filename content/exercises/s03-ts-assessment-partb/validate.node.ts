import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOrder, parseOrders, totalUnits } from './orders.ts';
const o1 = { id: 'A1', status: 'paid', lines: [{ sku: 'mug', qty: 2 }, { sku: 'pen', qty: 1 }] };
const o2 = { id: 'A2', status: 'new', lines: [] };
const o3 = { id: 'A3', status: 'shipped', lines: [{ sku: 'book', qty: 4 }] };
test('isOrder accepts good orders and rejects bad ones', () => {
  assert.equal(isOrder(o1), true, 'A complete order is valid.');
  assert.equal(isOrder(o2), true, 'An order with no lines is valid.');
  for (const bad of [null, 'x', {}, { ...o1, status: 'cancelled' }, { ...o1, id: 7 }, { ...o1, lines: 'none' }, { ...o1, lines: [{ sku: 'mug', qty: 0 }] }, { ...o1, lines: [{ sku: 'mug', qty: 1.5 }] }, { ...o1, lines: [{ sku: 5, qty: 1 }] }]) {
    assert.equal(isOrder(bad), false, `${JSON.stringify(bad)} is not a valid order.`);
  }
});
test('parseOrders returns typed orders or an error', () => {
  assert.deepEqual(parseOrders([o1, o2]), { ok: true, orders: [o1, o2] }, 'Valid orders come back as { ok: true, orders }.');
  assert.deepEqual(parseOrders([]), { ok: true, orders: [] }, 'An empty array is a valid (empty) result.');
  assert.deepEqual(parseOrders({}), { ok: false, error: 'expected an array' }, 'Not an array.');
  assert.deepEqual(parseOrders([o1, { id: 'bad' }, o3]), { ok: false, error: 'order 1 is invalid' }, 'Report the index of the first invalid order.');
});
test('totalUnits sums quantities, optionally by status', () => {
  assert.equal(totalUnits([o1, o2, o3]), 7, '2 + 1 + 0 + 4 = 7 units.');
  assert.equal(totalUnits([o1, o2, o3], 'paid'), 3, 'Only the paid order: 3 units.');
  assert.equal(totalUnits([], 'new'), 0, 'No orders, no units.');
});
