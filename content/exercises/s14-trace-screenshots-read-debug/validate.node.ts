import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './diagnose.ts';

test('the failed action is number 10', () => {
  assert.equal(answers.failedStep, 10, 'The action with the FAILED mark is number 10 (the Expect line). You wrote ' + answers.failedStep + '. The click in step 9 worked: the button was found.');
});
test('the report request returned status 500', () => {
  assert.equal(answers.reportStatus, 500, 'The request named "report" shows status 500. You wrote ' + answers.reportStatus + '.');
});
test('the real cause is a server error, not a missing button', () => {
  assert.equal(answers.cause, 'server-error', 'The click worked and the console shows status 500, so the cause is "server-error". You wrote "' + answers.cause + '".');
});
