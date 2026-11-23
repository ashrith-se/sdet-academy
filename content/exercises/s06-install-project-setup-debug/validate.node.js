import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cause, nextStep } from './first-run-report.js';

test('the cause is the missing browser', () => {
  assert.equal(cause, 'The browser for this Playwright version is not downloaded on this machine',
    'The error says the browser program does not exist on this machine. That is a missing browser, not old Node.js and not a typo in the test.');
});

test('the next step asks for approval before downloading', () => {
  assert.equal(nextStep, 'Ask for approval, then run: npx playwright install chromium',
    'Downloading browsers is a download, so it needs approval first. Choose the step that asks, then runs the install command.');
});
