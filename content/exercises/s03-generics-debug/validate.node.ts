import { test } from 'node:test';
import assert from 'node:assert/strict';
import { longest, createStack, nums } from './stack.ts';
test('longest works for strings and arrays', () => {
  assert.equal(longest('ab', 'abc'), 'abc', 'The longer string wins.');
  assert.deepEqual(longest([1, 2], [3]), [1, 2], 'The longer array wins.');
  assert.equal(longest('aa', 'bb'), 'aa', 'On a tie the first one wins (>=).');
});
test('a stack pops last in, first out', () => {
  const s = createStack<string>();
  s.push('a');
  s.push('b');
  assert.equal(s.size(), 2, 'Two items pushed.');
  assert.equal(s.pop(), 'b', 'LIFO: the last pushed comes out first.');
  assert.equal(s.pop(), 'a', 'Then the earlier one.');
  assert.equal(s.pop(), undefined, 'An empty stack pops undefined.');
});
test('the numbers stack holds the number 7', () => {
  assert.equal(nums.size(), 1, 'One number should have been pushed.');
  assert.strictEqual(nums.pop(), 7, 'It should be the number 7, not the text "7".');
});
