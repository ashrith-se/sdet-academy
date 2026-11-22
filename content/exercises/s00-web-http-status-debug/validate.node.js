import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statusClass } from './status.js';

test('the familiar codes', () => {
  assert.equal(statusClass(200), 'success', '200 OK.');
  assert.equal(statusClass(301), 'redirect', '301 moved.');
  assert.equal(statusClass(404), 'client-error', '404 not found: the client asked for something that does not exist.');
  assert.equal(statusClass(500), 'server-error', '500: the server failed.');
  assert.equal(statusClass(101), 'info', '1xx informational.');
});
test('the edges of each family', () => {
  assert.equal(statusClass(299), 'success', '299 is still 2xx. Rounding would push it to 3xx.');
  assert.equal(statusClass(450), 'client-error', '450 is 4xx. Rounding 4.5 gives 5.');
  assert.equal(statusClass(399), 'redirect', '399 is the last 3xx.');
  assert.equal(statusClass(599), 'server-error', '599 is the last 5xx.');
});
test('out-of-range and non-integers are unknown', () => {
  assert.equal(statusClass(99), 'unknown', 'Below 100 is not a status.');
  assert.equal(statusClass(600), 'unknown', 'Above 599 is not a status.');
  assert.equal(statusClass(200.5), 'unknown', 'Not a whole number.');
  assert.equal(statusClass('200'), 'unknown', 'A string is not a number.');
});
