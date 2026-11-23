import { test } from 'node:test';
import assert from 'node:assert/strict';
import { willRun } from './discovery.js';

const expected = ['tests/login.spec.js', 'tests/cart.test.ts', 'tests/checkout.spec.mjs'];

test('every real test file is in the list', () => {
  assert.ok(Array.isArray(willRun), 'willRun must be a list, like ["a", "b"].');
  for (const f of expected) assert.ok(willRun.includes(f), f + ' ends in .spec or .test with a script ending and is not in an old folder, so Playwright runs it.');
});

test('no other file is in the list', () => {
  for (const f of willRun) assert.ok(expected.includes(f), f + ' will NOT run. Check its ending (.spec or .test plus js/ts/mjs) and whether it sits in an old folder.');
  assert.equal(willRun.length, expected.length, 'Use each file once.');
});
