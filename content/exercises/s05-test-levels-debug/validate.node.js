import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pyramidHealth } from './pyramid.js';

test('a classic pyramid: many unit, fewer integration, few e2e', () => {
  assert.equal(pyramidHealth({ unit: 100, integration: 30, e2e: 5 }), 'pyramid');
});
test('more integration tests than unit tests is NOT a pyramid', () => {
  assert.equal(pyramidHealth({ unit: 3, integration: 5, e2e: 0 }), 'mixed',
    '3 unit < 5 integration. JavaScript does not chain comparisons: `a >= b >= c` compares a boolean with c. Write two separate comparisons joined by &&.');
});
test('an ice-cream cone (more e2e than unit) is inverted', () => {
  assert.equal(pyramidHealth({ unit: 10, integration: 5, e2e: 40 }), 'inverted');
});
test('more e2e than integration (but fewer than unit) is mixed', () => {
  assert.equal(pyramidHealth({ unit: 10, integration: 2, e2e: 4 }), 'mixed', 'e2e (4) > integration (2): not a pyramid, not inverted either.');
});
test('equal counts at every level still need unit > e2e', () => {
  assert.equal(pyramidHealth({ unit: 5, integration: 5, e2e: 5 }), 'mixed', 'unit must be strictly greater than e2e for a pyramid.');
});
test('a suite with only unit tests is a pyramid; an empty suite is mixed', () => {
  assert.equal(pyramidHealth({ unit: 9, integration: 0, e2e: 0 }), 'pyramid');
  assert.equal(pyramidHealth({ unit: 0, integration: 0, e2e: 0 }), 'mixed', 'Nothing at all is not a healthy pyramid.');
});
