import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './present.js';
// The input and the truth live in this hidden file, so the supplied numbers cannot be bent.
const input = { manualMinutes: 40, autoMinutes: 10, runsPerMonth: 24, buildHours: 48, maintenanceHours: 4 };
const saved = ((input.manualMinutes - input.autoMinutes) * input.runsPerMonth) / 60;
const net = saved - input.maintenanceHours;
const months = Math.ceil(input.buildHours / net);
const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const okText = (s) => words(s) >= 4;
test('the numbers are worked out correctly', () => {
  assert.equal(answer.numbers.savedHours, saved, 'savedHours = (40 - 10) x 24 / 60 = ' + saved + '. You wrote ' + answer.numbers.savedHours + '.');
  assert.equal(answer.numbers.netHours, net, 'netHours = saved hours - maintenance hours = ' + net + '. You wrote ' + answer.numbers.netHours + '.');
  assert.equal(answer.numbers.breakEvenMonths, months, 'breakEvenMonths = 48 / ' + net + ' = ' + months + ' months. You wrote ' + answer.numbers.breakEvenMonths + '.');
});
test('the headline contains the break-even time', () => {
  assert.ok(okText(answer.headline), 'Write the headline as a full sentence of at least four words.');
  assert.ok(String(answer.headline).includes(String(months)) && /months/.test(answer.headline), 'The headline must contain the number ' + months + ' and the word "months".');
});
test('there are at least two assumptions, one risk and one gap', () => {
  assert.ok(Array.isArray(answer.assumptions) && answer.assumptions.length >= 2, 'Write at least two assumptions. A number without its source is a claim, not a fact.');
  assert.ok(Array.isArray(answer.risks) && answer.risks.length >= 1, 'Write at least one risk.');
  assert.ok(Array.isArray(answer.gaps) && answer.gaps.length >= 1, 'Write at least one gap. A named gap is a decision. A hidden gap is a surprise.');
  for (const t of [...answer.assumptions, ...answer.risks, ...answer.gaps])
    assert.ok(okText(t), 'Each item needs at least four words. This one is too short: "' + t + '".');
  const all = [...answer.assumptions, ...answer.risks, ...answer.gaps].map((t) => t.trim().toLowerCase());
  assert.equal(new Set(all).size, all.length, 'Every assumption, risk and gap must be a different text.');
});
test('the ask names the build hours', () => {
  assert.ok(okText(answer.ask), 'Write the ask as a full sentence.');
  assert.ok(/\b48\b/.test(answer.ask), 'The ask must contain the build hours (48) so the manager knows what is being approved.');
});
test('no sentence is longer than 30 words', () => {
  const texts = [answer.headline, answer.ask, ...answer.assumptions, ...answer.risks, ...answer.gaps];
  for (const t of texts) {
    for (const s of String(t).split(/[.!?]+\s+|[.!?]+$/).filter((x) => x.trim())) {
      assert.ok(words(s) <= 30, 'A sentence is longer than 30 words: "' + s.trim().slice(0, 60) + '...". Split it. Short sentences are easier to follow.');
    }
  }
});
