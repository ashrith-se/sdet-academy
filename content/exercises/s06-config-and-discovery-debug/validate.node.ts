import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './playwright.config.ts';

// A tiny pattern reader for the simple patterns used in this lesson.
function matches(pattern, file) {
  if (pattern === undefined) return /\.(spec|test)\.[cm]?[jt]sx?$/.test(file); // Playwright's default rule
  if (pattern instanceof RegExp) return pattern.test(file);
  const re = String(pattern)
    .replace(/[.+^$(){}|\\]/g, '\\$&')
    .replace(/\*\*\//g, '(?:.*/)?')
    .replace(/\*/g, '[^/]*');
  return new RegExp('^' + re + '$').test(file);
}

test('login.spec.js is found', () => {
  assert.ok(matches(config.testMatch, 'tests/login.spec.js'), 'Your testMatch does not match tests/login.spec.js. Look at the end of the pattern: the file ends in .spec.js.');
});

test('cart.spec.js is found', () => {
  assert.ok(matches(config.testMatch, 'tests/cart.spec.js'), 'Your testMatch does not match tests/cart.spec.js.');
});

test('testDir is still the tests folder', () => {
  assert.equal(String(config.testDir).replace(/^\.\//, '').replace(/\/$/, ''), 'tests', 'Do not change testDir. The tests are in ./tests.');
});
