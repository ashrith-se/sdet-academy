import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './move-names.ts';
test("dragOneThingOntoAnother is correct", () => {
  assert.match(String(answers.dragOneThingOntoAnother), /^dragTo$/, "dragOneThingOntoAnother should be dragTo.");
});
test("changeWindowSize is correct", () => {
  assert.match(String(answers.changeWindowSize), /^setViewportSize$/, "There is no resize method. The method is setViewportSize (capital V and capital S).");
});
test("scrollAnElementIntoView is correct", () => {
  assert.match(String(answers.scrollAnElementIntoView), /^scrollIntoViewIfNeeded$/, "scrollAnElementIntoView should be scrollIntoViewIfNeeded.");
});
test("runCodeInsideThePage is correct", () => {
  assert.match(String(answers.runCodeInsideThePage), /^evaluate$/, "runCodeInsideThePage should be evaluate.");
});
