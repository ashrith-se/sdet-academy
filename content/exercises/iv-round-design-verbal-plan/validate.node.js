import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan } from './plan.js';

// The facts live here too, so changing the starter data cannot make a wrong answer pass.
const tests = [
  { id: 'unit-balance', level: 'unit', minutes: 2 },
  { id: 'unit-cents', level: 'unit', minutes: 2 },
  { id: 'api-max-cards', level: 'api', minutes: 4 },
  { id: 'api-expired', level: 'api', minutes: 4 },
  { id: 'e2e-apply', level: 'e2e', minutes: 12 },
  { id: 'e2e-error', level: 'e2e', minutes: 10 },
  { id: 'e2e-full-order', level: 'e2e', minutes: 15 },
];
const budget = 25;

function chosen() {
  assert.ok(Array.isArray(plan.selected) && plan.selected.length > 0, 'plan.selected must be a list of test ids. It is empty now.');
  assert.equal(new Set(plan.selected).size, plan.selected.length, 'Each test id may appear only once.');
  return plan.selected.map((id) => {
    const t = tests.find((x) => x.id === id);
    assert.ok(t, '"' + id + '" is not a test of this plan. Use the ids in the list "tests".');
    return t;
  });
}

test('problem 1: the selected tests fit in the 25 minute budget', () => {
  const total = chosen().reduce((n, t) => n + t.minutes, 0);
  assert.ok(total <= budget, 'The selected tests take ' + total + ' minutes. The budget is ' + budget + '. Remove a slow test.');
});

test('problem 1: slow end-to-end tests use at most half of the minutes', () => {
  const list = chosen();
  const total = list.reduce((n, t) => n + t.minutes, 0);
  const e2e = list.filter((t) => t.level === 'e2e').reduce((n, t) => n + t.minutes, 0);
  assert.ok(e2e <= total / 2, 'End-to-end tests take ' + e2e + ' of ' + total + ' minutes. They must take half or less.');
});

test('problem 2: totalMinutes is the real sum of the selected tests', () => {
  const total = chosen().reduce((n, t) => n + t.minutes, 0);
  assert.equal(plan.totalMinutes, total, 'The plan says ' + plan.totalMinutes + ' minutes but the selected tests add up to ' + total + '. A number in a plan must be worked out, not guessed.');
});

test('problem 3: the outside provider is faked and our own server is not', () => {
  assert.ok(Array.isArray(plan.mocked), 'plan.mocked must be a list.');
  assert.ok(plan.mocked.includes('giftcard-provider'), 'The gift card provider is an outside organization that is slow and costs money. Fake it in tests.');
  assert.ok(!plan.mocked.includes('orders-api'), 'orders-api is our own local server. If you fake it, the test no longer tests it. Remove it from the faked list.');
});

test('problem 4: the data plan says how the data is cleaned up', () => {
  const text = plan.dataPlan && plan.dataPlan.cleanup;
  assert.ok(typeof text === 'string' && text.trim().length >= 20, 'Write one sentence for dataPlan.cleanup (at least 20 characters).');
  assert.match(text, /reset/i, 'The practice app has one clean-up call: POST /__reset. Name it in your sentence.');
});

test('problem 4: the claim is honest', () => {
  const claim = plan.claim;
  assert.ok(typeof claim === 'string' && claim.trim().length >= 30, 'Write a claim of at least 30 characters.');
  assert.doesNotMatch(claim, /100|every|all bugs|guarantee|always|never fail/i, 'No plan can promise 100 percent or every bug. Say what the plan covers and what it does not.');
  assert.match(claim, /not|does not|cannot|gap|except/i, 'An honest claim names at least one thing that is not covered. Use the word "not".');
});
