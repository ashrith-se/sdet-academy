import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runAllChecks } from './robot.js';

// ---- hidden validation: runs your robot for real, against the real shop, against planted bugs, and against a fake shop ----
const NAMES = ['Test Pyramid Poster','Locator Cookbook','Flaky Test Plush','Selector Seeds','Assertion Mug','Mock Server Kit','Async Hourglass','Fixture Planter','Page Object Puzzle','Trace Viewer Handbook','Retry Rubber Duck','Headless Lamp','Waiting Game Cards','Regression Herbs','Coverage Compass','Boundary Value Blocks','API Contract Novel','Mutation Testing Guide','Smoke Detector Mini','Sandbox Garden Gnome','Shift Left Sneakers Toy','CI Pipeline Pipes','Exploratory Magnifier','Bug Report Notebook'];
const PRICES = [12.5,29,15,4.75,9.99,54,21,18.25,13,34.5,6,27,8.5,5.5,19,22,16,31,24,11,14,17,7.25,10];
// A tiny in-memory fake shop (same API as the practice app) so the robot can be tested against bugs that are NOT planted in the real app.
function fakeShop(o = {}) {
  const P = NAMES.map((name, i) => ({ id: i + 1, name, price: PRICES[i], category: 'x', stock: 5 }));
  const cart = new Map();
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const view = () => {
    const items = [...cart].map(([id, qty]) => ({ productId: id, qty, price: P[id - 1].price }));
    const real = items.reduce((n, i) => n + i.qty, 0);
    const total = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
    return { items, count: real + (o.wrongCount ? 1 : 0), total: total + (o.wrongTotal ? 1 : 0) };
  };
  return async (input, init = {}) => {
    if (o.down) throw new TypeError('fetch failed');
    const u = new URL(typeof input === 'string' ? input : input.url);
    const method = (init.method ?? 'GET').toUpperCase();
    const body = init.body ? JSON.parse(init.body) : {};
    const auth = new Headers(init.headers).get('authorization');
    if (u.pathname === '/__reset') { cart.clear(); return json(200, { ok: true }); }
    if (u.pathname === '/api/login') {
      const ok = o.acceptAny ? !!body.password : body.email === 'user@example.test' && body.password === 'Password123!';
      return o.rejectAll || !ok ? json(401, { error: 'Invalid email or password' }) : json(200, { token: 't1' });
    }
    if (u.pathname === '/api/products') {
      const q = (u.searchParams.get('q') ?? '').trim().toLowerCase();
      let list = P;
      if (q && !o.ignoreQ) { list = P.filter((p) => p.name.toLowerCase().includes(q)); if (list.length === 0 && o.nomatchReturnsAll) list = P; }
      if (o.emptyAlways) list = [];
      return json(200, { items: list, total: list.length, page: 1, pageSize: 50 });
    }
    const pm = /^\/api\/products\/(\d+)$/.exec(u.pathname);
    if (pm) return P[Number(pm[1]) - 1] ? json(200, P[Number(pm[1]) - 1]) : json(404, { error: 'Not found' });
    if (u.pathname === '/api/cart') {
      if (auth !== 'Bearer t1') return json(401, { error: 'Unauthorized' });
      if (method === 'POST') { cart.set(Number(body.productId), (cart.get(Number(body.productId)) ?? 0) + Number(body.qty ?? 1)); return json(201, view()); }
      return json(200, view());
    }
    return json(404, { error: 'Not found' });
  };
}
// Run fn with a different fetch (restored afterwards). A fetch that adds the planted-bug header is `withBug(id)`.
async function using(impl, fn) {
  const saved = globalThis.fetch;
  globalThis.fetch = impl;
  try { return await fn(); } finally { globalThis.fetch = saved; }
}
function withBug(id) {
  const real = globalThis.fetch;
  return (input, init = {}) => { const h = new Headers(init.headers); h.set('x-mutant', id); return real(input, { ...init, headers: h }); };
}
const BASE = process.env.PRACTICE_URL;
const FAKE = 'http://fake.test';


function failedNames(rep) { return rep.checks.filter((c) => !c.passed).map((c) => c.name); }
function shape(rep) {
  assert.equal(typeof rep, 'object', 'runAllChecks must return a report object.');
  assert.deepEqual(rep.checks.map((c) => c.name), ['login', 'search', 'cart'], "checks must be named 'login', 'search', 'cart' in that order.");
  for (const c of rep.checks) {
    assert.equal(typeof c.passed, 'boolean', 'every check needs passed: true/false');
    assert.ok(typeof c.details === 'string' && c.details.length > 0, 'every check needs a details sentence');
  }
  const passed = rep.checks.filter((c) => c.passed).length;
  assert.equal(rep.passedCount, passed, 'passedCount must equal the number of passed checks.');
  assert.equal(rep.failedCount, rep.checks.length - passed, 'failedCount must equal the number of failed checks.');
  assert.equal(rep.summary, passed + '/' + rep.checks.length + ' checks passed', 'summary must read like "2/3 checks passed" and match the real counts.');
  assert.equal(rep.ok, passed === rep.checks.length, 'ok must be true only when every check passed.');
}
test('healthy shop: all three checks pass and the summary says so', async () => {
  await fetch(BASE + '/__reset', { method: 'POST' });
  const rep = await runAllChecks(BASE);
  shape(rep);
  assert.equal(rep.ok, true, 'Nothing is broken, so ok must be true. Failed: ' + JSON.stringify(rep.checks.filter((c) => !c.passed)));
  assert.equal(rep.summary, '3/3 checks passed');
});
for (const [bug, culprit] of [['login-accepts-any-password', 'login'], ['shop-search-ignored', 'search'], ['cart-count-wrong', 'cart']]) {
  test('planted bug ' + bug + ': the report fails and blames only "' + culprit + '"', async () => {
    const rep = await using(withBug(bug), () => runAllChecks(BASE));
    shape(rep);
    assert.equal(rep.ok, false, 'The shop has a planted bug (' + bug + '), so ok must be false. Is the robot really running the checks?');
    assert.deepEqual(failedNames(rep), [culprit], 'Only the "' + culprit + '" check should fail for this bug: a good report points at the right place.');
  });
}
test('all three bugs at once: three failures, summary 0/3', async () => {
  const rep = await using(withBug('login-accepts-any-password,shop-search-ignored,cart-count-wrong'), () => runAllChecks(BASE));
  shape(rep);
  assert.equal(rep.summary, '0/3 checks passed');
});
test('a check that throws does not stop the others', async () => {
  const rep = await using(fakeShop({ down: true }), () => runAllChecks(FAKE));
  shape(rep);
  assert.equal(rep.ok, false, 'An unreachable shop is not a pass.');
  assert.equal(rep.checks.length, 3, 'Even when everything fails you must still report all three checks.');
});
test('a different healthy shop passes, a different broken shop fails (no hardcoding)', async () => {
  const good = await using(fakeShop(), () => runAllChecks(FAKE));
  shape(good);
  assert.equal(good.ok, true, 'A healthy shop must pass: ' + JSON.stringify(good.checks.filter((c) => !c.passed)));
  const bad = await using(fakeShop({ wrongTotal: true, ignoreQ: true }), () => runAllChecks(FAKE));
  shape(bad);
  assert.deepEqual(failedNames(bad), ['search', 'cart'], 'ignoreQ breaks search and wrongTotal breaks cart: report both.');
});
