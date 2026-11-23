import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertCount } from './assertions.js';

test('equal numbers pass quietly', () => {
  assert.doesNotThrow(() => assertCount(2, 2, 'cart items'), 'When the numbers are equal, assertCount must not throw.');
});

test('different numbers throw an error', () => {
  assert.throws(
    () => assertCount(3, 2, 'cart items'),
    Error,
    'The cart had 3 items but 2 were expected, and nothing was thrown. A returned message does not stop a test. Throw an Error.',
  );
});

test('the error message names the label and both numbers', () => {
  try {
    assertCount(3, 2, 'cart items');
  } catch (error) {
    const text = String(error instanceof Error ? error.message : error);
    assert.ok(text.includes('cart items'), 'The message should include the label "cart items".');
    assert.ok(text.includes('2') && text.includes('3'), 'The message should show the expected number (2) and the real number (3).');
    return;
  }
  assert.fail('assertCount(3, 2, ...) should have thrown an error.');
});
