import { describe, it, expect as vexpect, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, expect as pw, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { shopExt } from '../../src/practice-app/labs/shop-ext.js';

let app: Awaited<ReturnType<typeof startPracticeApp>>;
let browser: Browser;
const contexts: BrowserContext[] = [];

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
  browser = await chromium.launch({ headless: true });
}, 60_000);
afterAll(async () => {
  while (contexts.length) await contexts.pop()!.close();
  await browser?.close();
  await app?.close();
}, 30_000);
beforeEach(async () => {
  await fetch(app.url + '/__reset', { method: 'POST' });
  while (contexts.length) await contexts.pop()!.close();
});

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const ADDRESS = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

async function token(): Promise<string> {
  const r = await fetch(app.url + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  return ((await r.json()) as { token: string }).token;
}
async function call(method: string, path: string, t: string | null, body?: unknown, mutant?: string) {
  const headers: Record<string, string> = {};
  if (t) headers.authorization = `Bearer ${t}`;
  if (mutant) headers['x-mutant'] = mutant;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const r = await fetch(app.url + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, body: (text ? JSON.parse(text) : null) as J };
}
const addToCart = (t: string, productId: number, qty = 1) => call('POST', '/api/cart', t, { productId, qty });

async function open(path: string, mutant?: string, signIn = true): Promise<Page> {
  const ctx = await browser.newContext({ extraHTTPHeaders: mutant ? { 'x-mutant': mutant } : {} });
  contexts.push(ctx);
  const page = await ctx.newPage();
  if (signIn) await ctx.request.post(app.url + '/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  await page.goto(app.url + path);
  return page;
}

describe('registry and pages', () => {
  it('has 7 shop- mutants listed by /api/mutants', async () => {
    const ids = Object.keys(shopExt.mutants);
    vexpect(ids).toHaveLength(7);
    const all = (await (await fetch(app.url + '/api/mutants')).json()) as Record<string, string>;
    for (const id of ids) {
      vexpect(id.startsWith('shop-')).toBe(true);
      vexpect(all[id]).toBeTruthy();
    }
  });
  it('pages are served without external resources; lab index links them', async () => {
    for (const p of ['/shop/products.html', '/shop/product.html', '/shop/checkout.html', '/shop/confirmation.html', '/shop/orders.html']) {
      const html = await (await fetch(app.url + p)).text();
      vexpect(/(src|href)="https?:\/\//.test(html), p).toBe(false);
    }
    vexpect(await (await fetch(app.url + '/lab.html')).text()).toContain('/shop/products.html');
  });
});

describe('product API', () => {
  it('filters by category and price, sorts by price', async () => {
    const list = async (qs: string, mutant?: string) => (await call('GET', '/api/shop/products?' + qs, null, undefined, mutant)).body;
    vexpect((await list('category=books')).total).toBe(5);
    const mid = await list('minPrice=10&maxPrice=20&pageSize=50');
    vexpect(mid.items.every((p: J) => p.price >= 10 && p.price <= 20)).toBe(true);
    vexpect(mid.total).toBe(10);
    const asc = (await list('sort=price&order=asc&pageSize=50')).items.map((p: J) => p.price);
    vexpect(asc).toEqual([...asc].sort((a: number, b: number) => a - b));
    vexpect((await list('q=mug&category=gadgets')).total).toBe(1);
    vexpect((await call('GET', '/api/shop/products?minPrice=abc', null)).body.code).toBe('INVALID_QUERY');
    vexpect((await call('GET', '/api/shop/products?minPrice=20&maxPrice=10', null)).status).toBe(400);
  });
  it('product detail and 404', async () => {
    vexpect((await call('GET', '/api/shop/products/1', null)).body).toMatchObject({ id: 1, name: 'Test Pyramid Poster', price: 12.5 });
    vexpect((await call('GET', '/api/shop/products/999', null)).status).toBe(404);
    vexpect((await call('GET', '/api/shop/products/abc', null)).status).toBe(404);
  });
  it('mutants shop-filter-price-ignored, shop-sort-price-reversed, shop-product-page-wrong-price', async () => {
    const f = (await call('GET', '/api/shop/products?minPrice=10&maxPrice=20', null, undefined, 'shop-filter-price-ignored')).body;
    vexpect(f.total).toBe(24);
    const s = (await call('GET', '/api/shop/products?sort=price&order=asc', null, undefined, 'shop-sort-price-reversed')).body.items;
    vexpect(s[0].price).toBeGreaterThan(s[1].price);
    vexpect((await call('GET', '/api/shop/products/1', null, undefined, 'shop-product-page-wrong-price')).body.price).toBe(12);
  });
});

describe('checkout API', () => {
  it('needs login; empty cart gives 400; invalid address gives 422', async () => {
    vexpect((await call('POST', '/api/shop/checkout', null, { address: ADDRESS })).status).toBe(401);
    const t = await token();
    vexpect((await call('POST', '/api/shop/checkout', t, { address: ADDRESS })).body.code).toBe('CART_EMPTY');
    await addToCart(t, 1);
    const bad = await call('POST', '/api/shop/checkout', t, { address: { fullName: '', street: '', city: '', postcode: '!', country: 'XX' } });
    vexpect(bad.status).toBe(422);
    vexpect(Object.keys(bad.body.fields).sort()).toEqual(['city', 'country', 'fullName', 'postcode', 'street']);
    vexpect((await call('GET', '/api/cart', t)).body.count).toBe(1);
  });
  it('places an order: totals, shipping rule, cart cleared, history and confirmation', async () => {
    const t = await token();
    await addToCart(t, 1, 2); // 25.00 -> shipping 5
    const prev = (await call('GET', '/api/shop/checkout/preview', t)).body;
    vexpect(prev).toMatchObject({ subtotal: 25, shipping: 5, total: 30 });
    const r = await call('POST', '/api/shop/checkout', t, { checkoutId: 'a1', address: ADDRESS });
    vexpect(r.status).toBe(201);
    vexpect(r.body).toMatchObject({ id: 'SHOP-5001', subtotal: 25, shipping: 5, total: 30, status: 'Confirmed' });
    vexpect((await call('GET', '/api/cart', t)).body.count).toBe(0);
    vexpect((await call('GET', '/api/shop/orders/SHOP-5001', t)).body.total).toBe(30);
    vexpect((await call('GET', '/api/shop/orders/SHOP-9999', t)).status).toBe(404);
    await addToCart(t, 6); // 54.00 -> free shipping
    const r2 = await call('POST', '/api/shop/checkout', t, { checkoutId: 'a2', address: ADDRESS });
    vexpect(r2.body).toMatchObject({ subtotal: 54, shipping: 0, total: 54 });
    const hist = (await call('GET', '/api/shop/orders', t)).body.orders;
    vexpect(hist.map((o: J) => o.id)).toEqual(['SHOP-5002', 'SHOP-5001']);
  });
  it('same checkoutId sent twice (even at once) makes one order', async () => {
    const t = await token();
    await addToCart(t, 1);
    const [a, b] = await Promise.all([
      call('POST', '/api/shop/checkout', t, { checkoutId: 'dup', address: ADDRESS }),
      call('POST', '/api/shop/checkout', t, { checkoutId: 'dup', address: ADDRESS }),
    ]);
    vexpect([a.status, b.status].sort()).toEqual([200, 201]);
    vexpect(a.body.id).toBe(b.body.id);
    vexpect((await call('GET', '/api/shop/orders', t)).body.orders).toHaveLength(1);
  });
  it('mutants: address, confirmation total, double submit, history', async () => {
    const t = await token();
    await addToCart(t, 1);
    const empty = await call('POST', '/api/shop/checkout', t, { checkoutId: 'm1', address: {} }, 'shop-address-no-validation');
    vexpect(empty.status).toBe(201);
    vexpect((await call('GET', '/api/shop/orders/' + empty.body.id, t, undefined, 'shop-confirmation-wrong-total')).body.total).toBe(empty.body.total + 1);
    await addToCart(t, 1);
    const d1 = await call('POST', '/api/shop/checkout', t, { checkoutId: 'm2', address: ADDRESS }, 'shop-checkout-double-submit');
    const d2 = await call('POST', '/api/shop/checkout', t, { checkoutId: 'm2', address: ADDRESS }, 'shop-checkout-double-submit');
    vexpect(d1.body.id).not.toBe(d2.body.id);
    vexpect((await call('GET', '/api/shop/orders', t)).body.orders).toHaveLength(3);
    vexpect((await call('GET', '/api/shop/orders', t, undefined, 'shop-history-missing-order')).body.orders).toHaveLength(2);
  });
});

describe('shop extension UI', () => {
  it('filters page: category, price range, sort and clear', async () => {
    const p = await open('/shop/products.html');
    await pw(p.getByTestId('result-count')).toHaveText('24 products found');
    await p.getByLabel('Category').selectOption('books');
    await p.getByLabel('Minimum price').fill('15');
    await p.getByLabel('Maximum price').fill('30');
    await p.getByLabel('Sort').selectOption('price:desc');
    await p.getByRole('button', { name: 'Apply filters' }).click();
    await pw(p.getByTestId('result-count')).toHaveText('2 products found');
    await pw(p.getByTestId('product-list').getByRole('listitem').first()).toContainText('Locator Cookbook');
    await p.getByLabel('Maximum price').fill('abc');
    await p.getByRole('button', { name: 'Apply filters' }).click();
    await pw(p.getByTestId('filter-error')).toContainText('maxPrice must be a number');
    await p.getByRole('button', { name: 'Clear filters' }).click();
    await pw(p.getByTestId('result-count')).toHaveText('24 products found');
  });
  it('product page, cart, checkout with address errors, confirmation and history', async () => {
    const p = await open('/shop/products.html');
    await p.getByLabel('Search products').fill('pyramid');
    await p.getByRole('button', { name: 'Apply filters' }).click();
    await p.getByRole('link', { name: 'Test Pyramid Poster' }).click();
    await pw(p.getByTestId('product-price')).toHaveText('$12.50');
    await pw(p.getByTestId('product-category')).toHaveText('gadgets');
    await p.getByLabel('Quantity').fill('2');
    await p.getByRole('button', { name: 'Add to cart' }).click();
    await pw(p.getByTestId('cart-message')).toHaveText('Added 2 x Test Pyramid Poster to your cart.');
    await pw(p.getByTestId('cart-count')).toHaveText('2');
    await p.getByRole('link', { name: 'Go to checkout' }).click();
    await pw(p.getByTestId('checkout-total')).toHaveText('$30.00');
    await p.getByRole('button', { name: 'Place order' }).click();
    await pw(p.getByTestId('error-fullName')).toHaveText('Full name must be 2 to 60 characters long');
    await pw(p.getByTestId('error-country')).toHaveText('Choose a country');
    await p.getByLabel('Full name').fill('Test Buyer');
    await p.getByLabel('Street address').fill('1 Test Street');
    await p.getByLabel('City').fill('Testville');
    await p.getByLabel('Postcode').fill('TE1 1ST');
    await p.getByLabel('Country').selectOption('GB');
    await p.getByRole('button', { name: 'Place order' }).click();
    await p.waitForURL('**/shop/confirmation.html?order=*');
    await pw(p.getByRole('heading', { name: 'Order confirmation' })).toBeVisible();
    await pw(p.getByTestId('order-id')).toHaveText('SHOP-5001');
    await pw(p.getByTestId('order-total')).toHaveText('$30.00');
    await pw(p.getByTestId('order-address')).toContainText('Testville');
    await p.getByRole('link', { name: 'See my shop orders' }).click();
    await pw(p.getByTestId('order-count')).toHaveText('1 orders');
    await pw(p.getByTestId('order-row-SHOP-5001')).toContainText('$30.00');
  });
  it('double click on Place order makes one order; mutant makes two', async () => {
    for (const [mutant, expected] of [[undefined, 1], ['shop-checkout-double-submit', 2]] as const) {
      await fetch(app.url + '/__reset', { method: 'POST' });
      const p = await open('/shop/products.html', mutant);
      await p.getByLabel('Search products').fill('pyramid');
      await p.getByRole('button', { name: 'Apply filters' }).click();
      await p.getByRole('button', { name: 'Add Test Pyramid Poster to cart' }).click();
      await pw(p.getByTestId('list-message')).toHaveText('Test Pyramid Poster was added to your cart.');
      await p.goto(app.url + '/shop/checkout.html');
      await pw(p.getByTestId('checkout-total')).toHaveText('$17.50');
      await p.getByLabel('Full name').fill('Test Buyer');
      await p.getByLabel('Street address').fill('1 Test Street');
      await p.getByLabel('City').fill('Testville');
      await p.getByLabel('Postcode').fill('TE1 1ST');
      await p.getByLabel('Country').selectOption('GB');
      await p.getByRole('button', { name: 'Place order' }).dblclick();
      await p.waitForURL('**/shop/confirmation.html?order=*');
      await p.goto(app.url + '/shop/orders.html');
      await pw(p.getByTestId('order-count')).toHaveText(`${expected} orders`);
    }
  });
  it('signed-out checkout says to sign in', async () => {
    const p = await open('/shop/checkout.html', undefined, false);
    await pw(p.getByTestId('checkout-message')).toHaveText('Please sign in first.');
    await pw(p.getByRole('button', { name: 'Place order' })).toBeDisabled();
  });
});
