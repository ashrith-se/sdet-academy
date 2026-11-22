import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promisify } from './promisify.js';

function add(a, b, cb) { setTimeout(() => cb(null, a + b), 2); }
function broken(cb) { setTimeout(() => cb(new Error('disk on fire')), 2); }

test('the wrapper returns a promise that fulfils with the result', async () => {
  const addP = promisify(add);
  const p = addP(2, 3);
  assert.ok(p instanceof Promise, 'The wrapped function must return a Promise.');
  assert.equal(await p, 5, 'Arguments should be forwarded and the result delivered: 2 + 3 = 5.');
});
test('errors become rejections', async () => {
  await assert.rejects(promisify(broken)(), /disk on fire/, 'When the callback gets an error, reject with it.');
});
test('works with no arguments and a falsy result', async () => {
  const zero = promisify((cb) => setTimeout(() => cb(null, 0), 1));
  assert.equal(await zero(), 0, 'A result of 0 is a valid success. Check the ERROR argument, not the result.');
});
