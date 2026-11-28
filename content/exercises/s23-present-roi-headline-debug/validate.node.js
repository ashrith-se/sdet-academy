import { test } from 'node:test';
import assert from 'node:assert/strict';
import { headline } from './headline.js';
test('the headline uses the net hours', () => {
  assert.equal(headline({ savedHours: 20, netHours: 15, breakEvenMonths: 4 }), 'Saves 15 hours a month after maintenance. Pays back in 4 months.', 'The headline must say 15 hours (net), not 20 (before maintenance). The words "after maintenance" are only true for the net number.');
});
test('another result gives its own numbers', () => {
  assert.equal(headline({ savedHours: 12, netHours: 8, breakEvenMonths: 6 }), 'Saves 8 hours a month after maintenance. Pays back in 6 months.', 'Use the values from the result. Do not type numbers in the code.');
});
test('a plan that never pays back is said clearly', () => {
  assert.equal(headline({ savedHours: 2, netHours: -1, breakEvenMonths: null }), 'Does not pay back at this size.', 'When breakEvenMonths is null, return exactly: Does not pay back at this size.');
});
test('the words "null" and "NaN" never reach a slide', () => {
  const text = headline({ savedHours: 1, netHours: -2, breakEvenMonths: null });
  assert.ok(!/null|NaN|undefined/.test(text), 'The text shows "' + text + '". A slide must never show null, NaN or undefined.');
});
