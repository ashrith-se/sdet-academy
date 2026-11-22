import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once, makeStepLogger } from './utilities.js';

test('once runs the function a single time', () => {
  let calls = 0;
  const init = once(() => { calls++; return 'ready'; });
  assert.equal(init(), 'ready', 'The first call should return the function\'s result.');
  assert.equal(init(), 'ready', 'Later calls should return the SAME first result.');
  assert.equal(calls, 1, 'The wrapped function must run only once, but it ran ' + calls + ' times.');
});
test('once passes the arguments of the first call', () => {
  const add = once((a, b) => a + b);
  assert.equal(add(2, 3), 5, 'Arguments should be passed through to the function.');
  assert.equal(add(10, 10), 5, 'The second call must return the cached first result (5), not recompute.');
});
test('once still guards a function that returns undefined', () => {
  let calls = 0;
  const f = once(() => { calls++; });
  f(); f();
  assert.equal(calls, 1, 'Track "has it run" with a boolean. Checking `result === undefined` re-runs functions that return nothing.');
});
test('logger records steps in order', () => {
  const l = makeStepLogger();
  l.log('open');
  l.log('click');
  assert.deepEqual(l.entries(), ['open', 'click'], 'entries() should list messages in the order they were logged.');
});
test('entries returns a copy that cannot damage the logger', () => {
  const l = makeStepLogger();
  l.log('a');
  const e = l.entries();
  e.push('hacked');
  assert.deepEqual(l.entries(), ['a'], 'entries() handed out the internal array. Return a copy: [...steps].');
});
test('clear empties the log and loggers are independent', () => {
  const a = makeStepLogger();
  const b = makeStepLogger();
  a.log('x'); b.log('y');
  a.clear();
  assert.deepEqual(a.entries(), [], 'clear() should empty the log.');
  assert.deepEqual(b.entries(), ['y'], 'Loggers must not share steps. Is `steps` created INSIDE makeStepLogger?');
});
