import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan } from './test-plan.js';

// The facts live here too, so changing the starter data cannot make a wrong answer pass.
const areas = [
  { id: 'shipping-total', score: 20 },
  { id: 'double-submit', score: 15 },
  { id: 'confirmation-total', score: 12 },
  { id: 'address-validation', score: 12 },
  { id: 'place-order', score: 10 },
  { id: 'error-message', score: 9 },
  { id: 'order-history', score: 6 },
];
const tests = [
  { id: 't-total-unit', level: 'unit', minutes: 2, areas: ['shipping-total'], reqs: ['R2', 'R3'] },
  { id: 't-total-api', level: 'api', minutes: 4, areas: ['shipping-total'], reqs: ['R2', 'R3'] },
  { id: 't-total-ui', level: 'e2e', minutes: 9, areas: ['shipping-total', 'place-order'], reqs: ['R1', 'R2', 'R3'] },
  { id: 't-double-api', level: 'api', minutes: 5, areas: ['double-submit'], reqs: ['R5'] },
  { id: 't-double-ui', level: 'e2e', minutes: 12, areas: ['double-submit'], reqs: ['R5'] },
  { id: 't-confirm-ui', level: 'e2e', minutes: 14, areas: ['place-order', 'confirmation-total'], reqs: ['R1', 'R6'] },
  { id: 't-confirm-api', level: 'api', minutes: 5, areas: ['confirmation-total'], reqs: ['R6'] },
  { id: 't-address-api', level: 'api', minutes: 4, areas: ['address-validation'], reqs: ['R4'] },
  { id: 't-address-ui', level: 'e2e', minutes: 8, areas: ['address-validation'], reqs: ['R4'] },
  { id: 't-place-api', level: 'api', minutes: 4, areas: ['place-order'], reqs: ['R1'] },
  { id: 't-error-mock', level: 'e2e', minutes: 6, areas: ['error-message'], reqs: ['R8'] },
  { id: 't-history-api', level: 'api', minutes: 4, areas: ['order-history'], reqs: ['R7'] },
];
const budget = 30;
const allReqs = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8'];

function chosen() {
  assert.ok(plan && Array.isArray(plan.selected) && plan.selected.length > 0, 'plan.selected must be a list of test ids. It is empty now.');
  assert.equal(new Set(plan.selected).size, plan.selected.length, 'Each test id may appear only once in selected.');
  return plan.selected.map((id) => {
    const t = tests.find((x) => x.id === id);
    assert.ok(t, '"' + id + '" is not a candidate test. Use ids from candidateTests, for example t-total-api.');
    return t;
  });
}
const coveredAreas = (list) => new Set(list.flatMap((t) => t.areas));

test('the selected tests fit in the 30 minute budget and minutesUsed is right', () => {
  const total = chosen().reduce((n, t) => n + t.minutes, 0);
  assert.ok(total <= budget, 'Your tests take ' + total + ' minutes. The budget is ' + budget + '. Remove a test or swap one for a cheaper test.');
  assert.equal(plan.minutesUsed, total, 'minutesUsed must be the sum of the minutes of your selected tests. The sum is ' + total + '. You wrote ' + JSON.stringify(plan.minutesUsed) + '.');
});

test('every area with a score of 12 or more has a test', () => {
  const covered = coveredAreas(chosen());
  for (const a of areas.filter((x) => x.score >= 12)) {
    assert.ok(covered.has(a.id), 'The area "' + a.id + '" has a score of ' + a.score + ' but no selected test covers it. The high scores come first.');
  }
});

test('the highest-risk area is tested at two different levels', () => {
  const top = [...areas].sort((a, b) => b.score - a.score)[0];
  const levels = new Set(chosen().filter((t) => t.areas.includes(top.id)).map((t) => t.level));
  assert.ok(levels.size >= 2, 'The top risk is "' + top.id + '" (score ' + top.score + '). Test it at two levels, for example api and e2e. Levels you have: ' + JSON.stringify([...levels]));
});

test('end-to-end tests are at most 60 percent of the time', () => {
  const list = chosen();
  const total = list.reduce((n, t) => n + t.minutes, 0);
  const e2e = list.filter((t) => t.level === 'e2e').reduce((n, t) => n + t.minutes, 0);
  assert.ok(e2e <= total * 0.6, 'End-to-end tests take ' + e2e + ' of ' + total + ' minutes. They are slow, so keep them to 60 percent or less. Add a faster api or unit test instead.');
});

test('known gaps list exactly the uncovered areas, each with a reason', () => {
  const covered = coveredAreas(chosen());
  const uncovered = areas.map((a) => a.id).filter((id) => !covered.has(id)).sort();
  assert.ok(Array.isArray(plan.knownGaps), 'knownGaps must be a list.');
  const listed = plan.knownGaps.map((g) => g.areaId).sort();
  assert.deepEqual(listed, uncovered, 'knownGaps must name every uncovered area and no covered area. Uncovered in your plan: ' + JSON.stringify(uncovered) + '. You listed: ' + JSON.stringify(listed) + '.');
  for (const g of plan.knownGaps) {
    assert.ok(typeof g.reason === 'string' && g.reason.trim().length >= 15, 'Give a short reason (at least 15 characters) for the gap "' + g.areaId + '".');
  }
});

test('uncovered requirements match the selected tests', () => {
  const covered = new Set(chosen().flatMap((t) => t.reqs));
  const uncovered = allReqs.filter((r) => !covered.has(r));
  assert.ok(Array.isArray(plan.uncoveredRequirements), 'uncoveredRequirements must be a list of ids such as "R7".');
  assert.deepEqual([...plan.uncoveredRequirements].sort(), [...uncovered].sort(), 'Your selected tests cover ' + JSON.stringify([...covered].sort()) + '. So the uncovered requirements are ' + JSON.stringify(uncovered) + '. You wrote ' + JSON.stringify(plan.uncoveredRequirements) + '.');
});

test('the plan states at least two assumptions', () => {
  assert.ok(Array.isArray(plan.assumptions) && plan.assumptions.length >= 2, 'Write at least two assumptions. An assumption is something you believe but did not check.');
  for (const a of plan.assumptions) {
    assert.ok(typeof a === 'string' && a.trim().length >= 25 && /\s/.test(a.trim()), 'Each assumption needs a full sentence of at least 25 characters.');
  }
});
