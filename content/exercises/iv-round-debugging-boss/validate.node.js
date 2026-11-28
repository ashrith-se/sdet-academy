import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCartTotal, waitForReady, namesOf } from './review-round.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const items = [{ price: 1250, qty: 2 }, { price: 500, qty: 1 }];

test('helper 1: a correct total passes', () => {
  assert.doesNotThrow(() => checkCartTotal({ items, total: () => 3000 }), 'The correct total is 1250 x 2 + 500 = 3000. A correct cart must pass.');
});

test('helper 1: a wrong total that is still above zero fails', () => {
  assert.throws(() => checkCartTotal({ items, total: () => 2999 }), 'A total of 2999 is wrong by one cent. The weak check "above zero" lets it pass. Compare with the sum of price x qty.');
  assert.throws(() => checkCartTotal({ items, total: () => 3500 }), 'A total of 3500 is wrong. Compare with the sum, not with zero.');
});

test('helper 1: the wanted total is worked out from the items', () => {
  const other = [{ price: 100, qty: 3 }];
  assert.doesNotThrow(() => checkCartTotal({ items: other, total: () => 300 }), 'For 100 x 3 the correct total is 300. Do not write a fixed number.');
  assert.throws(() => checkCartTotal({ items: other, total: () => 3000 }), 'For 100 x 3 the total 3000 is wrong.');
});

test('helper 2: a quick job is handled quickly', async () => {
  const job = { ready: false };
  setTimeout(() => (job.ready = true), 60);
  const started = Date.now();
  await waitForReady(job);
  const took = Date.now() - started;
  assert.ok(took < 250, 'The job was ready after 60 ms but waitForReady took ' + took + ' ms. A fixed sleep wastes time. Wait until job.ready is true.');
});

test('helper 2: a slow job is still waited for', async () => {
  const job = { ready: false };
  setTimeout(() => (job.ready = true), 900);
  await waitForReady(job);
  assert.equal(job.ready, true, 'The job needs 900 ms. A short fixed sleep checks too early.');
});

test('helper 2: a job that is never ready makes the helper fail', async () => {
  const started = Date.now();
  await assert.rejects(waitForReady({ ready: false }, 400), /Gave up waiting/, 'A job that never gets ready must make the helper fail with "Gave up waiting". The function waitUntil does that for you.');
  assert.ok(Date.now() - started >= 350, 'The helper must wait up to the timeout (400 ms) before it gives up.');
});

test('helper 3: the names are returned', async () => {
  const api = { listProducts: async () => { await sleep(10); return [{ name: 'Mug' }, { name: 'Poster' }]; } };
  const names = await namesOf(api);
  assert.deepEqual(names, ['Mug', 'Poster'], 'Expected ["Mug","Poster"]. If you see "map is not a function", a Promise was used before its answer arrived.');
});
