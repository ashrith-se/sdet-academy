import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runSuite } from './runner.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('results keep the input order and report attempts', async () => {
  const tests = [
    { name: 'slow', run: async () => { await delay(25); } },
    { name: 'fast', run: async () => { await delay(1); } },
    { name: 'sync', run: () => {} },
  ];
  assert.deepEqual(await runSuite(tests, { concurrency: 3 }), [
    { name: 'slow', status: 'pass', attempts: 1 },
    { name: 'fast', status: 'pass', attempts: 1 },
    { name: 'sync', status: 'pass', attempts: 1 },
  ], 'Results must follow the order of the input array, whatever the finishing order, each with attempts: 1.');
});
test('never exceeds the concurrency limit but uses it fully', async () => {
  let running = 0;
  let max = 0;
  const make = (name) => ({ name, run: async () => { running++; max = Math.max(max, running); await delay(8); running--; } });
  await runSuite(['a', 'b', 'c', 'd', 'e', 'f'].map(make), { concurrency: 3 });
  assert.equal(max, 3, `At most 3 tests may run at once and the 3 slots should be used. The maximum observed was ${max}.`);
});
test('slots are refilled as soon as a test finishes (no waiting for a batch)', async () => {
  const log = [];
  const t = (name, ms) => ({ name, run: async () => { log.push('start ' + name); await delay(ms); log.push('end ' + name); } });
  await runSuite([t('long', 40), t('short', 2), t('third', 2)], { concurrency: 2 });
  assert.deepEqual(log.slice(0, 4), ['start long', 'start short', 'end short', 'start third'], 'When "short" ends, "third" must start immediately, while "long" is still running. Do not process in fixed batches.');
});
test('retries failing tests and reports the last error', async () => {
  let calls = 0;
  const flaky = { name: 'flaky', run: async () => { calls++; if (calls < 3) throw new Error('attempt ' + calls); } };
  const broken = { name: 'broken', run: async () => { throw new Error('always'); } };
  const stringy = { name: 'stringy', run: () => { throw 'plain text'; } };
  const out = await runSuite([flaky, broken, stringy], { concurrency: 2, retries: 2 });
  assert.deepEqual(out[0], { name: 'flaky', status: 'pass', attempts: 3 }, 'flaky passes on its 3rd attempt (2 retries allowed).');
  assert.deepEqual(out[1], { name: 'broken', status: 'fail', attempts: 3, error: 'always' }, 'broken fails after 3 attempts (1 + 2 retries) with the last error message.');
  assert.deepEqual(out[2], { name: 'stringy', status: 'fail', attempts: 3, error: 'plain text' }, 'A thrown string is reported with String(value), and synchronous throws count as failures.');
});
test('no retries by default and an empty suite', async () => {
  const out = await runSuite([{ name: 'x', run: async () => { throw new Error('once'); } }]);
  assert.equal(out[0].attempts, 1, 'With no retries option there is exactly one attempt.');
  assert.deepEqual(await runSuite([], { concurrency: 2 }), [], 'An empty suite resolves to [].');
});
test('invalid options reject with RangeError before running anything', async () => {
  let ran = false;
  const tests = [{ name: 'x', run: () => { ran = true; } }];
  for (const options of [{ concurrency: 0 }, { concurrency: 1.5 }, { concurrency: '2' }, { retries: -1 }, { retries: 0.5 }]) {
    await assert.rejects(runSuite(tests, options), RangeError, `${JSON.stringify(options)} should reject with a RangeError.`);
  }
  assert.equal(ran, false, 'No test may run when the options are invalid.');
});
