import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './bank-history.js';

const base = process.env.PRACTICE_URL;
const truth = {
  total: 12,
  firstPageCount: 5,
  newestDate: '2026-02-28',
  balanceAfterNewest: 800000,
  lastPageCount: 2,
  creditTotal: 4,
  onlyCredits: true,
  badPage: 400,
};
const must = ['total', 'firstPageCount', 'newestDate', 'lastPageCount', 'creditTotal', 'badPage'];
const why = {
  total: 'The seed data has 12 history rows for ACC-1001.',
  firstPageCount: 'The default page size is 5.',
  newestDate: 'History is newest first. The newest seed row is from 2026-02-28. Write it as text, like the answer of the API.',
  balanceAfterNewest: 'The newest row shows the current balance, 800000 cents.',
  lastPageCount: '12 rows with 5 per page: 5 + 5 + 2. Page 3 has 2 rows.',
  creditTotal: 'The seed data has 4 credits for ACC-1001.',
  onlyCredits: 'A credit filter must return only credit rows.',
  badPage: 'Page 0 is bad input in the query string. That is 400, not 422.',
};

test('your expected answers describe a healthy history', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the history answers the way a healthy bank should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the bank answered ${JSON.stringify(actual[k])} but a healthy bank answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
