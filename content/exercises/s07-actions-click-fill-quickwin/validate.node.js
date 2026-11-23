import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './click-names.js';
test("pressOnce is correct", () => {
  assert.match(String(answers.pressOnce), /^click$/, "pressOnce should be click.");
});
test("pressTwiceFast is correct", () => {
  assert.match(String(answers.pressTwiceFast), /^dblclick$/, "You wrote something else. Pressing twice fast is \"double click\", written dblclick (one word, small letters).");
});
test("replaceTextInField is correct", () => {
  assert.match(String(answers.replaceTextInField), /^fill$/, "replaceTextInField should be fill.");
});
test("emptyAField is correct", () => {
  assert.match(String(answers.emptyAField), /^clear$/, "emptyAField should be clear.");
});
test("pressTheEnterKey is correct", () => {
  assert.match(String(answers.pressTheEnterKey), /^press$/, "pressTheEnterKey should be press.");
});
