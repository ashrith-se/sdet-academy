import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairwise, pairsOf, allRows, type Factors } from './pairwise.ts';

// The checker lives here. It builds the pairs on its own, so the learner file cannot bend it.
function allPairs(factors: Factors): Set<string> {
  const names = Object.keys(factors);
  const out = new Set<string>();
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      for (const a of factors[names[i]]) {
        for (const b of factors[names[j]]) out.add(`${names[i]}=${a}|${names[j]}=${b}`);
      }
    }
  }
  return out;
}

const three: Factors = {
  browser: ['chromium', 'firefox', 'webkit'],
  system: ['windows', 'mac', 'linux'],
  language: ['en', 'de', 'fr'],
};
const mixed: Factors = { size: ['small', 'large'], color: ['red', 'green', 'blue'], mode: ['light', 'dark'] };

function coverCheck(factors: Factors, rows: Record<string, string>[]) {
  const covered = new Set(rows.flatMap((r) => pairsOf(r)));
  const missing = [...allPairs(factors)].filter((p) => !covered.has(p));
  assert.deepEqual(missing, [], 'These pairs are not covered by any row: ' + missing.slice(0, 3).join(', ') + '. Is the score the number of NEW pairs? A score of 0 never chooses a row.');
}

test('the full table has 27 rows', () => {
  assert.equal(allRows(three).length, 27, 'allRows must give every combination: 3 x 3 x 3 = 27. Do not change allRows.');
});

test('every pair of values is covered in the 3 x 3 x 3 table', () => {
  coverCheck(three, pairwise(three));
});

test('the reduced table is much smaller than the full table', () => {
  const rows = pairwise(three);
  assert.ok(rows.length >= 9, 'Fewer than 9 rows cannot cover 9 pairs of two factors. Check the score.');
  assert.ok(rows.length <= 12, 'You kept ' + rows.length + ' rows. A good reduction keeps about 10. The score must count only pairs that are NOT covered yet.');
});

test('it also works for a table with different factor sizes', () => {
  const rows = pairwise(mixed);
  coverCheck(mixed, rows);
  assert.ok(rows.length < 12, 'The full table has 12 rows. The reduced table must be smaller. You kept ' + rows.length + '.');
  assert.equal(new Set(rows.map((r) => JSON.stringify(r))).size, rows.length, 'Every chosen row must be different.');
});
