import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { hasMethod } from './has-method.ts';

test('a real Playwright tool is found', () => {
  assert.equal(hasMethod(chromium, 'launch'), true, 'chromium.launch is a real method of Playwright. typeof chromium.launch is "function".');
});

test('a made-up tool is not found', () => {
  assert.equal(hasMethod(chromium, 'fly'), false, 'chromium.fly does not exist. typeof gives "undefined", so the answer must be false.');
});

test('a property that is not a function does not count', () => {
  assert.equal(hasMethod({ route: 'text' }, 'route'), false, 'The property route holds text, not a function. The answer must be false.');
  assert.equal(hasMethod({ route() {} }, 'route'), true, 'The property route holds a function. The answer must be true.');
});
