import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './sides.js';

const sorted = (list) => [...list].sort();
test('the frontend holds what runs in the browser', () => {
  assert.deepEqual(sorted(m.sides.frontend), ['buttons and text', 'form fields on the screen', 'page colours'], `Your frontend list is ${JSON.stringify(m.sides.frontend)}. The browser draws buttons, colours and form fields.`);
});
test('the backend holds what runs on the server', () => {
  assert.deepEqual(sorted(m.sides.backend), ['database', 'password check', 'saved orders'], `Your backend list is ${JSON.stringify(m.sides.backend)}. The server checks passwords, saves orders and holds the database.`);
});
