import { test } from 'node:test';
import assert from 'node:assert/strict';
import { message, itemsText, errorText } from './handlers.ts';
test('message distinguishes success from failure', () => {
  assert.equal(message({ token: 't' }), 'Welcome back', 'A token means success.');
  assert.equal(message({ error: 'bad password' }), 'Login failed: bad password', 'An error object means failure.');
});
test('itemsText handles zero correctly', () => {
  assert.equal(itemsText(0), '0 items', '0 is a real number, not "unknown": do not use !n.');
  assert.equal(itemsText(1), '1 item', 'Singular for 1.');
  assert.equal(itemsText(5), '5 items', 'Plural otherwise.');
  assert.equal(itemsText(undefined), 'unknown', 'undefined is unknown.');
});
test('errorText handles errors and non-errors', () => {
  assert.equal(errorText(() => {}), 'ok', 'No error means "ok".');
  assert.equal(errorText(() => { throw new Error('boom'); }), 'boom', 'An Error gives its message.');
  assert.equal(errorText(() => { throw 'plain text'; }), 'plain text', 'A thrown string is not an Error: use String(e).');
});
