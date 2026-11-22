import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './loginCases.js';
const BASE = process.env.PRACTICE_URL;
// Runs learner-written test cases against the real shop. Each case: { title, type, request: { method, path, body }, expected: { status, ...bodyFieldsOrHasToken } }
async function runCase(c) {
  const req = c.request ?? {};
  const res = await fetch(BASE + req.path, {
    method: req.method ?? 'GET',
    headers: req.body === undefined ? {} : { 'content-type': 'application/json' },
    body: req.body === undefined ? undefined : JSON.stringify(req.body),
  });
  const body = await res.json().catch(() => null);
  const actual = { status: res.status, ...(body && typeof body === 'object' ? body : {}) };
  if (body && typeof body.token === 'string') actual.hasToken = true;
  const problems = [];
  for (const [k, want] of Object.entries(c.expected ?? {})) {
    if (actual[k] !== want) problems.push(k + ': expected ' + JSON.stringify(want) + ' but the shop answered ' + JSON.stringify(actual[k]));
  }
  return { problems, actual };
}
function wellFormed(list, max) {
  assert.ok(Array.isArray(list) && list.length > 0, 'cases() must return a non-empty array of test cases.');
  assert.ok(list.length <= max, 'Keep it focused: at most ' + max + ' cases (you wrote ' + list.length + ').');
  const titles = new Set();
  for (const c of list) {
    assert.ok(typeof c.title === 'string' && c.title.trim().length >= 8, 'Every case needs a descriptive title (at least 8 characters).');
    assert.ok(!titles.has(c.title), 'Duplicate title: "' + c.title + '". Each case checks one distinct thing.');
    titles.add(c.title);
    assert.ok(['positive', 'negative', 'boundary'].includes(c.type), 'Case "' + c.title + '": type must be positive, negative or boundary.');
    assert.ok(c.request && typeof c.request.path === 'string' && c.request.path.startsWith('/'), 'Case "' + c.title + '": request.path must start with /.');
    assert.ok(c.expected && typeof c.expected.status === 'number', 'Case "' + c.title + '": expected needs a numeric status.');
  }
}


test('the cases are well formed and cover positive and negative paths', () => {
  const list = cases();
  wellFormed(list, 8);
  assert.ok(list.length >= 3, 'Write at least 3 cases.');
  assert.ok(list.some((c) => c.type === 'positive'), 'You need at least one positive case.');
  assert.ok(list.filter((c) => c.type === 'negative').length >= 2, 'You need at least two negative cases (for example wrong password AND unknown email).');
});
test('every case passes against the healthy shop', async () => {
  for (const c of cases()) {
    const { problems } = await runCase(c);
    assert.deepEqual(problems, [], 'Case "' + c.title + '" does not match the shop: ' + problems.join('; '));
  }
});
