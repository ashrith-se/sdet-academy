import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chosen } from './tools.ts';

test('situation 1: a failed run you did not watch', () => {
  assert.equal(chosen.situation1, 'trace', 'You have saved files from a finished run. A trace is the recording made for exactly this. You wrote "' + chosen.situation1 + '".');
});
test('situation 2: stop on a line and step through', () => {
  assert.equal(chosen.situation2, 'breakpoint', 'Stopping on a line to look at a variable is what a breakpoint does. You wrote "' + chosen.situation2 + '".');
});
test('situation 3: suggest a locator from a click', () => {
  assert.equal(chosen.situation3, 'inspector', 'The Playwright Inspector can pick a locator when you click an element. You wrote "' + chosen.situation3 + '".');
});
test('situation 4: HTML tree, styles and network', () => {
  assert.equal(chosen.situation4, 'devtools', 'The browser developer tools show the HTML tree, styles and network calls. You wrote "' + chosen.situation4 + '".');
});
test('situation 5: one short line per loop pass', () => {
  assert.equal(chosen.situation5, 'console-log', 'A short printed line for each pass is console.log. You wrote "' + chosen.situation5 + '".');
});
