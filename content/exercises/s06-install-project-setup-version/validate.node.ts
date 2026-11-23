import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playwrightVersion, checkCommand } from './setup-notes.ts';

test('the version is the one written in package.json', () => {
  assert.equal(typeof playwrightVersion, 'string', 'playwrightVersion must be text, so put it in quotes.');
  assert.notEqual(playwrightVersion, 'TODO', 'Replace TODO with the version number from the @playwright/test line.');
  assert.equal(playwrightVersion, '1.63.0', 'You wrote "' + playwrightVersion + '". The @playwright/test line says 1.63.0. Copy it exactly, with no extra characters.');
});

test('the check command is still the one that prints the version', () => {
  assert.equal(checkCommand, 'npx playwright --version', 'Leave checkCommand as it is.');
});
