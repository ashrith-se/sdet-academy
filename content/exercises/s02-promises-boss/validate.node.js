import { test } from 'node:test';
import assert from 'node:assert/strict';
import { timeoutAfter, runInSequence } from './toolkit.js';

const delay = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const failAfter = (ms, message) => new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));

test('timeoutAfter passes through a fast result', async () => {
  assert.equal(await timeoutAfter(delay(5, 'fast'), 200), 'fast', 'A promise that settles in time should give its own value.');
});
test('timeoutAfter passes through a fast rejection', async () => {
  await assert.rejects(timeoutAfter(failAfter(5, 'real failure'), 200), /real failure/, 'The original rejection should win when it happens before the timeout.');
});
test('timeoutAfter rejects when too slow', async () => {
  await assert.rejects(timeoutAfter(delay(300, 'slow'), 20), (e) => e instanceof Error && e.message === 'Timed out after 20ms', 'A slow promise should reject with "Timed out after 20ms".');
});
test('timeoutAfter does not leave its timer running', async () => {
  const before = process.getActiveResourcesInfo().filter((r) => r === 'Timeout').length;
  await timeoutAfter(delay(1, 'x'), 5000);
  await delay(5, null);
  const after = process.getActiveResourcesInfo().filter((r) => r === 'Timeout').length;
  assert.ok(after <= before, 'A 5000 ms timer is still pending after the race ended. Call clearTimeout(id) when the race is decided (use .finally).');
});
test('runInSequence returns results in order and runs one at a time', async () => {
  const log = [];
  const task = (name, ms) => () => { log.push('start ' + name); return delay(ms, name).then((v) => { log.push('end ' + name); return v; }); };
  const results = await runInSequence([task('a', 20), task('b', 5), () => 'plain']);
  assert.deepEqual(results, ['a', 'b', 'plain'], 'Results should be in task order, plain values included.');
  assert.deepEqual(log, ['start a', 'end a', 'start b', 'end b'], 'Tasks must run one after another: b may only start after a has ended.');
});
test('runInSequence with no tasks', async () => {
  assert.deepEqual(await runInSequence([]), [], 'No tasks: fulfil with [].');
});
test('runInSequence stops at the first rejection and never starts later tasks', async () => {
  let started = false;
  await assert.rejects(
    runInSequence([() => delay(2, 1), () => failAfter(2, 'task 2 broke'), () => { started = true; return 3; }]),
    /task 2 broke/,
    'The rejection of task 2 should reject the whole sequence.',
  );
  await delay(20, null);
  assert.equal(started, false, 'Task 3 must NOT start after task 2 failed. Only call a task inside the then-step of the previous one.');
});
