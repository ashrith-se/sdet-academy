import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generatePairwise } from './generator.js';

function check(parameters, maxSize) {
  const copy = JSON.parse(JSON.stringify(parameters));
  const list = generatePairwise(parameters);
  assert.deepEqual(parameters, copy, 'generatePairwise modified the parameters object it was given.');
  assert.ok(Array.isArray(list), 'It must return an array of tests.');
  const names = Object.keys(parameters);
  for (const t of list) for (const n of names) assert.ok(parameters[n].includes(t[n]), 'Test ' + JSON.stringify(t) + ' has an invalid value for "' + n + '".');
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    for (const a of parameters[names[i]]) for (const b of parameters[names[j]]) {
      assert.ok(list.some((t) => t[names[i]] === a && t[names[j]] === b), 'Pair never covered: ' + names[i] + '=' + a + ' with ' + names[j] + '=' + b);
    }
  }
  assert.ok(list.length <= maxSize, 'You generated ' + list.length + ' tests; for this input the limit is ' + maxSize + ' (the point of pairwise is far fewer than the full product of ' + names.reduce((n, k) => n * parameters[k].length, 1) + ').');
  return list;
}

test('3 x 3 x 3 (full product 27): all pairs, at most 13 tests', () => {
  check({ browser: ['chrome', 'firefox', 'webkit'], os: ['windows', 'mac', 'linux'], language: ['en', 'de', 'fr'] }, 13);
});
test('four yes/no parameters (full product 16): all pairs, at most 8 tests', () => {
  check({ a: ['on', 'off'], b: ['on', 'off'], c: ['on', 'off'], d: ['on', 'off'] }, 8);
});
test('two parameters need the full product (every pair IS a full test)', () => {
  const list = check({ size: ['s', 'm', 'l'], colour: ['red', 'blue'] }, 6);
  assert.equal(list.length, 6, 'With only two parameters every pair is a whole test, so you need all 6.');
});
test('mixed sizes 4 x 3 x 2 x 2: all pairs, at most 16 tests (full product 48)', () => {
  check({ plan: ['free', 'basic', 'pro', 'team'], pay: ['card', 'invoice', 'voucher'], newsletter: ['yes', 'no'], theme: ['light', 'dark'] }, 16);
});
test('one parameter gives one test per value', () => {
  const list = check({ only: ['x', 'y', 'z'] }, 3);
  assert.equal(list.length, 3, 'A single parameter has no pairs but each value should still be tested once.');
});
