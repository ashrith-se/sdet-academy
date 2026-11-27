import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileName, testName } from './names.js';

test('the file name uses lowercase words with dashes and ends in .spec.js', () => {
  assert.equal(typeof fileName, 'string', 'fileName must be text.');
  assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*\.spec\.js$/.test(fileName), 'The file name "' + fileName + '" breaks the rule. Use only lowercase letters, numbers and dashes, then .spec.js. No spaces or capitals.');
  assert.ok(fileName.replace('.spec.js', '').split('-').length >= 2, 'Use at least two words, for example search-finds-product.spec.js. One word does not say what the file tests.');
});

test('the test name starts with an area and a colon, then a real sentence', () => {
  assert.equal(typeof testName, 'string', 'testName must be text.');
  const m = /^(checkout|login|search|cart): (.+)$/.exec(testName);
  assert.ok(m, 'The test name "' + testName + '" must start with an area and a colon and a space. Areas: checkout, login, search, cart.');
  assert.ok(m[2].trim().split(/\s+/).length >= 4, 'After the colon write at least four words: what the user does and what the user sees.');
  assert.equal(m[1], 'search', 'This test is about searching for a product, so the area is "search". You wrote "' + m[1] + '".');
});
