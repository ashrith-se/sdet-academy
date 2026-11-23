import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './file-names.ts';
test("putFileInBox is correct", () => {
  assert.match(String(answers.putFileInBox), /^setInputFiles$/, "The method is setInputFiles (capital I and capital F). fill is for text boxes.");
});
test("readTextTheUserSees is correct", () => {
  assert.match(String(answers.readTextTheUserSees), /^(innerText|textContent)$/, "readTextTheUserSees should be innerText.");
});
test("readWhatIsTypedInABox is correct", () => {
  assert.match(String(answers.readWhatIsTypedInABox), /^inputValue$/, "readWhatIsTypedInABox should be inputValue.");
});
test("waitForADownloadEvent is correct", () => {
  assert.match(String(answers.waitForADownloadEvent), /^download$/, "The event is called download.");
});
