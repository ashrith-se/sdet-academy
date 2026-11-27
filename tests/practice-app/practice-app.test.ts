import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { MUTANTS, activeMutants } from '../../src/practice-app/mutants.js';

let app: Awaited<ReturnType<typeof startPracticeApp>>;
const OK = { email: 'user@example.test', password: 'Password123!' };
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(app.url + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
});
afterAll(async () => {
  await app.close();
});
beforeEach(async () => {
  await post('/__reset', {});
});

describe('practice app', () => {
  it('binds to 127.0.0.1', () => {
    expect(new URL(app.url).hostname).toBe('127.0.0.1');
    expect(Number(new URL(app.url).port)).toBeGreaterThan(0);
  });
  it('health and home page', async () => {
    expect(await (await fetch(app.url + '/health')).json()).toMatchObject({ ok: true });
    const html = await (await fetch(app.url + '/')).text();
    expect(html).toContain('/login.html');
  });
  it('login page matches contract markup and has no external resources', async () => {
    const html = await (await fetch(app.url + '/login.html')).text();
    expect(html).toContain('<h1>Sign in</h1>');
    expect(html).toContain('<label for="email">Email</label>');
    expect(html).toContain('<label for="password">Password</label>');
    expect(html).not.toMatch(/https?:\/\//);
  });
  it('login success + token auth on /api/me', async () => {
    const res = await post('/api/login', OK);
    expect(res.status).toBe(200);
    const { token } = (await res.json()) as { token: string };
    const me = await fetch(app.url + '/api/me', { headers: { authorization: `Bearer ${token}` } });
    expect(await me.json()).toEqual({ email: OK.email, role: 'user' });
    expect((await fetch(app.url + '/api/me')).status).toBe(401);
    expect((await fetch(app.url + '/api/me', { headers: { authorization: 'Bearer bogus' } })).status).toBe(401);
  });
  it('login failure', async () => {
    const res = await post('/api/login', { ...OK, password: 'bad' });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Invalid email or password' });
  });
  it('mutants alter login behaviour; unknown ignored', async () => {
    const bad = { ...OK, password: 'bad' };
    expect((await post('/api/login', bad, { 'x-mutant': 'login-accepts-any-password' })).status).toBe(200);
    expect((await post('/api/login', bad, { cookie: 'mutant=login-accepts-any-password' })).status).toBe(200);
    const wrong = await post('/api/login', bad, { cookie: 'mutant=login-wrong-error-text' });
    expect(((await wrong.json()) as { error: string }).error).not.toBe('Invalid email or password');
    expect((await post('/api/login', bad, { cookie: 'mutant=does-not-exist' })).status).toBe(401);
    const flags = await fetch(app.url + '/api/flags', { headers: { cookie: 'mutant=login-no-success-message' } });
    expect(await flags.json()).toEqual({ mutants: ['login-no-success-message'] });
  });
  it('activeMutants ignores unknown ids', () => {
    expect([...activeMutants({ headers: { 'x-mutant': 'nope, shop-search-ignored' } })]).toEqual(['shop-search-ignored']);
    expect(Object.keys(MUTANTS)).toContain('cart-count-wrong');
  });
  it('products search, paging, detail; shop-search-ignored', async () => {
    const q = (await (await fetch(app.url + '/api/products?q=mug')).json()) as { total: number };
    expect(q.total).toBe(1);
    const paged = (await (await fetch(app.url + '/api/products?page=2&pageSize=5')).json()) as { items: unknown[]; page: number };
    expect(paged.items).toHaveLength(5);
    expect(paged.page).toBe(2);
    expect((await fetch(app.url + '/api/products/2')).status).toBe(200);
    expect((await fetch(app.url + '/api/products/9999')).status).toBe(404);
    const m = (await (await fetch(app.url + '/api/products?q=mug', { headers: { 'x-mutant': 'shop-search-ignored' } })).json()) as { total: number };
    expect(m.total).toBeGreaterThan(1);
  });
  it('cart, orders, cart-count-wrong, reset', async () => {
    expect((await post('/api/cart', { productId: 1 })).status).toBe(401);
    const { token } = (await (await post('/api/login', OK)).json()) as { token: string };
    const h = { authorization: `Bearer ${token}` };
    const added = (await (await post('/api/cart', { productId: 1, qty: 2 }, h)).json()) as { count: number; total: number };
    expect(added).toMatchObject({ count: 2, total: 25 });
    const wrong = (await (await post('/api/cart', { productId: 3 }, { ...h, 'x-mutant': 'cart-count-wrong' })).json()) as { count: number };
    expect(wrong.count).toBe(4);
    const del = (await (await fetch(app.url + '/api/cart/3', { method: 'DELETE', headers: h })).json()) as { count: number };
    expect(del.count).toBe(2);
    const order = await post('/api/orders', {}, h);
    expect(order.status).toBe(201);
    expect(((await order.json()) as { total: number }).total).toBe(25);
    expect((await post('/api/orders', {}, h)).status).toBe(400);
    await post('/__reset', {});
    expect((await fetch(app.url + '/api/me', { headers: h })).status).toBe(401);
  });
  it('close stops the server', async () => {
    const other = await startPracticeApp({ port: 0 });
    const port = Number(new URL(other.url).port);
    await other.close();
    await expect(fetch(`http://127.0.0.1:${port}/health`)).rejects.toThrow();
  });
});

describe('phase 3 additions', () => {
  const ADMIN = { email: 'admin@example.test', password: 'Admin123!' };
  const login = async (creds: typeof OK, headers: Record<string, string> = {}) => {
    const res = await post('/api/login', creds, headers);
    return { res, token: ((await res.json()) as { token?: string }).token ?? '' };
  };
  it('login sets an HttpOnly session cookie that works without a bearer header', async () => {
    const { res, token } = await login(OK);
    expect(res.headers.get('set-cookie')).toMatch(/session=.+HttpOnly/);
    const me = await fetch(app.url + '/api/me', { headers: { cookie: `session=${token}` } });
    expect(await me.json()).toEqual({ email: OK.email, role: 'user' });
  });
  it('admin role and 403 for normal users; mutant opens it', async () => {
    const a = await login(ADMIN);
    const u = await login(OK);
    const get = (t: string, h: Record<string, string> = {}) =>
      fetch(app.url + '/api/admin/users', { headers: { authorization: `Bearer ${t}`, ...h } });
    expect((await get(a.token)).status).toBe(200);
    expect((await get(u.token)).status).toBe(403);
    expect((await get(u.token, { 'x-mutant': 'admin-open-to-all' })).status).toBe(200);
  });
  it('logout ends the session; mutant keeps it', async () => {
    const { token } = await login(OK);
    await post('/api/logout', {}, { authorization: `Bearer ${token}` });
    expect((await fetch(app.url + '/api/me', { headers: { authorization: `Bearer ${token}` } })).status).toBe(401);
    const b = await login(OK);
    await post('/api/logout', {}, { authorization: `Bearer ${b.token}`, 'x-mutant': 'logout-keeps-session' });
    expect((await fetch(app.url + '/api/me', { headers: { authorization: `Bearer ${b.token}` } })).status).toBe(200);
  });
  it('signup validates; mutant accepts empty form', async () => {
    expect((await post('/api/signup', { name: '', email: 'x', terms: false })).status).toBe(400);
    expect((await post('/api/signup', { name: 'Ada', email: 'ada@example.test', terms: true })).status).toBe(201);
    expect((await post('/api/signup', {}, { 'x-mutant': 'signup-no-validation' })).status).toBe(201);
  });
  it('order history lists placed orders; mutant adds one dollar', async () => {
    const { token } = await login(OK);
    const auth = { authorization: `Bearer ${token}` };
    await post('/api/cart', { productId: 1 }, auth);
    await post('/api/orders', {}, auth);
    const list = async (h: Record<string, string> = {}) =>
      ((await (await fetch(app.url + '/api/orders', { headers: { ...auth, ...h } })).json()) as { orders: Array<{ total: number; status: string }> }).orders;
    const base = await list();
    expect(base).toHaveLength(1);
    expect(base[0]!.status).toBe('Placed');
    expect((await list({ 'x-mutant': 'orders-wrong-total' }))[0]!.total).toBe(base[0]!.total + 1);
  });
  it('report is quick by default; 500 mutant fails', async () => {
    expect((await fetch(app.url + '/api/report?ms=0')).status).toBe(200);
    expect((await fetch(app.url + '/api/report?ms=0', { headers: { 'x-mutant': 'report-api-500' } })).status).toBe(500);
  });
  it('new pages are served and listed on the home page', async () => {
    const home = await (await fetch(app.url + '/')).text();
    for (const p of ['account', 'admin', 'orders', 'signup', 'actions', 'report']) {
      expect(home).toContain(`/${p}.html`);
      expect((await fetch(`${app.url}/${p}.html`)).status).toBe(200);
    }
  });
  it('every mutant id is documented', () => {
    // 11 core defects + 12 (elements A) + 10 (elements B) + 14 (API) + 10 (network) + 12 (quality) + 10 (crm) + 7 (shop extras) + 9 (bank) + 9 (insurance) from the lab modules
    expect(Object.keys(MUTANTS)).toHaveLength(11 + 12 + 10 + 14 + 10 + 12 + 10 + 7 + 9 + 9);
    expect(Object.keys(MUTANTS).filter((id) => /^(lab|api|net)-/.test(id))).toHaveLength(46);
    expect(activeMutants({ headers: { 'x-mutant': 'report-slow' } }).has('report-slow')).toBe(true);
  });
});
