import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractIds } from './ids.js';

const LOGIN = '<form id="login-form"><div><label for="email">Email</label><input id="email" name="email"></div><input id=\'password\' type="password"><button type="submit">Login</button></form><div id="result"></div>';
test('finds ids in document order', () => {
  assert.deepEqual(extractIds(LOGIN), ['login-form', 'email', 'password', 'result'], 'Four elements have ids. "for" and "name" are different attributes.');
});
test('similar attribute names are not ids', () => {
  assert.deepEqual(extractIds('<div data-id="a" grid="3" id="real"></div>'), ['real'], 'data-id and grid contain the letters "id" but are different attributes.');
});
test('duplicates are kept and a page without ids gives an empty list', () => {
  assert.deepEqual(extractIds('<p id="x"></p><p id="x"></p>'), ['x', 'x'], 'Report duplicates: that is a finding for a tester.');
  assert.deepEqual(extractIds('<p>hello</p>'), [], 'No ids at all.');
});
