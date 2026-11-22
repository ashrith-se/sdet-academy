import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyStatus } from './classify.js';

test('2xx is success', () => {
  assert.equal(classifyStatus(200), 'success', '200 should be "success".');
  assert.equal(classifyStatus(299), 'success', '299 is still in the 2xx range. Is your upper bound < 300?');
});
test('3xx is redirect and 4xx is client-error', () => {
  assert.equal(classifyStatus(301), 'redirect', '301 should be "redirect".');
  assert.equal(classifyStatus(404), 'client-error', '404 should be "client-error".');
  assert.equal(classifyStatus(400), 'client-error', 'Boundary: 400 is the first client error. Use >= 400.');
});
test('5xx is server-error', () => {
  assert.equal(classifyStatus(500), 'server-error', '500 should be "server-error".');
});
test('everything else is unknown', () => {
  assert.equal(classifyStatus(100), 'unknown', '100 is outside all four ranges.');
  assert.equal(classifyStatus(600), 'unknown', '600 is outside all four ranges. Bound the 5xx check too.');
  assert.equal(classifyStatus(0), 'unknown', '0 is outside all four ranges.');
});
