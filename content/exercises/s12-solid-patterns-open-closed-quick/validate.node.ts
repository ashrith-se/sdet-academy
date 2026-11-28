import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toSelector, strategies } from './locators.ts';

test('the old strategies still work', () => {
  assert.equal(toSelector('css', '#pay'), '#pay', 'The css strategy must return the value unchanged. Did you edit it by accident?');
  assert.equal(toSelector('text', 'Pay'), 'text=Pay', 'The text strategy must add "text=" in front. Did you edit it by accident?');
});

test('the testId strategy builds a data-testid selector', () => {
  assert.equal(
    toSelector('testId', 'pay'),
    '[data-testid="pay"]',
    'For the value pay, testId must return [data-testid="pay"] with double quotes. Check the quotes and the square brackets.',
  );
});

test('an unknown kind gives a clear error', () => {
  assert.throws(() => toSelector('nope', 'x'), /Unknown locator kind/, 'toSelector must still throw "Unknown locator kind" for a name that is not in strategies.');
});

test('toSelector is closed: a strategy added later works with no edit', () => {
  strategies.role = (value: string) => `role=${value}`;
  assert.equal(toSelector('role', 'button'), 'role=button', 'toSelector must read the strategies object. Do not copy the strategies into the function.');
  delete strategies.role;
});
