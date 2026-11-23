import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './retry-names.ts';
test("keepGoingAfterAFailure is correct", () => {
  assert.match(String(answers.keepGoingAfterAFailure), /^expect\.soft$/, "keepGoingAfterAFailure should be expect.soft.");
});
test("retryAFunctionUntilItReturnsTheRightValue is correct", () => {
  assert.match(String(answers.retryAFunctionUntilItReturnsTheRightValue), /^expect\.poll$/, "It should be expect.poll.");
});
test("defaultExpectWaitMs is correct", () => {
  assert.match(String(answers.defaultExpectWaitMs), /^5000$/, "The default is 5 seconds, which is 5000 milliseconds.");
});
test("retryABlockOfSteps is correct", () => {
  assert.match(String(answers.retryABlockOfSteps), /^toPass$/, "retryABlockOfSteps should be toPass.");
});
