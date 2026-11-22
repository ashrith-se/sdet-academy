import { test } from 'node:test';
import assert from 'node:assert/strict';
import { titles, slowTests } from './wrong-method.js';

const tests = [{ title: 'login', ms: 100 }, { title: 'cart', ms: 500 }, { title: 'pay', ms: 900 }];

test('titles returns the uppercased titles', () => {
  assert.deepEqual(titles(tests), ['LOGIN', 'CART', 'PAY'], 'An array full of undefined means the map callback never returned anything. With { } braces you must write `return`, or drop the braces.');
});
test('slowTests returns every slow test as an array', () => {
  assert.deepEqual(slowTests(tests, 200), [tests[1], tests[2]], 'find() stops at the first match and returns one object. filter() returns all matches as an array.');
});
test('slowTests returns an empty array when nothing is slow', () => {
  assert.deepEqual(slowTests(tests, 5000), [], 'No slow tests: filter gives [] (find would give undefined).');
});
