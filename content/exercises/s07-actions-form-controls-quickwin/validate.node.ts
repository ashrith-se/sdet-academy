import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './form-names.ts';
test("tickABox is correct", () => {
  assert.match(String(answers.tickABox), /^check$/, "tickABox should be check.");
});
test("untickABox is correct", () => {
  assert.match(String(answers.untickABox), /^uncheck$/, "untickABox should be uncheck.");
});
test("chooseFromList is correct", () => {
  assert.match(String(answers.chooseFromList), /^selectOption$/, "A drop-down list needs selectOption (capital O). click only opens the list.");
});
test("pickARadioButton is correct", () => {
  assert.match(String(answers.pickARadioButton), /^check$/, "A radio button is chosen with check, just like a check box.");
});
