import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankSelectors } from './rank.js';

test('the Pay button suspects', () => {
  const input = ['div.checkout > div:nth-child(3) > button', '.btn-primary', '#checkout button[type="submit"]', '[data-testid="pay"]', '.css-1x9fz2'];
  assert.deepEqual(rankSelectors(input), ['[data-testid="pay"]', '#checkout button[type="submit"]', '.btn-primary', 'div.checkout > div:nth-child(3) > button', '.css-1x9fz2'],
    'Expected: data-testid (100), attribute with one combinator (65), plain class (40), class with nth-child and 2 combinators (40-20-10=10), generated class (40-30=10, ties keep input order).');
});
test('the search box suspects', () => {
  const input = ['input', '#q', 'form > input:first-child', 'input[name="q"]', '.search-box .inp'];
  assert.deepEqual(rankSelectors(input), ['input[name="q"]', '#q', '.search-box .inp', 'input', 'form > input:first-child'],
    'Expected scores: [name] 70, #q 60, .search-box .inp 35, input 20, form > input:first-child 20-20-5=-5.');
});
test('the input array is not modified and ties keep their order', () => {
  const input = ['.b', '.a', 'p'];
  const copy = [...input];
  assert.deepEqual(rankSelectors(input), ['.b', '.a', 'p'], '.b and .a tie at 40; they must stay in the original order, then p (20).');
  assert.deepEqual(input, copy, 'Do not sort the original array: sort a copy.');
});
test('generated ids and numbers are penalised', () => {
  const input = ['#ember1234', '#submit', '[data-testid="x"] .item-12345'];
  assert.deepEqual(rankSelectors(input), ['[data-testid="x"] .item-12345', '#submit', '#ember1234'], 'data-testid 100 -5 -30 = 65; #submit 60; #ember1234 60-30 = 30.');
});
