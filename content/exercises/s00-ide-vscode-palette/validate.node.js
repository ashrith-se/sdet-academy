import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './palette.js';

test('the Command Palette shortcut is Ctrl+Shift+P', () => {
  assert.equal(m.openPalette, 'Ctrl+Shift+P', `You wrote "${m.openPalette}". Ctrl+S saves. The palette opens with Ctrl+Shift+P (Cmd+Shift+P on a Mac).`);
});
