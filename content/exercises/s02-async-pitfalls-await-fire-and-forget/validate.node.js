import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fireAndForget } from './fire-and-forget.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('returns immediately with undefined', () => {
  let finished = false;
  const result = fireAndForget(async () => { await wait(20); finished = true; }, () => {});
  assert.equal(result, undefined, 'fireAndForget must not return the promise (that is the "forget" part).');
  assert.equal(finished, false, 'It must not wait for the task.');
});
test('a successful task runs and does not call onError', async () => {
  let ran = false;
  const errors = [];
  fireAndForget(async () => { await wait(2); ran = true; }, (e) => errors.push(e));
  await wait(30);
  assert.equal(ran, true, 'The task should still run.');
  assert.deepEqual(errors, [], 'No error, so onError must not be called.');
});
test('an asynchronous failure goes to onError', async () => {
  const errors = [];
  fireAndForget(async () => { await wait(2); throw new Error('async failure'); }, (e) => errors.push(e.message));
  await wait(30);
  assert.deepEqual(errors, ['async failure'], 'The rejection should reach onError. If you see a stray error from the test runner, a rejection was left unhandled: attach .catch(onError).');
});
test('a synchronous throw goes to onError and does not escape', async () => {
  const errors = [];
  assert.doesNotThrow(() => fireAndForget(() => { throw new Error('sync failure'); }, (e) => errors.push(e.message)), 'A task that throws immediately must not make fireAndForget throw.');
  await wait(10);
  assert.deepEqual(errors, ['sync failure'], 'The synchronous error should also reach onError exactly once.');
});
