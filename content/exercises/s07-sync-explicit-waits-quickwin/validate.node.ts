import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './explicit-names.ts';
test("waitForAnAddress is correct", () => {
  assert.match(String(answers.waitForAnAddress), /^waitForURL$/, "The method is waitForURL (capital U, R and L).");
});
test("waitForAServerReply is correct", () => {
  assert.match(String(answers.waitForAServerReply), /^waitForResponse$/, "waitForAServerReply should be waitForResponse.");
});
test("waitUntilAnElementIsGone is correct", () => {
  assert.match(String(answers.waitUntilAnElementIsGone), /^hidden$/, "The state is hidden, as in locator.waitFor({ state: 'hidden' }).");
});
test("pageHtmlIsReady is correct", () => {
  assert.match(String(answers.pageHtmlIsReady), /^domcontentloaded$/, "The load state is domcontentloaded (all small letters).");
});
