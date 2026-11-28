import { test, expect, type APIRequestContext } from '@playwright/test';

// Failure scenario: the Shop Inspector, rebuilt with Playwright. All three tests are green.
// But a teammate switched on three planted bugs and the inspector still said "all good".
// Make each test strong enough to fail when its feature is broken.
async function signIn(request: APIRequestContext): Promise<{ authorization: string }> {
  const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const { token } = (await res.json()) as { token: string };
  return { authorization: 'Bearer ' + token };
}

test('login works', async ({ request }) => {
  const good = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(good.status()).toBe(200);
  const bad = await request.post('/api/login', { data: { email: 'user@example.test', password: 'not-the-password' } });
  expect(bad.status(), 'A wrong password must be refused with 401.').toBe(401);
});

test('search works', async ({ request }) => {
  const res = await request.get('/api/products?q=mug');
  const body = (await res.json()) as { items: { name: string }[] };
  expect(body.items.length).toBeGreaterThan(0);
  for (const p of body.items) expect(p.name.toLowerCase(), 'Every result must contain the search word.').toContain('mug');
  const none = (await (await request.get('/api/products?q=zzz-no-such-product')).json()) as { items: unknown[] };
  expect(none.items, 'A search with no match must give an empty list.').toEqual([]);
});

test('the cart count works', async ({ request }) => {
  await request.post('/__reset');
  const headers = await signIn(request);
  await request.post('/api/cart', { headers, data: { productId: 1, qty: 2 } });
  await request.post('/api/cart', { headers, data: { productId: 5, qty: 1 } });
  const cart = (await (await request.get('/api/cart', { headers })).json()) as { count: number; total: number };
  // Your own sums are the oracle: 2 + 1 items, and 2 x 12.50 + 9.99 money.
  expect(cart.count).toBe(3);
  expect(Math.round(cart.total * 100) / 100).toBe(34.99);
});
