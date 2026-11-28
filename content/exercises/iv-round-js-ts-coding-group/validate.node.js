import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countByStatus } from './order-helpers.js';
test('two paid orders and one shipped order give paid 2 and shipped 1', () => {
    const orders = [
        { id: 'A-1', status: 'paid' },
        { id: 'A-2', status: 'shipped' },
        { id: 'A-3', status: 'paid' },
    ];
    assert.deepEqual(countByStatus(orders), { paid: 2, shipped: 1 }, 'Expected { paid: 2, shipped: 1 }. Each order should add 1 to the count of its own status. Did you add 1, or did you set the count to a fixed number?');
});
test('an empty list gives an empty object', () => {
    assert.deepEqual(countByStatus([]), {}, 'With no orders there is nothing to count, so the answer is {}.');
});
test('a status that appears once is counted as 1', () => {
    assert.deepEqual(countByStatus([{ id: 'B-1', status: 'refunded' }]), { refunded: 1 }, 'A new status must start at 0 and then get +1, so one order gives 1.');
});
test('many orders of one status are all counted', () => {
    const orders = Array.from({ length: 7 }, (_, i) => ({ id: `C-${i}`, status: 'paid' }));
    assert.deepEqual(countByStatus(orders), { paid: 7 }, 'Seven paid orders must give paid: 7. The count must keep growing for the same status.');
});
test('the input list is not changed', () => {
    const orders = [{ id: 'D-1', status: 'paid' }];
    countByStatus(orders);
    assert.deepEqual(orders, [{ id: 'D-1', status: 'paid' }], 'A helper that only counts must not change the list it was given.');
});
