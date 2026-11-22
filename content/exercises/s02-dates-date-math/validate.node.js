import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween } from './date-math.js';

test('addDays returns a date n days later', () => {
  assert.equal(addDays(new Date('2024-01-30T12:00:00Z'), 3).toISOString(), '2024-02-02T12:00:00.000Z', '30 January + 3 days is 2 February (month rollover).');
  assert.equal(addDays(new Date('2024-03-01T00:00:00Z'), -1).toISOString(), '2024-02-29T00:00:00.000Z', '1 March 2024 minus a day is 29 February (leap year).');
});
test('addDays does not change the original', () => {
  const original = new Date('2024-05-17T00:00:00Z');
  const result = addDays(original, 5);
  assert.equal(original.toISOString(), '2024-05-17T00:00:00.000Z', 'The original date was modified. Dates are mutable: build a NEW Date.');
  assert.notEqual(result, original, 'Return a different Date object.');
});
test('daysBetween counts whole days with a sign', () => {
  assert.equal(daysBetween(new Date('2024-05-17T00:00:00Z'), new Date('2024-05-20T00:00:00Z')), 3, 'From the 17th to the 20th is 3 days.');
  assert.equal(daysBetween(new Date('2024-05-20T00:00:00Z'), new Date('2024-05-17T00:00:00Z')), -3, 'Going backwards gives a negative number.');
  assert.equal(daysBetween(new Date('2024-05-17T00:00:00Z'), new Date('2024-05-17T23:00:00Z')), 0, 'Less than a whole day counts as 0.');
});
