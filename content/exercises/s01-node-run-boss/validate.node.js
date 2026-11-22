import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './greet.js';

test('the pretend command line has the name as its third item', () => {
  assert.equal(m.pretendCommandLine[2], 'Sam', `Item 2 of your list is ${JSON.stringify(m.pretendCommandLine[2])}. The list should be ['node', 'greet.js', 'Sam'].`);
});
test('greet says Hello, Sam!', () => {
  assert.equal(m.greet(m.pretendCommandLine), 'Hello, Sam!', 'greet should read the name from item 2 and say Hello, Sam!');
});
