import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairwiseTests } from './pairs.js';

const PARAMS = { browser: ['chrome', 'firefox', 'webkit'], os: ['windows', 'mac', 'linux'], language: ['en', 'de', 'fr'] };

test('every test uses a known value for each of the three parameters', () => {
  const list = pairwiseTests();
  assert.ok(Array.isArray(list) && list.length > 0, 'pairwiseTests() must return a non-empty array.');
  for (const t of list) for (const [k, values] of Object.entries(PARAMS)) {
    assert.ok(values.includes(t[k]), 'Test ' + JSON.stringify(t) + ' has an unknown ' + k + '. Allowed: ' + values.join(', '));
  }
});
test('the set is small: at most 12 tests (the full product has 27)', () => {
  const n = pairwiseTests().length;
  assert.ok(n <= 12, 'You used ' + n + ' tests. The point of pairwise is a small set: 9 is possible, 12 is the limit.');
});
test('every pair of values appears together in at least one test', () => {
  const list = pairwiseTests();
  const names = Object.keys(PARAMS);
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    for (const a of PARAMS[names[i]]) for (const b of PARAMS[names[j]]) {
      assert.ok(list.some((t) => t[names[i]] === a && t[names[j]] === b), 'Missing pair: ' + names[i] + '=' + a + ' with ' + names[j] + '=' + b + '. No test combines them.');
    }
  }
});
