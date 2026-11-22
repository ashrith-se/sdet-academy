import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankRisks } from './risk.js';

const shop = [
  { name: 'Newsletter signup', likelihood: 2, impact: 1 },
  { name: 'Checkout payment', likelihood: 3, impact: 5 },
  { name: 'Product search', likelihood: 4, impact: 3 },
  { name: 'Profile avatar upload', likelihood: 4, impact: 1 },
  { name: 'Login', likelihood: 2, impact: 5 },
];

test('ranks by likelihood x impact, highest first', () => {
  assert.deepEqual(rankRisks(shop), ['Checkout payment', 'Product search', 'Login', 'Profile avatar upload', 'Newsletter signup'],
    'Scores are payment 15, search 12, login 10, avatar 4, newsletter 2. Did you multiply likelihood by impact and sort descending?');
});
test('a tie on score is broken by the higher impact', () => {
  const list = [{ name: 'Frequent annoyance', likelihood: 5, impact: 2 }, { name: 'Rare disaster', likelihood: 2, impact: 5 }];
  assert.deepEqual(rankRisks(list), ['Rare disaster', 'Frequent annoyance'], 'Both score 10. The higher IMPACT (5) must come first.');
});
test('a tie on score and impact is broken alphabetically', () => {
  const list = [{ name: 'Zebra', likelihood: 3, impact: 3 }, { name: 'Apple', likelihood: 3, impact: 3 }];
  assert.deepEqual(rankRisks(list), ['Apple', 'Zebra'], 'Same score and impact: alphabetical order.');
});
test('does not modify the input and handles an empty list', () => {
  const copy = JSON.parse(JSON.stringify(shop));
  rankRisks(shop);
  assert.deepEqual(shop, copy, 'rankRisks changed the array it was given. sort() modifies in place: copy first with [...features].');
  assert.deepEqual(rankRisks([]), [], 'An empty list of features gives an empty ranking.');
});
