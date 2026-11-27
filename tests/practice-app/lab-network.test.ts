import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { chromium, expect as pw } from '@playwright/test';
import type { Browser, BrowserContext, Page } from '@playwright/test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { networkLab } from '../../src/practice-app/labs/network-lab.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;
let app: Awaited<ReturnType<typeof startPracticeApp>>;
let browser: Browser;
const T = 60_000;
const api = (p: string, init?: RequestInit) => fetch(`${app.url}/api/lab/net${p}`, init);
const json = async (p: string, init?: RequestInit) => (await api(p, init)).json() as Promise<Json>;

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
  browser = await chromium.launch();
}, T);
afterAll(async () => {
  await browser?.close();
  await app.close();
}, T);
beforeEach(async () => {
  await fetch(app.url + '/__reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
});

const contexts: BrowserContext[] = [];
async function open(path: string, opts: { mutant?: string; setup?: (page: Page, ctx: BrowserContext) => Promise<unknown>; host?: string; sw?: 'allow' | 'block' } = {}) {
  const ctx = await browser.newContext({
    extraHTTPHeaders: opts.mutant ? { 'x-mutant': opts.mutant } : {},
    serviceWorkers: opts.sw ?? 'allow',
  });
  contexts.push(ctx);
  const page = await ctx.newPage();
  if (opts.setup) await opts.setup(page, ctx);
  const base = opts.host ? app.url.replace('127.0.0.1', opts.host) : app.url;
  await page.goto(base + path);
  return { page, ctx };
}
afterEach(async () => {
  for (const c of contexts.splice(0)) await c.close().catch(() => undefined);
}, T);

const ok = (items: unknown[], page = 1, pages = 1) => ({ status: 200, contentType: 'application/json', body: JSON.stringify({ items, page, pages, total: items.length }) });

describe('network lab: module', () => {
  it('has 10 net- mutants', () => {
    const ids = Object.keys(networkLab.mutants);
    expect(ids).toHaveLength(10);
    expect(ids.every((i) => i.startsWith('net-'))).toBe(true);
  });
});

describe('network lab: endpoints', () => {
  it('products: paging, search, simulate', async () => {
    const p1 = await json('/products?page=1');
    expect(p1).toMatchObject({ page: 1, pages: 3, total: 12 });
    expect(p1.items).toHaveLength(4);
    expect((await json('/products?page=3')).items[0].id).toBe(9);
    expect((await json('/products?q=pen')).items.map((i: { name: string }) => i.name)).toEqual(['Black Pen', 'Blue Pen', 'Green Pen', 'Pencil Case']);
    expect((await json('/products?q=zzz')).items).toEqual([]);
    expect((await json('/products?simulate=empty')).total).toBe(0);
    expect((await api('/products?simulate=500')).status).toBe(500);
    const r429 = await api('/products?simulate=429');
    expect(r429.status).toBe(429);
    expect(r429.headers.get('retry-after')).toBe('7');
    expect((await api('/products?simulate=401')).status).toBe(401);
    const bad = await api('/products?simulate=malformed');
    expect(bad.status).toBe(200);
    await expect(bad.json()).rejects.toThrow();
  });
  it('flaky fails twice then succeeds, and reset starts over', async () => {
    expect((await api('/flaky')).status).toBe(503);
    expect((await api('/flaky')).status).toBe(503);
    expect((await api('/flaky')).status).toBe(200);
    await fetch(app.url + '/__reset', { method: 'POST' });
    expect((await api('/flaky')).status).toBe(503);
  });
  it('suggest', async () => {
    expect((await json('/suggest?q=blue')).suggestions).toEqual(['Blue Notebook', 'Blue Pen']);
    expect((await json('/suggest?q=zzz')).suggestions).toEqual([]);
  });
  it('orders: validation, success, list', async () => {
    const post = (b: unknown) => api('/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
    const bad = await post({ name: '', productId: 1, qty: 2 });
    expect(bad.status).toBe(400);
    expect(Object.keys((await bad.json()).errors)).toEqual(['name', 'quantity']);
    const good = await post({ name: 'Sam', productId: 2, quantity: 3 });
    expect(good.status).toBe(201);
    expect((await good.json()).id).toBe('ORD-1001');
    expect((await json('/orders')).count).toBe(1);
  });
  it('profile, avatar, analytics, settings, hits', async () => {
    expect((await json('/profile')).name).toBe('Sam Rivers');
    const av = await api('/avatar.svg');
    expect(av.headers.get('content-type')).toContain('image/svg+xml');
    expect((await api('/analytics', { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' } })).status).toBe(204);
    expect((await json('/analytics')).count).toBe(1);
    const s = await api('/settings');
    expect(s.headers.get('set-cookie')).toContain('lab_session=');
    expect((await s.json()).theme).toBe('light');
    const h = await json('/hits');
    expect(h).toMatchObject({ profile: 1, "avatar.svg": 1, analytics: 2, settings: 1 });
  });
  it('cached: ETag, Cache-Control, 304, counters', async () => {
    const a = await api('/cached');
    expect(a.headers.get('etag')).toBe('"net-lab-v1"');
    expect(a.headers.get('cache-control')).toBe('public, max-age=60');
    const b = await api('/cached', { headers: { 'if-none-match': '"net-lab-v1"' } });
    expect(b.status).toBe(304);
    expect(await json('/cached-stats')).toEqual({ served: 1, notModified: 1 });
    expect((await api('/cached?mode=revalidate')).headers.get('cache-control')).toBe('no-cache');
  });
  it('cors headers follow ?allow', async () => {
    const o = { headers: { origin: 'http://localhost:1' } };
    expect((await api('/cors?allow=1', o)).headers.get('access-control-allow-origin')).toBe('http://localhost:1');
    expect((await api('/cors?allow=0', o)).headers.get('access-control-allow-origin')).toBeNull();
    const pre = await api('/cors?allow=1', { method: 'OPTIONS', headers: { origin: 'http://localhost:1' } });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-headers')).toBe('x-lab-token');
  });
  it('events stream ends with done', async () => {
    const text = await (await api('/events?count=2')).text();
    expect(text).toContain('data: update 1');
    expect(text).toContain('data: update 2');
    expect(text).toContain('event: done');
  });
  it('websocket echoes and ticks', async () => {
    const got: string[] = [];
    const ws = new WebSocket(app.url.replace('http', 'ws') + '/api/lab/net/ws');
    await new Promise<void>((resolve, reject) => {
      ws.onmessage = (e) => {
        got.push(String(e.data));
        if (got.length === 1) {
          ws.send('hi');
          ws.send('start');
        }
        if (got.length === 5) resolve();
      };
      ws.onerror = () => reject(new Error('ws error'));
    });
    ws.close();
    expect(got).toEqual(['Welcome', 'echo: hi', 'tick 1', 'tick 2', 'tick 3']);
  });
});

describe('network lab: products page', () => {
  it('healthy: spinner, list, pagination, search', async () => {
    const { page } = await open('/net-products.html');
    await pw(page.getByTestId('product-item')).toHaveCount(4);
    await pw(page.getByTestId('page-indicator')).toHaveText('Page 1 of 3');
    await page.getByTestId('next-button').click();
    await pw(page.getByTestId('page-indicator')).toHaveText('Page 2 of 3');
    await page.getByTestId('prev-button').click();
    await pw(page.getByTestId('page-indicator')).toHaveText('Page 1 of 3');
    await page.getByTestId('search-input').fill('pen');
    await page.getByTestId('search-button').click();
    await pw(page.getByTestId('product-item')).toHaveCount(4);
    await page.getByTestId('search-input').fill('zzz');
    await page.getByTestId('search-button').click();
    await pw(page.getByText('No products found')).toBeVisible();
    await pw(page.getByRole('status')).toBeHidden();
  }, T);
  it('spinner is visible while a response is delayed', async () => {
    const { page } = await open('/net-products.html', {
      setup: (p) => p.route('**/api/lab/net/products*', async (r) => { await new Promise((x) => setTimeout(x, 600)); await r.fulfill(ok([{ id: 1, name: 'Late', price: 1 }])); }),
    });
    await pw(page.getByRole('status')).toHaveText('Loading...');
    await pw(page.getByTestId('product-item')).toHaveCount(1);
    await pw(page.getByRole('status')).toBeHidden();
  }, T);
  it('shows "Still loading..." after 2 seconds', async () => {
    const { page } = await open('/net-products.html', {
      setup: (p) => p.route('**/api/lab/net/products*', async (r) => { await new Promise((x) => setTimeout(x, 2600)); await r.fulfill(ok([{ id: 1, name: 'Late', price: 1 }])); }),
    });
    await pw(page.getByRole('status')).toHaveText('Still loading...', { timeout: 4000 });
    await pw(page.getByTestId('product-item')).toHaveCount(1);
  }, T);
  it('mocked 500, 401, 429, malformed, abort and empty', async () => {
    const cases: Array<[string, (r: import('@playwright/test').Route) => Promise<void>, string]> = [
      ['500', (r) => r.fulfill({ status: 500, body: '{}' }), 'Error 500: Could not load products.'],
      ['401', (r) => r.fulfill({ status: 401, body: '{}' }), 'You are not signed in. Please sign in and try again.'],
      ['429', (r) => r.fulfill({ status: 429, headers: { 'retry-after': '9' }, body: '{}' }), 'Too many requests, try again in 9 seconds'],
      ['malformed', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"items": [' }), 'Something went wrong with the data'],
      ['abort', (r) => r.abort('failed'), 'Could not reach the server. Try again.'],
    ];
    for (const [, handler, text] of cases) {
      const { page } = await open('/net-products.html', { setup: (p) => p.route('**/api/lab/net/products*', handler) });
      await pw(page.getByRole('alert')).toHaveText(text);
      await pw(page.getByTestId('retry-button')).toBeVisible();
      await pw(page.getByRole('status')).toBeHidden();
    }
    const { page } = await open('/net-products.html', { setup: (p) => p.route('**/api/lab/net/products*', (r) => r.fulfill(ok([]))) });
    await pw(page.getByTestId('empty-state')).toHaveText('No products found');
  }, T);
  it('offline shows "You are offline"; retry after back online works', async () => {
    const { page, ctx } = await open('/net-products.html');
    await pw(page.getByTestId('product-item')).toHaveCount(4);
    await ctx.setOffline(true);
    await page.getByTestId('search-button').click();
    await pw(page.getByRole('alert')).toHaveText('You are offline');
    await ctx.setOffline(false);
    await page.getByTestId('retry-button').click();
    await pw(page.getByTestId('product-item')).toHaveCount(4);
  }, T);
  it('flaky source: retry works after two failures', async () => {
    const { page } = await open('/net-products.html?source=flaky');
    await pw(page.getByRole('alert')).toHaveText('Error 503: Could not load products.');
    await page.getByTestId('retry-button').click();
    await pw(page.getByRole('alert')).toHaveText('Error 503: Could not load products.');
    await page.getByTestId('retry-button').click();
    await pw(page.getByTestId('product-item')).toHaveCount(4);
    await pw(page.getByRole('alert')).toBeHidden();
  }, T);
  it('real simulate=429 and simulate=malformed work against the server', async () => {
    const a = await open('/net-products.html?simulate=429');
    await pw(a.page.getByRole('alert')).toHaveText('Too many requests, try again in 7 seconds');
    const b = await open('/net-products.html?simulate=malformed');
    await pw(b.page.getByRole('alert')).toHaveText('Something went wrong with the data');
  }, T);
  it('unmocked calls still reach the app when only one URL is mocked', async () => {
    const { page } = await open('/net-products.html', { setup: (p) => p.route('**/api/lab/net/products?page=1&q=none', (r) => r.fulfill(ok([]))) });
    await pw(page.getByTestId('product-item')).toHaveCount(4);
  }, T);

  const mutantCases: Array<[string, string, (page: Page, ctx: BrowserContext) => Promise<void>, (page: Page) => Promise<void>]> = [
    ['net-empty-state-missing', 'p', async (p) => { await p.route('**/api/lab/net/products*', (r) => r.fulfill(ok([]))); }, async (p) => { await pw(p.getByTestId('empty-state')).toBeVisible({ timeout: 1500 }); }],
    ['net-error-not-shown', 'p', async (p) => { await p.route('**/api/lab/net/products*', (r) => r.fulfill({ status: 500, body: '{}' })); }, async (p) => { await pw(p.getByRole('alert')).toBeVisible({ timeout: 1500 }); }],
    ['net-429-no-message', 'p', async (p) => { await p.route('**/api/lab/net/products*', (r) => r.fulfill({ status: 429, headers: { 'retry-after': '9' }, body: '{}' })); }, async (p) => { await pw(p.getByRole('alert')).toHaveText('Too many requests, try again in 9 seconds', { timeout: 1500 }); }],
    ['net-malformed-crash', 'p', async (p) => { await p.route('**/api/lab/net/products*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{' })); }, async (p) => { await pw(p.getByRole('alert')).toHaveText('Something went wrong with the data', { timeout: 1500 }); }],
  ];
  for (const [id, , setup, check] of mutantCases) {
    it(`healthy passes and ${id} is caught`, async () => {
      const healthy = await open('/net-products.html', { setup });
      await check(healthy.page);
      const bad = await open('/net-products.html', { setup, mutant: id });
      await expect(check(bad.page)).rejects.toThrow();
    }, T);
  }
  it('net-retry-does-nothing is caught', async () => {
    const scenario = async (mutant?: string) => {
      let n = 0;
      const { page } = await open('/net-products.html', {
        mutant,
        setup: (p) => p.route('**/api/lab/net/products*', (r) => (++n === 1 ? r.fulfill({ status: 500, body: '{}' }) : r.fulfill(ok([{ id: 1, name: 'Back', price: 1 }])))),
      });
      await page.getByTestId('retry-button').click();
      await pw(page.getByTestId('product-item')).toHaveCount(1, { timeout: 1500 });
    };
    await scenario();
    await expect(scenario('net-retry-does-nothing')).rejects.toThrow();
  }, T);
  it('net-pagination-wrong-page is caught', async () => {
    const scenario = async (mutant?: string) => {
      const { page } = await open('/net-products.html', { mutant });
      await pw(page.getByTestId('product-item')).toHaveCount(4);
      const req = page.waitForRequest((r) => r.url().includes('/products?page='));
      await page.getByTestId('next-button').click();
      expect(new URL((await req).url()).searchParams.get('page')).toBe('2');
      await pw(page.getByTestId('page-indicator')).toHaveText('Page 2 of 3', { timeout: 1500 });
    };
    await scenario();
    await expect(scenario('net-pagination-wrong-page')).rejects.toThrow();
  }, T);
  it('net-offline-no-message is caught', async () => {
    const scenario = async (mutant?: string) => {
      const { page, ctx } = await open('/net-products.html', { mutant });
      await pw(page.getByTestId('product-item')).toHaveCount(4);
      await ctx.setOffline(true);
      await page.getByTestId('search-button').click();
      await pw(page.getByRole('alert')).toHaveText('You are offline', { timeout: 1500 });
    };
    await scenario();
    await expect(scenario('net-offline-no-message')).rejects.toThrow();
  }, T);
});

describe('network lab: suggestions page', () => {
  const sug = (list: string[]) => ({ status: 200, contentType: 'application/json', body: JSON.stringify({ q: 'x', suggestions: list }) });
  it('healthy: list, empty, error, pick', async () => {
    const { page } = await open('/net-suggestions.html');
    await page.getByTestId('suggest-input').pressSequentially('blue');
    await pw(page.getByTestId('suggest-item')).toHaveCount(2);
    await page.getByTestId('suggest-item').first().getByRole('button').click();
    await pw(page.getByTestId('suggest-picked')).toHaveText('You picked: Blue Notebook');
    await page.getByTestId('suggest-input').fill('zzz');
    await pw(page.getByTestId('suggest-empty')).toHaveText('No suggestions');
    await page.route('**/api/lab/net/suggest*', (r) => r.fulfill({ status: 500, body: '{}' }));
    await page.getByTestId('suggest-input').fill('abc');
    await pw(page.getByRole('alert')).toHaveText('Could not load suggestions');
  }, T);
  it('net-suggest-race: newest answer must win', async () => {
    const scenario = async (mutant?: string) => {
      const { page } = await open('/net-suggestions.html', {
        mutant,
        setup: (p) =>
          p.route('**/api/lab/net/suggest*', async (r) => {
            if (new URL(r.request().url()).searchParams.get('q') === 'a') {
              await new Promise((x) => setTimeout(x, 1200));
              await r.fulfill(sug(['Stale answer']));
            } else await r.fulfill(sug(['Fresh answer']));
          }),
      });
      const input = page.getByTestId('suggest-input');
      await input.pressSequentially('a');
      await page.waitForTimeout(450); // debounce fired, slow request is pending
      await input.pressSequentially('b');
      await pw(page.getByTestId('suggest-item')).toHaveText('Fresh answer');
      await page.waitForTimeout(1500);
      await pw(page.getByTestId('suggest-item')).toHaveText('Fresh answer', { timeout: 1000 });
    };
    await scenario();
    await expect(scenario('net-suggest-race')).rejects.toThrow();
  }, T);
});

describe('network lab: checkout page', () => {
  const fill = async (page: Page, name = 'Sam', qty = '2') => {
    await page.getByLabel('Your name').fill(name);
    await page.getByLabel('Product').selectOption('2');
    await page.getByLabel('Quantity').fill(qty);
  };
  it('healthy: payload, confirmation, 400, 500, offline', async () => {
    const { page, ctx } = await open('/net-checkout.html');
    await fill(page);
    const req = page.waitForRequest((r) => r.url().endsWith('/api/lab/net/orders') && r.method() === 'POST');
    await page.getByTestId('place-order').click();
    expect((await req).postDataJSON()).toEqual({ name: 'Sam', productId: 2, quantity: 2 });
    await pw(page.getByTestId('order-id')).toHaveText('ORD-1001');
    await pw(page.getByTestId('order-confirmation')).toContainText('Order confirmed. Order id: ORD-1001');
    await fill(page, '', '0');
    await page.getByTestId('place-order').click();
    await pw(page.getByTestId('error-name')).toHaveText('Name is required');
    await pw(page.getByTestId('error-quantity')).toHaveText('Quantity must be a whole number from 1 to 10');
    await page.route('**/api/lab/net/orders', (r) => r.fulfill({ status: 500, body: '{}' }));
    await fill(page);
    await page.getByTestId('place-order').click();
    await pw(page.getByTestId('checkout-error')).toHaveText('Order failed. Please try again later.');
    await page.unroute('**/api/lab/net/orders');
    await ctx.setOffline(true);
    await page.getByTestId('place-order').click();
    await pw(page.getByTestId('checkout-error')).toHaveText('You are offline');
  }, T);
  it('net-payload-wrong is caught by waitForRequest', async () => {
    const scenario = async (mutant?: string) => {
      const { page } = await open('/net-checkout.html', { mutant });
      await fill(page);
      const req = page.waitForRequest('**/api/lab/net/orders');
      await page.getByTestId('place-order').click();
      expect((await req).postDataJSON()).toEqual({ name: 'Sam', productId: 2, quantity: 2 });
    };
    await scenario();
    await expect(scenario('net-payload-wrong')).rejects.toThrow();
  }, T);
  it('net-duplicate-submit-allowed is caught', async () => {
    const scenario = async (mutant?: string) => {
      let posts = 0;
      const { page } = await open('/net-checkout.html', {
        mutant,
        setup: (p) =>
          p.route('**/api/lab/net/orders', async (r) => {
            posts += 1;
            await new Promise((x) => setTimeout(x, 500));
            await r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 'ORD-9' }) });
          }),
      });
      await fill(page);
      await page.getByTestId('place-order').click();
      await page.evaluate(() => (document.getElementById('checkout-form') as HTMLFormElement).requestSubmit());
      await pw(page.getByTestId('order-id')).toHaveText('ORD-9');
      expect(posts).toBe(1);
    };
    await scenario();
    await expect(scenario('net-duplicate-submit-allowed')).rejects.toThrow();
  }, T);
});

describe('network lab: routing core APIs against the pages', () => {
  it('route.fetch + modify, route.continue, context.route, handler order, unroute', async () => {
    const ctx = await browser.newContext();
    contexts.push(ctx);
    // context.route applies to every page; the last registered handler runs first
    await ctx.route('**/api/lab/net/products*', async (route) => {
      const res = await route.fetch();
      const body = (await res.json()) as { items: Array<{ name: string }> };
      body.items[0]!.name = 'Changed by route.fetch';
      await route.fulfill({ response: res, json: body });
    });
    const page = await ctx.newPage();
    await page.goto(app.url + '/net-products.html');
    await pw(page.getByTestId('product-item').first()).toContainText('Changed by route.fetch');
    const order: string[] = [];
    const first = async (route: import('@playwright/test').Route) => { order.push('first'); await route.fallback(); };
    const second = async (route: import('@playwright/test').Route) => { order.push('second'); await route.continue({ headers: { ...route.request().headers(), 'x-lab': '1' } }); };
    await page.route('**/api/lab/net/products*', first);
    await page.route('**/api/lab/net/products*', second);
    await page.getByTestId('search-button').click();
    await pw(page.getByTestId('product-item').first()).toContainText('Blue Notebook');
    expect(order).toEqual(['second']); // continue ends the chain, so first never runs and the context route is skipped
    await page.unroute('**/api/lab/net/products*', second);
    await page.getByTestId('search-button').click();
    await pw(page.getByTestId('product-item').first()).toContainText('Changed by route.fetch');
    expect(order).toEqual(['second', 'first']);
  }, T);
});


describe('network lab: profile, cache, HAR', () => {
  it('profile healthy, analytics abort, avatar abort, profile 500', async () => {
    const a = await open('/net-profile.html');
    await pw(a.page.getByTestId('profile-name')).toHaveText('Sam Rivers');
    await pw(a.page.getByTestId('analytics-status')).toHaveText('Analytics sent');
    await pw(a.page.getByTestId('avatar')).toBeVisible();
    expect(await a.page.getByTestId('avatar').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);

    const b = await open('/net-profile.html', {
      setup: async (p) => {
        await p.route('**/api/lab/net/analytics', (r) => r.abort());
        await p.route('**/api/lab/net/avatar.svg', (r) => r.abort());
      },
    });
    await pw(b.page.getByTestId('analytics-status')).toHaveText('Analytics was blocked. The page still works.');
    await pw(b.page.getByTestId('avatar-fallback')).toHaveText('Avatar failed to load');
    await pw(b.page.getByTestId('profile-name')).toHaveText('Sam Rivers');
    expect(await json('/analytics')).toEqual({ count: 1 });

    const c = await open('/net-profile.html', { setup: (p) => p.route('**/api/lab/net/profile', (r) => r.fulfill({ status: 500, body: '{}' })) });
    await pw(c.page.getByRole('alert')).toHaveText('Could not load profile');
  }, T);
  it('image requests can be blocked by resource type', async () => {
    const { page } = await open('/net-profile.html', { setup: (p) => p.route('**/*', (r) => (r.request().resourceType() === 'image' ? r.abort() : r.fallback())) });
    await pw(page.getByTestId('avatar-fallback')).toBeVisible();
    await pw(page.getByTestId('profile-name')).toHaveText('Sam Rivers');
  }, T);
  it('cache: max-age serves from browser cache, no-cache revalidates with 304', async () => {
    const { page } = await open('/net-profile.html');
    await page.getByTestId('cache-button').click();
    await pw(page.getByTestId('cache-result')).toHaveText('Got: Hello from the cache lab (version 1)');
    await page.getByTestId('cache-button').click();
    await page.getByTestId('cache-stats-button').click();
    await pw(page.getByTestId('cache-stats')).toHaveText('Server sent the full body 1 times and answered 304 Not Modified 0 times');
    await fetch(app.url + '/__reset', { method: 'POST' });
    await page.getByTestId('cache-revalidate-button').click();
    await page.getByTestId('cache-revalidate-button').click();
    await page.getByTestId('cache-stats-button').click();
    await pw(page.getByTestId('cache-stats')).toContainText('answered 304 Not Modified 1 times');
  }, T);
  it('HAR: record with update:true, then replay without hitting the server', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'net-har-'));
    const har = join(dir, 'lab.har');
    try {
      const rec = await browser.newContext();
      const rp = await rec.newPage();
      await rp.routeFromHAR(har, { url: '**/api/lab/net/**', update: true });
      await rp.goto(app.url + '/net-har.html');
      await pw(rp.getByTestId('har-status')).toHaveText('All 3 calls finished');
      await pw(rp.getByTestId('har-settings')).toHaveText('Settings: theme light, language en');
      await rec.close();
      const text = readFileSync(har, 'utf8');
      expect(text).toContain('/api/lab/net/settings');
      const before = await json('/hits');
      expect(before).toMatchObject({ profile: 1, products: 1, settings: 1 });

      const rep = await browser.newContext();
      contexts.push(rep);
      const pp = await rep.newPage();
      await pp.routeFromHAR(har, { url: '**/api/lab/net/**', notFound: 'abort' });
      await pp.goto(app.url + '/net-har.html');
      await pw(pp.getByTestId('har-status')).toHaveText('All 3 calls finished');
      await pw(pp.getByTestId('har-profile')).toHaveText('Profile: Sam Rivers');
      expect(await json('/hits')).toMatchObject({ profile: 1, products: 1, settings: 1 });

      // a request that is not in the HAR file is aborted in strict mode
      const strict = await open('/net-har.html', { setup: (p) => p.routeFromHAR(har, { url: '**/api/lab/net/**', notFound: 'abort' }) });
      await pw(strict.page.getByTestId('har-status')).toHaveText('All 3 calls finished');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, T);
});

describe('network lab: realtime, service worker, CORS', () => {
  it('websocket: connect, echo, ticker', async () => {
    const { page } = await open('/net-realtime.html');
    await pw(page.getByTestId('ws-status')).toHaveText('Connected');
    await pw(page.getByTestId('ws-message').first()).toHaveText('Welcome');
    await page.getByTestId('ws-input').fill('hello');
    await page.getByTestId('ws-send').click();
    await pw(page.getByTestId('ws-message').nth(1)).toHaveText('echo: hello');
    await page.getByTestId('ws-ticker').click();
    await pw(page.getByTestId('ws-message')).toHaveCount(5);
    await pw(page.getByTestId('ws-message').last()).toHaveText('tick 3');
  }, T);
  it('websocket: routeWebSocket mocks the server', async () => {
    const { page } = await open('/net-realtime.html', {
      setup: (p) =>
        p.routeWebSocket(/\/api\/lab\/net\/ws$/, (ws) => {
          ws.send('Mock hello');
          ws.onMessage((m) => ws.send(`mock echo: ${String(m)}`));
        }),
    });
    await pw(page.getByTestId('ws-message').first()).toHaveText('Mock hello');
    await page.getByTestId('ws-input').fill('x');
    await page.getByTestId('ws-send').click();
    await pw(page.getByTestId('ws-message').nth(1)).toHaveText('mock echo: x');
  }, T);
  it('server-sent events list', async () => {
    const { page } = await open('/net-realtime.html');
    await page.getByTestId('sse-start').click();
    await pw(page.getByTestId('sse-message')).toHaveCount(3);
    await pw(page.getByTestId('sse-status')).toHaveText('Finished');
  }, T);
  it('service worker: network first, then service worker; block mode lets page.route see it', async () => {
    const { page } = await open('/net-sw.html');
    await pw(page.getByTestId('sw-status')).toHaveText('Service worker ready');
    await page.getByTestId('sw-fetch').click();
    await pw(page.getByTestId('sw-source')).toHaveText('Served from network');
    await page.getByTestId('sw-fetch').click();
    await pw(page.getByTestId('sw-source')).toHaveText('Served from service worker');

    let seen = 0;
    const blocked = await open('/net-sw.html', {
      sw: 'block',
      setup: (p) => p.route('**/api/lab/net/sw-data', async (r) => { seen += 1; await r.fulfill({ json: { message: 'Mocked' } }); }),
    });
    await blocked.page.getByTestId('sw-fetch').click();
    await pw(blocked.page.getByTestId('sw-message')).toHaveText('Mocked');
    await blocked.page.getByTestId('sw-fetch').click();
    await pw(blocked.page.getByTestId('sw-source')).toHaveText('Served from network');
    expect(seen).toBe(2);
  }, T);
  it('CORS: blocked without allow, allowed with allow=1, preflight', async () => {
    const cases: Array<[string, string]> = [
      ['/net-cors.html', 'CORS blocked'],
      ['/net-cors.html?allow=1', 'CORS allowed'],
      ['/net-cors.html?allow=1&preflight=1', 'CORS allowed'],
      ['/net-cors.html?allow=0&preflight=1', 'CORS blocked'],
    ];
    for (const [path, text] of cases) {
      const { page } = await open(path);
      await pw(page.getByTestId('target')).toHaveText(new RegExp(`^http://localhost:${new URL(app.url).port}/`));
      await page.getByTestId('cors-fetch').click();
      await pw(page.getByTestId('cors-result')).toContainText(text);
    }
    const { page } = await open('/net-cors.html?allow=1', { host: 'localhost' });
    await pw(page.getByTestId('target')).toContainText('http://127.0.0.1:');
    await page.getByTestId('cors-fetch').click();
    await pw(page.getByTestId('cors-result')).toContainText('CORS allowed');
  }, T);
});
