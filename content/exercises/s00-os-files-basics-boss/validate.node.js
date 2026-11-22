import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './report.js';

test('hiddenCount counts names that start with a dot', () => {
  assert.equal(m.report.hiddenCount, 2, `You wrote ${m.report.hiddenCount}. Count only .env and .gitignore: they START with a dot.`);
});
test('lastExtension is the ending of photo.final.png', () => {
  assert.equal(m.report.lastExtension, 'png', `You wrote "${m.report.lastExtension}". The extension is the piece after the LAST dot of photo.final.png.`);
});
test('PowerShell is the default shell on Windows', () => {
  assert.equal(m.report.powershellOs, 'Windows', `You wrote "${m.report.powershellOs}". macOS uses zsh and Linux uses bash. PowerShell is the Windows default.`);
});
