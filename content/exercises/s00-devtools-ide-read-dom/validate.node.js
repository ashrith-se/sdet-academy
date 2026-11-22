import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './readdom.js';

test('the button says Add to cart', () => {
  assert.equal(m.buttonText, 'Add to cart', `You wrote "${m.buttonText}". The text of an element is what sits between its opening and closing tags. For the button that is Add to cart.`);
});
