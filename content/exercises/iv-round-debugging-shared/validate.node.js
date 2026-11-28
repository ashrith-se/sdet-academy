import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tests } from './signup-tests.js';

test('the file still has the two sign-up tests', () => {
  assert.equal(tests.length, 2, 'Keep both tests. Only change the data they use.');
});

test('every test passes when it runs alone', () => {
  // Each test runs once, in the written order. The first run in a fresh process must pass.
  for (const t of tests) {
    assert.doesNotThrow(() => t.run(), 'The test "' + t.name + '" fails the first time it runs.');
  }
});

test('every test passes when it runs again (a second run in the same process)', () => {
  for (const t of tests) {
    assert.doesNotThrow(() => t.run(), 'The test "' + t.name + '" fails on the second run. It uses data that the first run left behind. Make the data new for each run.');
  }
});

test('the tests pass in the reverse order and a third time', () => {
  for (const t of [...tests].reverse()) {
    assert.doesNotThrow(() => t.run(), 'The test "' + t.name + '" fails in the reverse order. Tests must not depend on the order or on each other.');
  }
});

test('the tests share no email with each other', () => {
  const seen = [];
  const realSet = Set.prototype.add;
  Set.prototype.add = function (value) {
    if (typeof value === 'string' && value.endsWith('@example.test')) seen.push(value);
    return realSet.call(this, value);
  };
  try {
    for (const t of tests) t.run();
  } finally {
    Set.prototype.add = realSet;
  }
  assert.equal(new Set(seen).size, seen.length, 'Two tests used the same email. Give each test its own email with uniqueEmail(...). Emails used: ' + JSON.stringify(seen));
});
