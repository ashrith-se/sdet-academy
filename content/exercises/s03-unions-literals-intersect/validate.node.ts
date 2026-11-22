import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stamp, label } from './stamp.ts';
test('stamp adds createdAt and keeps the name', () => {
  assert.deepEqual(stamp({ name: 'run-1' }, 1000), { name: 'run-1', createdAt: 1000 }, 'Result should be { name: "run-1", createdAt: 1000 }.');
});
test('stamp does not mutate its input', () => {
  const n = { name: 'a' };
  stamp(n, 5);
  assert.deepEqual(n, { name: 'a' }, 'The original object must stay unchanged: build a new one.');
});
test('label joins name and time', () => {
  assert.equal(label({ name: 'run-1', createdAt: 1000 }), 'run-1 @ 1000', 'Expected "run-1 @ 1000".');
});
