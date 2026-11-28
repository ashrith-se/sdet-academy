import { test } from 'node:test';
import assert from 'node:assert/strict';
import { order } from './hook-order.js';

test('the events happen in the real hook order', () => {
  const expected = ['beforeAll', 'beforeEach', 'test A', 'afterEach', 'beforeEach', 'test B', 'afterEach', 'afterAll'];
  assert.equal(order.length, expected.length, 'Your list has ' + order.length + ' events but there are ' + expected.length + '. Every test runs beforeEach, the test, then afterEach.');
  assert.ok(!order.includes('TODO'), 'Replace every TODO with an event name.');
  for (let i = 0; i < expected.length; i++) {
    assert.equal(order[i], expected[i], 'Event number ' + (i + 1) + ' should be "' + expected[i] + '" but you wrote "' + order[i] + '". beforeEach and afterEach run around EVERY test. afterAll runs once, at the end. afterEach also runs when the test fails.');
  }
});
