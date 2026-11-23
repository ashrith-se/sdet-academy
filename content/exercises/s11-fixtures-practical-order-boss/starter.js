import { test as base, expect } from '@playwright/test';

const test = base.extend({
  authHeaders: async ({ request }, use) => {
    const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    const { token } = await res.json();
    await use({ Authorization: 'Bearer ' + token });
  },
  cartWithItem: async ({ request, authHeaders }, use) => {
    await request.post('/api/cart', { headers: authHeaders, data: { productId: 5, qty: 1 } });
    await use('Assertion Mug');
  },
  // cartWithItem is listed so that it runs first.
  placedOrder: async ({ request, authHeaders, cartWithItem }, use) => {
    // 👉 YOUR TURN: place the order with POST /api/orders (send authHeaders), then give the order JSON to the test.
    await use({ id: 'none', total: 0, items: [] });
  },
});

test('the order has the right total', async ({ placedOrder }) => {
  expect(placedOrder.total).toBe(9.99);
  expect(placedOrder.items).toHaveLength(1);
});

test('the order shows in the order list with the same total', async ({ request, authHeaders, placedOrder }) => {
  const list = await (await request.get('/api/orders', { headers: authHeaders })).json();
  const mine = list.orders.find((o) => o.id === placedOrder.id);
  expect(mine?.total).toBe(9.99);
});

test('the cart is empty after the order', async ({ request, authHeaders, placedOrder }) => {
  expect(placedOrder.id).toMatch(/^ORD-/);
  const cart = await (await request.get('/api/cart', { headers: authHeaders })).json();
  expect(cart.count).toBe(0);
});
