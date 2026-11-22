import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './method.js';

test('opening a page uses GET', () => {
  assert.equal(m.methodToOpenAPage, 'GET', `You wrote "${m.methodToOpenAPage}". Reading a page is a GET request. POST is for sending data, such as a login form.`);
});
