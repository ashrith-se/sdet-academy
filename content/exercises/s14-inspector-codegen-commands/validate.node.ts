import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commands } from './commands.ts';

const clean = (s: string) => s.trim().replace(/\s+/g, ' ');

test('open the Inspector with a test run', () => {
  assert.equal(clean(commands.openInspector), 'npx playwright test --debug', 'The flag that opens the Inspector with a run is --debug. You wrote "' + commands.openInspector + '".');
});
test('record a test with codegen', () => {
  assert.equal(clean(commands.recordTest), 'npx playwright codegen http://127.0.0.1:4320', 'Recording uses the word codegen followed by the address of the page. You wrote "' + commands.recordTest + '".');
});
test('pause inside one test', () => {
  assert.equal(clean(commands.pauseInCode), 'await page.pause();', 'The line that pauses a test in code is: await page.pause(); You wrote "' + commands.pauseInCode + '".');
});
