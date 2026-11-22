import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runAll } from './runner.ts';
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
test('passing, failing and throwing tests are reported in order', async () => {
  const order: string[] = [];
  const report = await runAll([
    { name: 'ok', run: async () => { order.push('ok'); } },
    { name: 'bad', run: async () => { order.push('bad'); throw new Error('boom'); } },
    { name: 'plain', run: async () => { order.push('plain'); throw 'text'; } },
    { name: 'sync', run: () => { throw new Error('sync boom'); } },
  ], 500);
  assert.deepEqual(report.results, [
    { name: 'ok', status: 'passed' },
    { name: 'bad', status: 'failed', error: 'boom' },
    { name: 'plain', status: 'failed', error: 'text' },
    { name: 'sync', status: 'failed', error: 'sync boom' },
  ], 'Each outcome has the test name, a status and (for failures) the error text. A synchronous throw is also a failure.');
  assert.deepEqual(order, ['ok', 'bad', 'plain'], 'Tests run one after another.');
  assert.deepEqual([report.passed, report.failed, report.timedOut], [1, 3, 0], 'Counts must match the results.');
});
test('a slow test is a timeout and the runner moves on', async () => {
  const start = Date.now();
  const report = await runAll([
    { name: 'slow', run: () => wait(400) },
    { name: 'fast', run: async () => {} },
  ], 40);
  assert.deepEqual(report.results, [{ name: 'slow', status: 'timeout' }, { name: 'fast', status: 'passed' }], 'slow times out, fast passes.');
  assert.deepEqual([report.passed, report.failed, report.timedOut], [1, 0, 1], 'Counts: 1 passed, 0 failed, 1 timed out.');
  assert.ok(Date.now() - start < 300, 'The runner must not wait for the slow test to finish.');
});
test('an empty run gives an empty report', async () => {
  assert.deepEqual(await runAll([], 10), { results: [], passed: 0, failed: 0, timedOut: 0 }, 'No tests, empty report.');
});
