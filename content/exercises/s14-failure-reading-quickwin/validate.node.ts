import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './answers.ts';

test('expected holds the text from the Expected line', () => {
  assert.notEqual(answers.expected, answers.received, 'expected and received are the same. They are two different lines in the message: Expected is what the test wanted, Received is what the page showed.');
  assert.equal(answers.expected, 'Invalid email or password', 'expected should be the text on the Expected: line, without quote marks. You wrote "' + answers.expected + '".');
});
test('received holds the text from the Received line', () => {
  assert.equal(answers.received, 'Something went wrong', 'received should be the text on the Received: line, without quote marks. You wrote "' + answers.received + '".');
});
