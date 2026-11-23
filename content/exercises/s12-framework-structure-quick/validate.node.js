import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShopApi } from './shop-api.js';

const api = new ShopApi(process.env.PRACTICE_URL ?? '');

test('an empty search lists products', async () => {
  const all = await api.products('');
  assert.ok(all.length > 5, 'products("") should return the whole list.');
});

test('searching for mug returns only mugs', async () => {
  const all = await api.products('');
  const mugs = await api.products('mug');
  assert.ok(mugs.length >= 1, 'The shop has a mug. products("mug") should find it.');
  assert.ok(mugs.length < all.length, 'The search should return FEWER products than the full list. Did the word reach the address as ?q=...?');
  assert.ok(mugs.every((p) => p.name.toLowerCase().includes('mug')), 'Every product found must have "mug" in its name.');
});

test('a search with no match returns an empty list', async () => {
  const none = await api.products('zzzz-no-such-product');
  assert.deepEqual(none, [], 'Nothing matches this word, so the list must be empty.');
});
