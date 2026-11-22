import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './greeting.js';

test('the greeting is spelled correctly', () => {
  assert.equal(
    m.greeting,
    'Welcome to the Academy',
    `The greeting is "${m.greeting}" but the goal is "Welcome to the Academy". Read both slowly, one word at a time. Which word differs?`,
  );
});
