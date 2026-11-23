import { test as base, expect } from '@playwright/test';

type Fixtures = { authHeaders: { Authorization: string }; cartWithItem: string };

const test = base.extend<Fixtures>({
  authHeaders: async ({ request }, use) => {
    const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    const { token } = (await res.json()) as { token: string };
    await use({ Authorization: 'Bearer ' + token });
  },
  cartWithItem: async ({ request, authHeaders }, use) => {
    await request.post('/api/cart', { headers: authHeaders, data: { productId: 5, qty: 1 } });
    await use('Assertion Mug');
  },
});

test('the cart holds the product that the fixture added', async ({ request, authHeaders, cartWithItem }) => {
  const res = await request.get('/api/cart', { headers: authHeaders });
  const cart = (await res.json()) as { count: number; items: { name: string }[] };
  expect(cart.count).toBe(1);
  expect(cart.items[0].name).toBe(cartWithItem);
});
