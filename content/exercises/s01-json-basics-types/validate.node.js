import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './types.js';

test('12.5 is a number', () => {
  assert.equal(m.typeOfPrice, 'number', `You wrote "${m.typeOfPrice}". A value without quote marks that looks like 12.5 is a number. Text would be written in double quotes.`);
});
