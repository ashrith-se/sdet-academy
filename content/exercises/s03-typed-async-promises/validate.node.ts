import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceLabel, firstPrice, sleep, withTimeout } from './promises.ts';
test('priceLabel awaits the price', async () => {
  assert.equal(await priceLabel(2), '$5.00', 'getPrice(2) is 5, formatted as "$5.00". Did you await getPrice?');
});
test('firstPrice returns the first price', async () => {
  assert.equal(await firstPrice([4, 2]), 10, 'The first price is getPrice(4) = 10.');
  assert.equal(await firstPrice([]), 0, 'An empty list gives 0.');
});
test('sleep really waits', async () => {
  const start = Date.now();
  await sleep(60);
  assert.ok(Date.now() - start >= 50, 'sleep(60) should take about 60 ms.');
});
test('withTimeout passes results through', async () => {
  assert.equal(await withTimeout(Promise.resolve(5), 100), 5, 'A fast promise resolves with its own value.');
  await assert.rejects(withTimeout(Promise.reject(new Error('boom')), 100), { message: 'boom' }, 'A fast rejection keeps its own error.');
});
test('withTimeout rejects slow promises', async () => {
  await assert.rejects(withTimeout(sleep(300).then(() => 1), 30), { message: 'timeout' }, 'A promise slower than the limit should reject with Error("timeout").');
});
