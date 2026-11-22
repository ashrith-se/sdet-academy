import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from './resolve.js';

const two = 'top\n<<<<<<< HEAD\na1\n=======\nb1\n>>>>>>> topic\nmiddle\n<<<<<<< HEAD\na2\n=======\nb2\n>>>>>>> topic\nbottom\n';

test('keeping ours resolves every conflict', () => {
  assert.equal(resolve(two, 'ours'), 'top\na1\nmiddle\na2\nbottom\n', 'Both conflicts must be resolved with our side, and the lines between them preserved.');
});
test('keeping theirs resolves every conflict', () => {
  assert.equal(resolve(two, 'theirs'), 'top\nb1\nmiddle\nb2\nbottom\n', 'Both conflicts must be resolved with their side.');
});
test('keeping both puts ours first, then theirs', () => {
  assert.equal(resolve(two, 'both'), 'top\na1\nb1\nmiddle\na2\nb2\nbottom\n', 'Both sides are kept, ours first.');
});
test('no marker is ever left behind', () => {
  const out = resolve(two, 'ours');
  assert.ok(!/<<<<<<<|=======|>>>>>>>/.test(out), 'There are still conflict markers in the result: the regular expression must be global (g flag).');
});
test('a text without conflicts is unchanged', () => {
  assert.equal(resolve('a\nb\n', 'ours'), 'a\nb\n', 'Nothing to resolve: return the text as it is.');
});
