import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getProductNames } from './products.js';

const base = process.env.PRACTICE_URL;
test('returns the first five product names', async () => {
  assert.deepEqual(await getProductNames(base), ['Test Pyramid Poster', 'Locator Cookbook', 'Flaky Test Plush', 'Selector Seeds', 'Assertion Mug'], 'Five names, in the order the API returns them. Both fetch() and res.json() need await.');
});
test('the search text filters the list', async () => {
  assert.deepEqual(await getProductNames(base, 'mug'), ['Assertion Mug'], 'Only one product name contains "mug".');
});
test('a search with no match is an empty list', async () => {
  assert.deepEqual(await getProductNames(base, 'zzzz-nothing'), [], 'Nothing matches: an empty array, not an error.');
});
