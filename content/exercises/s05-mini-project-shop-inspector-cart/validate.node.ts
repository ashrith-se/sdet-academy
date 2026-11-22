import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCart } from './robot.ts';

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


function shape(r) {
  assert.equal(typeof r, 'object', 'checkCart must return an object { name, passed, details }.');
  assert.equal(r.name, 'cart', "The result's name must be 'cart'.");
  assert.equal(typeof r.passed, 'boolean', '`passed` must be true or false.');
  assert.ok(typeof r.details === 'string' && r.details.length > 5, '`details` must be a short sentence saying what the robot saw.');
}
test('on the healthy shop the cart check passes', async () => {
  await fetch(BASE + '/__reset', { method: 'POST' });
  const r = await checkCart(BASE);
  shape(r);
  assert.equal(r.passed, true, 'The shop is healthy, so the check should pass. Details from your robot: ' + r.details);
});
test('it FAILS when the cart count is off by one (planted bug: cart-count-wrong)', async () => {
  const r = await using(withBug('cart-count-wrong'), () => checkCart(BASE));
  shape(r);
  assert.equal(r.passed, false, 'The count should be the sum of the quantities (2 + 1 = 3). Did you compare data.count with your own sum?');
});
test('it FAILS when the cart total is wrong', async () => {
  const r = await using(fakeShop({ wrongTotal: true }), () => checkCart(FAKE));
  assert.equal(r.passed, false, 'A wrong total costs real money. Compare data.total with the sum of price x qty.');
});
test('it FAILS when login is refused (cannot test the cart)', async () => {
  const r = await using(fakeShop({ rejectAll: true }), () => checkCart(FAKE));
  assert.equal(r.passed, false, 'If you cannot log in, the cart was never tested: that is a failed check, not a pass.');
});
test('it FAILS (and does not crash) when the shop is unreachable', async () => {
  const r = await using(fakeShop({ down: true }), () => checkCart(FAKE));
  shape(r);
  assert.equal(r.passed, false, 'Wrap the check in try/catch and report passed:false.');
});
test('it passes on a different healthy shop (no hardcoded answer)', async () => {
  const r = await using(fakeShop(), () => checkCart(FAKE));
  assert.equal(r.passed, true, 'A healthy shop must pass. ' + r.details);
});
