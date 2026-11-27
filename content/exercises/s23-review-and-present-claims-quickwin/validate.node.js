import { test } from 'node:test';
import assert from 'node:assert/strict';
import { note } from './claims.js';

// The real numbers live here too, so changing them in the starter cannot make a wrong note pass.
const metrics = { runMinutes: 42, flakyRatePercent: 5, hoursSavedPerMonth: 14, uncoveredAreas: ['profile', 'promo-banner'] };

test('the note has at least three claims, each with a unit', () => {
  assert.ok(Array.isArray(note.claims) && note.claims.length >= 3, 'Keep at least three claims.');
  for (const c of note.claims) assert.ok(String(c.unit || '').trim(), 'The claim "' + c.metric + '" needs a unit. A number without a unit is unclear.');
});

test('every claim number matches the real metric', () => {
  for (const c of note.claims) {
    assert.ok(c.metric in metrics, 'The metric "' + c.metric + '" does not exist. Use a name from metrics.');
    assert.equal(c.value, metrics[c.metric], 'The claim "' + c.metric + '" says ' + c.value + ' but the real number is ' + metrics[c.metric] + '. Never put a number in a note that you cannot prove.');
  }
});

test('known gaps name areas that are really untested', () => {
  assert.ok(Array.isArray(note.knownGaps) && note.knownGaps.length >= 1, 'Name at least one known gap. A note with no gaps hides the risk.');
  for (const g of note.knownGaps) assert.ok(metrics.uncoveredAreas.includes(g), '"' + g + '" is not an untested area. The untested areas are: ' + metrics.uncoveredAreas.join(', ') + '.');
});
