import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './searchCases.js';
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


test('the cases are well formed (and few)', () => {
  wellFormed(cases(), 6);
});
test('every case body check is strong: each expected has more than just a status', () => {
  for (const c of cases()) {
    assert.ok(Object.keys(c.expected).length > 1, 'Case "' + c.title + '" only checks the status. A broken search also answers 200, so this case can never fail for the bug you are hunting. Add a body field such as total.');
  }
});
test('there is a case where nothing matches', () => {
  assert.ok(cases().some((c) => c.expected.total === 0), 'Add a case where the term matches nothing and total is 0: that is its own equivalence class.');
});
test('every case passes against the healthy shop', async () => {
  for (const c of cases()) {
    const { problems } = await runCase(c);
    assert.deepEqual(problems, [], 'Case "' + c.title + '" does not match the shop. ' + problems.join('; ') + '. Read the requirement again and check the data.');
  }
});
