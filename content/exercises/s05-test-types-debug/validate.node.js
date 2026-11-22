import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectSuite } from './suites.js';

const fresh = () => [
  { id: 't1', area: 'login', critical: true },
  { id: 't2', area: 'login', critical: false },
  { id: 't3', area: 'cart', critical: true },
  { id: 't4', area: 'cart', critical: false },
  { id: 't5', area: 'search', critical: false },
];

test('smoke runs only the critical tests', () => {
  assert.deepEqual(selectSuite('smoke', fresh(), 'cart'), ['t1', 't3'], 'Smoke = only tests with critical === true. Check how the filter condition is written.');
});
test('sanity runs only the tests of the changed area', () => {
  assert.deepEqual(selectSuite('sanity', fresh(), 'cart'), ['t3', 't4'], 'Sanity = tests whose area is the changed area (cart).');
});
test('regression runs everything, in order', () => {
  assert.deepEqual(selectSuite('regression', fresh(), 'cart'), ['t1', 't2', 't3', 't4', 't5'], 'Regression = every test id.');
});
test('the input list is never modified', () => {
  const tests = fresh();
  selectSuite('smoke', tests, 'cart');
  assert.deepEqual(tests, fresh(), 'selectSuite changed the tests it was given. A comparison must READ values (===), never assign them (=).');
});
test('an unknown kind throws', () => {
  assert.throws(() => selectSuite('everything', fresh(), 'cart'), /Unknown suite kind/, 'Unknown kinds must throw an Error that says "Unknown suite kind".');
});
test('sanity with an area that has no tests is empty', () => {
  assert.deepEqual(selectSuite('sanity', fresh(), 'checkout'), [], 'No tests in the area means an empty list.');
});
