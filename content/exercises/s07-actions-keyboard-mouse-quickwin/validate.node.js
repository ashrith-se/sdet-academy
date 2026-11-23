import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './input-names.js';
test("showAHoverTip is correct", () => {
  assert.match(String(answers.showAHoverTip), /^hover$/, "showAHoverTip should be hover.");
});
test("putTheCursorInABox is correct", () => {
  assert.match(String(answers.putTheCursorInABox), /^focus$/, "putTheCursorInABox should be focus.");
});
test("holdShiftDuringClick is correct", () => {
  assert.match(String(answers.holdShiftDuringClick), /^modifiers$/, "The click option that holds Shift, Control or Alt is called modifiers (plural). The option button chooses left or right mouse button.");
});
test("clickAtXAndY is correct", () => {
  assert.match(String(answers.clickAtXAndY), /^mouse$/, "clickAtXAndY should be mouse, as in page.mouse.click(x, y).");
});
