import { test } from 'node:test';
import assert from 'node:assert/strict';
import { observe, expected } from './crm-search.ts';

const base = process.env.PRACTICE_URL;
const truth = {
  total: 35,
  firstPageCount: 10,
  firstId: 1,
  searchLower: 4,
  searchUpper: 4,
  gbTotal: 7,
  onlyGb: true,
  leadInUs: 2,
  lastPageCount: 5,
  beyondLastCount: 0,
  beyondLastTotal: 35,
  pageSizeTooBig: 400,
};
const must = ['total', 'firstId', 'searchUpper', 'gbTotal', 'lastPageCount', 'beyondLastCount', 'pageSizeTooBig'];
const why = {
  total: 'The seed data has 35 customers.',
  firstId: 'The list is sorted by id, so page 1 starts with customer 1.',
  searchUpper: 'A search ignores letter case. AVA finds the same 4 customers as ava.',
  gbTotal: 'Each of the five countries has 7 customers.',
  lastPageCount: '35 customers with 10 per page: 10 + 10 + 10 + 5. Page 4 has 5.',
  beyondLastCount: 'A page past the end is not an error. It has an empty list.',
  pageSizeTooBig: 'The page size may be 1 to 50. Bad query text is 400.',
  firstPageCount: 'A full page has 10 customers.',
  searchLower: 'The seed has 4 customers with ava in the name or email.',
  onlyGb: 'A country filter must return only that country.',
  leadInUs: 'Two customers are leads in the US.',
  beyondLastTotal: 'The total counts all matches, also on an empty page.',
};

test('your expected answers describe a healthy list', () => {
  for (const k of must) {
    assert.deepEqual(expected[k], truth[k], `${k}: you wrote ${JSON.stringify(expected[k])}. ${why[k]}`);
  }
});

test('the list answers the way a healthy CRM should', async () => {
  const actual = await observe(base);
  for (const [k, v] of Object.entries(truth)) {
    assert.deepEqual(actual[k], v, `${k}: the CRM answered ${JSON.stringify(actual[k])} but a healthy CRM answers ${JSON.stringify(v)}. ${why[k]}`);
  }
});
