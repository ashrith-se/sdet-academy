import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextWeek, monthLabel } from './date-bugs.js';

test('nextWeek returns a date 7 days later', () => {
  assert.equal(nextWeek(new Date('2024-05-30T00:00:00Z')).toISOString(), '2024-06-06T00:00:00.000Z', '30 May + 7 days is 6 June.');
});
test('nextWeek leaves the original date alone', () => {
  const d = new Date('2024-05-17T00:00:00Z');
  nextWeek(d);
  assert.equal(d.toISOString(), '2024-05-17T00:00:00.000Z', 'The original was mutated by setUTCDate. Copy the date first.');
});
test('monthLabel uses human month numbers', () => {
  assert.equal(monthLabel(new Date('2024-05-17T00:00:00Z')), '2024-05', 'May is 05, not 04. getUTCMonth() starts at 0.');
  assert.equal(monthLabel(new Date('2024-12-01T00:00:00Z')), '2024-12', 'December is 12.');
  assert.equal(monthLabel(new Date('2024-01-01T00:00:00Z')), '2024-01', 'January is 01 (two digits).');
});
