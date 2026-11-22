import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finalPrice } from './price.js';

test('defaults: no discount, 20% tax', () => {
  assert.equal(finalPrice(100), 120, 'finalPrice(100) should be 120: no discount (default 0) and 20% tax (default 0.2).');
});
test('discount then tax', () => {
  assert.equal(finalPrice(100, 50), 60, '50% off 100 is 50, plus 20% tax is 60.');
  assert.equal(finalPrice(100, 0, 0), 100, 'A tax rate of 0 must be respected, not replaced by the default. (Defaults only replace undefined.)');
});
test('rounds to two decimals', () => {
  assert.equal(finalPrice(19.99, 10), 21.59, '19.99 * 0.9 * 1.2 = 21.5892 which rounds to 21.59.');
});
test('boundaries are allowed', () => {
  assert.equal(finalPrice(50, 100), 0, '100% off is allowed and gives 0.');
  assert.equal(finalPrice(0), 0, 'A price of 0 is valid (do not treat 0 as missing).');
});
test('invalid price gives null', () => {
  assert.equal(finalPrice(-5), null, 'A negative price is invalid: return null.');
  assert.equal(finalPrice('10'), null, 'A string price is not a number: return null.');
  assert.equal(finalPrice(NaN), null, 'NaN is not a usable price: return null.');
  assert.equal(finalPrice(Infinity), null, 'Infinity is not a usable price: return null.');
});
test('invalid discount gives null', () => {
  assert.equal(finalPrice(100, -1), null, 'A negative discount is invalid.');
  assert.equal(finalPrice(100, 101), null, 'A discount above 100% is invalid.');
  assert.equal(finalPrice(100, null), null, 'null is not a number between 0 and 100: return null.');
});
test('explicit undefined falls back to defaults', () => {
  assert.equal(finalPrice(100, undefined, 0), 100, 'Passing undefined explicitly still triggers the default discount of 0.');
});
