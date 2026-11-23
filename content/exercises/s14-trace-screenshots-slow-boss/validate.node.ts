import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './slowcase.ts';

test('the cause is a slow response', () => {
  assert.equal(answer.cause, 'slow-response', 'There is no console error and the report request has no status. The spinner is still shown. The page was waiting: the cause is "slow-response". You wrote "' + answer.cause + '".');
});
test('the next step is to measure, not to guess a new timeout', () => {
  assert.equal(answer.nextStep, 'measure-response-time', 'First find out how long the response really takes and what the requirement says. A random big timeout hides the problem. You wrote "' + answer.nextStep + '".');
});
