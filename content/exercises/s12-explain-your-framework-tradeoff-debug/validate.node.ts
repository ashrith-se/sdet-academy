import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tradeoffs } from './tradeoffs.ts';

test('the API set-up trade-off has the sentences in the right fields', () => {
  const t = tradeoffs[0];
  assert.equal(t.option, 's1', 'The option is what we CHOSE: s1 ("We create test data through the API...").');
  assert.equal(t.cost, 's2', 'The cost is what we GIVE UP: s2 (the set-up does not test the pages).');
  assert.equal(t.reason, 's3', 'The reason is why it is STILL RIGHT: s3 (faster and more stable).');
});

test('the page object trade-off has the sentences in the right fields', () => {
  const t = tradeoffs[1];
  assert.equal(t.option, 'p2', 'The option is what we CHOSE: p2 ("We use a page object for every page").');
  assert.equal(t.cost, 'p3', 'The cost is what we GIVE UP: p3 (one more layer to learn).');
  assert.equal(t.reason, 'p1', 'The reason is why it is STILL RIGHT: p1 (fix one file, not every test).');
});
