import { test, expect } from '@playwright/test';

async function placeOrder(request, productId) {
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  await request.post('/api/cart', { data: { productId, qty: 1 } });
  const res = await request.post('/api/orders');
  return res.json();
}

test('ordering a Locator Cookbook gives an order with total 29', async ({ request }) => {
  const order = await placeOrder(request, 2);
  const list = await (await request.get('/api/orders')).json();
  const mine = list.orders.find((o) => o.id === order.id);
  expect(mine?.total).toBe(29);
});

test('ordering Selector Seeds gives an order with total 4.75', async ({ request }) => {
  const order = await placeOrder(request, 4);
  const list = await (await request.get('/api/orders')).json();
  const mine = list.orders.find((o) => o.id === order.id);
  expect(mine?.total).toBe(4.75);
});
