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
  const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(res.status()).toBe(200);
});

test('search works', async ({ request }) => {
  const res = await request.get('/api/products?q=mug');
  const body = (await res.json()) as { items: { name: string }[] };
  expect(body.items.length).toBeGreaterThan(0);
});

test('the cart count works', async ({ request }) => {
  await request.post('/__reset');
  const headers = await signIn(request);
  await request.post('/api/cart', { headers, data: { productId: 1, qty: 2 } });
  await request.post('/api/cart', { headers, data: { productId: 5, qty: 1 } });
  const cart = (await (await request.get('/api/cart', { headers })).json()) as { count: number; total: number };
  expect(cart.count).toBeGreaterThan(0);
});
