import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPage } from './people-page.js';

const base = process.env.PRACTICE_URL;

test('page 2 holds the second group of five people', async () => {
  const r = await readPage(base, 2);
  assert.equal(r.page, 2, `The answer says page ${r.page}, but you asked for page 2. Does the address use pageNumber?`);
  assert.deepEqual(
    r.names,
    ['Margaret Hamilton', 'Dennis Ritchie', 'Barbara Liskov', 'Tim Berners-Lee', 'Radia Perlman'],
    `Page 2 should start with Margaret Hamilton. You got: ${r.names.join(', ')}.`,
  );
});

test('the last page is page 5 and it ends with Yukihiro Matsumoto', async () => {
  const r = await readPage(base, 5);
  assert.equal(r.page, 5, `You asked for page 5 but the answer says page ${r.page}.`);
  assert.equal(r.totalPages, 5, `25 people with 5 on each page make 5 pages, but the answer says ${r.totalPages}.`);
  assert.equal(r.names.at(-1), 'Yukihiro Matsumoto', `The last person on page 5 should be Yukihiro Matsumoto. You got: ${r.names.at(-1)}.`);
});

test('page 1 still starts with Ada Lovelace', async () => {
  const r = await readPage(base, 1);
  assert.equal(r.names[0], 'Ada Lovelace', `Page 1 should start with Ada Lovelace. You got: ${r.names[0]}.`);
});
