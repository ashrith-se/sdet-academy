import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './isolation.js';

test('test 2 does not start logged in', () => {
  assert.equal(answers.test2StartsLoggedIn, false, 'Each test gets a new context with no cookies. So test 2 is NOT logged in.');
});
test('two tabs in one context share cookies', () => {
  assert.equal(answers.secondTabSharesCookies, true, 'A context owns the cookies. Every page opened in that context shares them.');
});
test('test 2 does not see the saved theme', () => {
  assert.equal(answers.test2SeesDarkTheme, false, 'localStorage belongs to the context. A new test has a new context, so it starts empty.');
});
test('the browser program is reused, only the context is new', () => {
  assert.equal(answers.newBrowserProgramPerTest, false, 'Starting a browser is slow. Playwright starts it once for a worker and gives each test a new, cheap context.');
});
