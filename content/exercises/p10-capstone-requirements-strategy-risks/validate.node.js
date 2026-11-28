import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scores, answer } from './risk-scores.js';

// The facts live here too, so changing the starter cannot make a wrong answer pass.
const areas = [
  { id: 'shipping-total', likelihood: 4, impact: 5 },
  { id: 'double-submit', likelihood: 3, impact: 5 },
  { id: 'confirmation-total', likelihood: 3, impact: 4 },
  { id: 'address-validation', likelihood: 4, impact: 3 },
  { id: 'place-order', likelihood: 2, impact: 5 },
  { id: 'error-message', likelihood: 3, impact: 3 },
  { id: 'order-history', likelihood: 2, impact: 3 },
];
const score = (a) => a.likelihood * a.impact;

test('every score is likelihood times impact', () => {
  for (const a of areas) {
    assert.equal(scores[a.id], score(a), 'Area "' + a.id + '": likelihood ' + a.likelihood + ' x impact ' + a.impact + ' = ' + score(a) + '. You wrote ' + JSON.stringify(scores[a.id]) + '. Multiply the two numbers, do not add them.');
  }
});

test('the top three areas are in the right order', () => {
  const ranked = [...areas].sort((a, b) => score(b) - score(a) || b.impact - a.impact).map((a) => a.id).slice(0, 3);
  assert.ok(Array.isArray(answer.top3), 'top3 must be a list of three area ids.');
  assert.deepEqual(answer.top3, ranked, 'Your top three are ' + JSON.stringify(answer.top3) + '. Highest score first. Scores 12 and 12 are equal, so the area with the higher impact goes first. Expected order: ' + JSON.stringify(ranked) + '.');
});

test('mustTest lists every area with a score of 12 or more', () => {
  const must = areas.filter((a) => score(a) >= 12).map((a) => a.id).sort();
  assert.ok(Array.isArray(answer.mustTest), 'mustTest must be a list of area ids.');
  assert.deepEqual([...answer.mustTest].sort(), must, 'Your list is ' + JSON.stringify([...answer.mustTest].sort()) + '. Use every area with a score of 12 or more, including 12 itself. Expected: ' + JSON.stringify(must) + '.');
});
