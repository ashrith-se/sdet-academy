import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './wait-names.ts';
test("fixedPauseMethod is correct", () => {
  assert.match(String(answers.fixedPauseMethod), /^waitForTimeout$/, "The fixed pause is page.waitForTimeout. There is no sleep method.");
});
test("checksBeforeAnAction is correct", () => {
  assert.match(String(answers.checksBeforeAnAction), /^actionability$/, "The checks before an action are called actionability checks.");
});
test("defaultExpectTimeoutMs is correct", () => {
  assert.match(String(answers.defaultExpectTimeoutMs), /^5000$/, "The default expect timeout is 5000 milliseconds.");
});
test("academyTestTimeoutMs is correct", () => {
  assert.match(String(answers.academyTestTimeoutMs), /^20000$/, "A whole test in this academy may take 20 seconds, which is 20000 milliseconds.");
});
