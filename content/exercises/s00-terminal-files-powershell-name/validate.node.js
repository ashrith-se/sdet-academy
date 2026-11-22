import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './powershell.js';

test('cat is the alias of Get-Content', () => {
  assert.equal(m.longName, 'Get-Content', `You wrote "${m.longName}". The long name of cat in PowerShell is Get-Content: it gets the content of a file.`);
});
