import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decisions } from './decisions.js';

const expected = {
  d1: ['split-into-parts', 'small-parts', 'A huge base class forces every page to carry methods it never uses. Small parts are used only where needed.'],
  d2: ['web-first-assertion', 'waits-for-state', 'A fixed wait is a guess. A web-first assertion retries until the page is in the right state.'],
  d3: ['move-check-to-test', 'intent-in-test', 'The test should show WHAT is expected. The page object only shows HOW to use the page.'],
  d4: ['environment-variable', 'secrets-outside-code', 'A secret in a committed file stays in the history. Read it from an environment variable.'],
};

test('every decision has a good choice and reason', () => {
  for (const [key, [choice, reason, why]] of Object.entries(expected)) {
    assert.ok(decisions[key], `Add an answer for ${key}.`);
    assert.equal(decisions[key].choice, choice, `${key}: the best fix is "${choice}". ${why}`);
    assert.equal(decisions[key].reason, reason, `${key}: the best reason is "${reason}". ${why}`);
  }
});
