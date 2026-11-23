import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sorted } from './classify.ts';

test('story 1: the API fails every time', () => {
  assert.equal(sorted.story1, 'product', 'An API that returns 500 every time after a release is a product defect. You wrote "' + sorted.story1 + '".');
});
test('story 2: the test does not wait for the page', () => {
  assert.equal(sorted.story2, 'test', 'The page is fine. The test clicks too early. This is a test defect. You wrote "' + sorted.story2 + '".');
});
test('story 3: the build machine has no disk space', () => {
  assert.equal(sorted.story3, 'environment', 'The machine around the test is the problem. You wrote "' + sorted.story3 + '".');
});
test('story 4: the cart count is wrong every time', () => {
  assert.equal(sorted.story4, 'product', 'A wrong count in the application on every run is a product defect. You wrote "' + sorted.story4 + '".');
});
test('story 5: two tests share one user', () => {
  assert.equal(sorted.story5, 'test', 'Tests that share data and disturb each other are a test design defect. You wrote "' + sorted.story5 + '".');
});
