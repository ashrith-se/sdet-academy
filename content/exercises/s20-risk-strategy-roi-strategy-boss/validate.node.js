import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './strategy.js';

// The facts live here too, so changing the starter data cannot make a wrong answer pass.
const areas = [
  { id: 'checkout', likelihood: 4, impact: 5 },
  { id: 'login', likelihood: 3, impact: 5 },
  { id: 'search', likelihood: 4, impact: 3 },
  { id: 'cart', likelihood: 3, impact: 4 },
  { id: 'orders-history', likelihood: 2, impact: 3 },
  { id: 'address-form', likelihood: 3, impact: 2 },
  { id: 'profile', likelihood: 2, impact: 2 },
  { id: 'promo-banner', likelihood: 2, impact: 1 },
];
const tests = [
  { id: 't-checkout-api', area: 'checkout', level: 'api', minutes: 5 },
  { id: 't-checkout-ui', area: 'checkout', level: 'e2e', minutes: 12 },
  { id: 't-login-api', area: 'login', level: 'api', minutes: 4 },
  { id: 't-login-ui', area: 'login', level: 'e2e', minutes: 10 },
  { id: 't-search-api', area: 'search', level: 'api', minutes: 3 },
  { id: 't-search-ui', area: 'search', level: 'e2e', minutes: 9 },
  { id: 't-cart-unit', area: 'cart', level: 'unit', minutes: 2 },
  { id: 't-cart-ui', area: 'cart', level: 'e2e', minutes: 11 },
  { id: 't-orders-api', area: 'orders-history', level: 'api', minutes: 4 },
  { id: 't-address-ui', area: 'address-form', level: 'e2e', minutes: 7 },
  { id: 't-profile-ui', area: 'profile', level: 'e2e', minutes: 8 },
  { id: 't-banner-ui', area: 'promo-banner', level: 'e2e', minutes: 6 },
];
const budget = 40;
const score = (a) => a.likelihood * a.impact;

function chosen() {
  assert.ok(Array.isArray(answer.selected) && answer.selected.length > 0, 'answer.selected must be a list of test ids. It is empty now.');
  const ids = answer.selected;
  assert.equal(new Set(ids).size, ids.length, 'Each test id may appear only once in selected.');
  return ids.map((id) => {
    const t = tests.find((x) => x.id === id);
    assert.ok(t, '"' + id + '" is not a candidate test. Use ids from candidateTests, for example t-checkout-api.');
    return t;
  });
}

test('the selected tests fit in the 40 minute budget', () => {
  const total = chosen().reduce((n, t) => n + t.minutes, 0);
  assert.ok(total <= budget, 'Your tests take ' + total + ' minutes. The budget is ' + budget + '. Remove a test or swap one for a cheaper test.');
});

test('every area with a risk score of 12 or more has a test', () => {
  const covered = new Set(chosen().map((t) => t.area));
  for (const a of areas.filter((x) => score(x) >= 12)) {
    assert.ok(covered.has(a.id), 'The area "' + a.id + '" has a risk score of ' + score(a) + ' but no selected test. High risk comes first.');
  }
});

test('the highest-risk area is tested at two different levels', () => {
  const top = [...areas].sort((a, b) => score(b) - score(a))[0];
  const levels = new Set(chosen().filter((t) => t.area === top.id).map((t) => t.level));
  assert.ok(levels.size >= 2, 'The top risk is "' + top.id + '" (score ' + score(top) + '). Test it at two levels, for example api and e2e. Levels you have: ' + JSON.stringify([...levels]));
});

test('end-to-end tests are at most 60 percent of the time', () => {
  const list = chosen();
  const total = list.reduce((n, t) => n + t.minutes, 0);
  const e2e = list.filter((t) => t.level === 'e2e').reduce((n, t) => n + t.minutes, 0);
  assert.ok(e2e <= total * 0.6, 'End-to-end tests take ' + e2e + ' of ' + total + ' minutes. They are slow, so keep them to 60 percent or less. Add a faster api or unit test instead.');
});

test('known gaps list exactly the areas with no test, each with a reason', () => {
  const covered = new Set(chosen().map((t) => t.area));
  const uncovered = areas.map((a) => a.id).filter((id) => !covered.has(id)).sort();
  assert.ok(Array.isArray(answer.knownGaps), 'knownGaps must be a list.');
  const listed = answer.knownGaps.map((g) => g.areaId).sort();
  assert.deepEqual(listed, uncovered, 'knownGaps must name every uncovered area and no covered area. Uncovered in your plan: ' + JSON.stringify(uncovered) + '. You listed: ' + JSON.stringify(listed) + '.');
  for (const g of answer.knownGaps) {
    assert.ok(typeof g.reason === 'string' && g.reason.trim().length >= 10 && g.reason.trim() !== g.areaId, 'Give a short reason (at least 10 characters) for the gap "' + g.areaId + '".');
  }
});

test('the break-even time is calculated from the supplied numbers', () => {
  const r = { manual: 45, auto: 3, runs: 20, build: 40, maint: 4 };
  const saved = ((r.manual - r.auto) * r.runs) / 60;
  const expected = Math.ceil(r.build / (saved - r.maint));
  assert.equal(answer.roi && answer.roi.breakEvenMonths, expected, 'Hours saved per month = (45 - 3) x 20 / 60 = ' + saved + '. Net = ' + saved + ' - 4 = ' + (saved - r.maint) + '. Months = 40 / ' + (saved - r.maint) + ' rounded up = ' + expected + '. You wrote ' + JSON.stringify(answer.roi && answer.roi.breakEvenMonths) + '.');
});
