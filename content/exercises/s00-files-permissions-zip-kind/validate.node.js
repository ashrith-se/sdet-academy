import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './kind.js';

test('setup.exe is a program', () => {
  assert.equal(m.kindOfSetup, 'program', `You wrote "${m.kindOfSetup}". A .exe file is a program that Windows can start. Text files are read by people. Archives pack other files together.`);
});
