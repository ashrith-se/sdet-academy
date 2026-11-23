import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './test-reader.ts';

test('the number of tests is right', () => {
  assert.equal(answers.testCount, 3, 'You wrote ' + answers.testCount + '. Count the test(...) lines only: starts empty, adds one item, shows the account name.');
});

test('the number of groups is right', () => {
  assert.equal(answers.groupCount, 2, 'You wrote ' + answers.groupCount + '. Count the test.describe lines: cart page and after login.');
});

test('the third test has the right title path', () => {
  assert.deepEqual(answers.thirdTestTitles, ['cart page', 'after login', 'shows the account name'],
    'Write the outer group, the inner group and then the test name, each as text, in that order.');
});

test('tests do not share a page', () => {
  assert.equal(answers.sharesPageBetweenTests, false, 'Every test gets a new page. This keeps one test from changing the result of another.');
});
