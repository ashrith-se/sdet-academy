import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQueue } from './queue.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('tasks run one at a time in order', async () => {
  const q = createQueue();
  const log = [];
  const task = (name, ms) => async () => { log.push('start ' + name); await delay(ms, 0); log.push('end ' + name); return name; };
  const results = await Promise.all([q.add(task('a', 20)), q.add(task('b', 1)), q.add(task('c', 5))]);
  assert.deepEqual(results, ['a', 'b', 'c'], 'Each add() should resolve with its own task result.');
  assert.deepEqual(log, ['start a', 'end a', 'start b', 'end b', 'start c', 'end c'], 'Tasks overlapped or ran out of order. A task may only start after the previous one ended.');
});
test('a failing task rejects its own promise but does not block the queue', async () => {
  const q = createQueue();
  const bad = q.add(async () => { throw new Error('task failed'); });
  const good = q.add(async () => 'still runs');
  await assert.rejects(bad, /task failed/, 'The failing task should reject its own promise.');
  assert.equal(await good, 'still runs', 'The next task must still run after a failure. Make the tail promise swallow errors: result.catch(() => {}).');
});
test('a task added later, after the queue went idle, still runs', async () => {
  const q = createQueue();
  assert.equal(await q.add(async () => 1), 1, 'First task.');
  await delay(10, null);
  assert.equal(await q.add(async () => 2), 2, 'A later task runs as well.');
});
test('synchronous throws in a task become rejections', async () => {
  const q = createQueue();
  await assert.rejects(q.add(() => { throw new Error('sync boom'); }), /sync boom/, 'A task that throws immediately should reject its promise, not crash add().');
});
