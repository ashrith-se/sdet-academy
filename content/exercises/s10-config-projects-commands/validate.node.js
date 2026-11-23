import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as commands from './commands.js';

const words = (list) => list.join(' ').replace(/--project\s+/g, '--project=');

test('every command is a list of words that starts with npx playwright test', () => {
  for (const [name, list] of Object.entries(commands)) {
    assert.ok(Array.isArray(list), `${name} must be a list of words in square brackets.`);
    assert.deepEqual(list.slice(0, 3), ['npx', 'playwright', 'test'], `${name} must start with: npx playwright test`);
  }
});

test('runFolderVisible names the folder tests/shop', () => {
  assert.ok(commands.runFolderVisible.includes('tests/shop'), 'Add the folder name tests/shop as one word.');
});

test('runFolderVisible uses only the chromium project', () => {
  assert.ok(words(commands.runFolderVisible).includes('--project=chromium'), 'Add the word --project=chromium.');
});

test('runFolderVisible shows the browser window', () => {
  assert.ok(commands.runFolderVisible.includes('--headed'), 'Add the word --headed. Without it the browser stays hidden.');
});
