import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Checkout } from './checkout.js';

const fakePricing = { priceOf: (item) => ({ pen: 2, book: 10 })[item] ?? 0 };
const fakeLogger = () => { const lines = []; return { lines, log: (m) => lines.push(m) }; };

test('total sums the prices from the injected pricing helper', () => {
  const c = new Checkout(fakePricing, fakeLogger());
  assert.equal(c.total(['pen', 'book', 'pen']), 14, 'Expected 2 + 10 + 2 = 14, using pricing.priceOf for each item.');
  assert.equal(c.total([]), 0, 'No items: 0.');
});
test('it logs through the injected logger', () => {
  const logger = fakeLogger();
  const c = new Checkout(fakePricing, logger);
  c.total(['book']);
  assert.deepEqual(logger.lines, ['total: 10'], 'Expected exactly one log line "total: 10".');
});
test('count tracks the calls', () => {
  const c = new Checkout(fakePricing, fakeLogger());
  assert.equal(c.count, 0, 'count starts at 0.');
  c.total(['pen']);
  c.total(['pen']);
  assert.equal(c.count, 2, 'count should be 2 after two total() calls.');
});
test('different checkouts use their own helpers', () => {
  const l1 = fakeLogger();
  const l2 = fakeLogger();
  new Checkout(fakePricing, l1).total(['pen']);
  new Checkout({ priceOf: () => 100 }, l2).total(['pen']);
  assert.deepEqual([l1.lines, l2.lines], [['total: 2'], ['total: 100']], 'Each Checkout must use the helpers it was given, not shared globals.');
});
