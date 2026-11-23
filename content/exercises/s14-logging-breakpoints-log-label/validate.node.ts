import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logLine } from './logline.ts';

test('a number is shown after the label', () => {
  assert.equal(logLine('count', 2), 'count: 2', 'Expected "count: 2". Write the label, a colon and a space, then the value.');
});
test('text is shown with quote marks so you can see spaces', () => {
  assert.equal(logLine('name', 'ada'), 'name: "ada"', 'Expected name: "ada". JSON.stringify puts quote marks around text.');
});
test('a list is readable', () => {
  assert.equal(logLine('items', [1, 2]), 'items: [1,2]', 'Expected items: [1,2]. Use JSON.stringify so a list does not print as [object Object].');
});
test('an object is readable', () => {
  assert.equal(logLine('user', { id: 7 }), 'user: {"id":7}', 'Expected user: {"id":7}. Use JSON.stringify for objects.');
});
