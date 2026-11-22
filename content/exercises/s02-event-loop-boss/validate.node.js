import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEmitter } from './emitter.js';

test('listeners run in registration order with the arguments', () => {
  const e = createEmitter();
  const seen = [];
  e.on('ping', (a, b) => seen.push(['one', a, b]));
  e.on('ping', (a) => seen.push(['two', a]));
  assert.equal(e.emit('ping', 1, 2), true, 'emit should return true when somebody was listening.');
  assert.deepEqual(seen, [['one', 1, 2], ['two', 1]], 'Listeners should run in the order they were added, each receiving the emit arguments.');
});
test('emit returns false when nobody listens', () => {
  assert.equal(createEmitter().emit('nothing'), false, 'No listeners: emit returns false (and must not crash).');
});
test('events and emitters are independent', () => {
  const a = createEmitter();
  const b = createEmitter();
  const seen = [];
  a.on('x', () => seen.push('a-x'));
  b.on('x', () => seen.push('b-x'));
  a.emit('y');
  b.emit('x');
  assert.deepEqual(seen, ['b-x'], 'Only the matching emitter and event should fire. Is your listeners store created INSIDE createEmitter?');
});
test('on returns an unsubscribe function and off removes a listener', () => {
  const e = createEmitter();
  const seen = [];
  const l1 = () => seen.push(1);
  const l2 = () => seen.push(2);
  const stop1 = e.on('t', l1);
  e.on('t', l2);
  stop1();
  e.emit('t');
  e.off('t', l2);
  e.emit('t');
  e.off('t', () => {}); // unknown listener: no crash
  assert.deepEqual(seen, [2], 'Unsubscribing l1 and then off(l2) should leave only one call of l2.');
});
test('once fires a single time', () => {
  const e = createEmitter();
  let n = 0;
  e.once('go', () => n++);
  e.emit('go');
  e.emit('go');
  assert.equal(n, 1, 'A once-listener must run only for the first emit.');
});
test('off works on a once listener before it fires', () => {
  const e = createEmitter();
  let n = 0;
  const l = () => n++;
  e.once('go', l);
  e.off('go', l);
  e.emit('go');
  assert.equal(n, 0, 'off(event, original) must also remove a once-registered listener.');
});
test('removing during emit does not skip or break the running emit', () => {
  const e = createEmitter();
  const seen = [];
  const second = () => seen.push('second');
  e.on('r', () => { seen.push('first'); e.off('r', second); });
  e.on('r', second);
  e.on('r', () => seen.push('third'));
  e.emit('r');
  assert.deepEqual(seen, ['first', 'second', 'third'], 'The emit already in progress should still call everyone who was registered when it started (loop over a COPY of the listener list).');
  seen.length = 0;
  e.emit('r');
  assert.deepEqual(seen, ['first', 'third'], 'On the next emit, the removed listener is gone.');
});
test('emitLater delivers in a microtask, after synchronous code', async () => {
  const e = createEmitter();
  const log = [];
  e.on('m', () => log.push('listener'));
  e.emitLater('m');
  log.push('sync');
  assert.deepEqual(log, ['sync'], 'emitLater must not call listeners synchronously.');
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(log, ['sync', 'listener'], 'The listener should run in a microtask, right after the synchronous code (before any timer).');
});
