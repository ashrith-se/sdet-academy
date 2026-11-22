import { test } from 'node:test';
import assert from 'node:assert/strict';
import { average } from './average.js';

test('numbers work', () => {
  assert.equal(average([1, 2, 3]), 2, 'The mean of 1, 2, 3 is 2.');
});
test('numeric text works too', () => {
  assert.equal(average(['10', '20', '30']), 20, 'Strings like "10" must be converted to numbers before adding: "0" + "10" joins text.');
  assert.equal(average(['2.5', 3.5]), 3, 'Mixed text and numbers.');
});
test('an empty list is 0', () => {
  assert.equal(average([]), 0, 'No numbers: 0, not NaN.');
});
test('non-numeric items throw', () => {
  assert.throws(() => average(['10', 'abc']), Error, '"abc" is not a number: throw an Error instead of returning NaN silently.');
});
