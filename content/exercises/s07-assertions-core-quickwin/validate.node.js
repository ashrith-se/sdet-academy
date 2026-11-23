import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './assertion-names.js';
test("textOfAnElement is correct", () => {
  assert.match(String(answers.textOfAnElement), /^toHaveText$/, "textOfAnElement should be toHaveText.");
});
test("howManyElements is correct", () => {
  assert.match(String(answers.howManyElements), /^toHaveCount$/, "To check how many elements match, use toHaveCount. toBeVisible only says that one is there.");
});
test("addressOfThePage is correct", () => {
  assert.match(String(answers.addressOfThePage), /^toHaveURL$/, "addressOfThePage should be toHaveURL.");
});
test("titleOfThePage is correct", () => {
  assert.match(String(answers.titleOfThePage), /^toHaveTitle$/, "titleOfThePage should be toHaveTitle.");
});
test("boxIsTicked is correct", () => {
  assert.match(String(answers.boxIsTicked), /^toBeChecked$/, "boxIsTicked should be toBeChecked.");
});
