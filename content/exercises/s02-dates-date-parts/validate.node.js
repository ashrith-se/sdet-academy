import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeDate } from './date-parts.js';

test('describes a mid-year date', () => {
  assert.deepEqual(describeDate('2024-05-17T10:30:00Z'), { year: 2024, month: 5, day: 17, weekday: 'Friday' }, 'Expected May (5, not 4) 17th 2024, a Friday. getUTCMonth() starts at 0.');
});
test('january and december', () => {
  assert.deepEqual(describeDate('2025-01-01T00:00:00Z'), { year: 2025, month: 1, day: 1, weekday: 'Wednesday' }, 'January is month 1 for humans (getUTCMonth() gives 0).');
  assert.deepEqual(describeDate('2023-12-31T23:59:59Z'), { year: 2023, month: 12, day: 31, weekday: 'Sunday' }, 'December is 12 (getUTCMonth() gives 11).');
});
test('uses UTC, not the machine time zone', () => {
  assert.equal(describeDate('2024-03-10T23:30:00Z').day, 10, 'Late evening UTC must stay on day 10 whatever the machine zone is. Use getUTCDate(), not getDate().');
});
