import { test } from 'node:test';
import assert from 'node:assert/strict';
import { events, loadPrices, loadPricesSequentially } from './parallel.js';

test('loadPrices returns prices in input order even though later ids finish first', async () => {
  events.length = 0;
  assert.deepEqual(await loadPrices([1, 2, 3]), [10, 20, 30], 'Promise.all keeps the input order. Id 3 finishes first, but its price must stay last.');
});
test('loadPrices starts all lookups before any finishes', async () => {
  events.length = 0;
  await loadPrices([1, 2, 3]);
  assert.deepEqual(events.slice(0, 3), ['start 1', 'start 2', 'start 3'], 'All three lookups must START before the first one ends. If you await inside a loop, they run one at a time.');
});
test('loadPricesSequentially starts the next only after the previous ends', async () => {
  events.length = 0;
  assert.deepEqual(await loadPricesSequentially([1, 2]), [10, 20], 'Prices should come back in order.');
  assert.deepEqual(events, ['start 1', 'end 1', 'start 2', 'end 2'], 'Sequential means: start 1, end 1, THEN start 2, end 2.');
});
test('empty input gives an empty list', async () => {
  assert.deepEqual(await loadPrices([]), [], 'No ids, no prices.');
  assert.deepEqual(await loadPricesSequentially([]), [], 'No ids, no prices.');
});
