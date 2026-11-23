import { test, expect, type APIRequestContext } from '@playwright/test';

type Order = { id: string; total: number };

async function placeOrder(request: APIRequestContext, productId: number): Promise<Order> {
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  await request.post('/api/cart', { data: { productId, qty: 1 } });
  const res = await request.post('/api/orders');
  return (await res.json()) as Order;
}

test('ordering a Locator Cookbook gives an order with total 29', async ({ request }) => {
  const order = await placeOrder(request, 2);
  const list = (await (await request.get('/api/orders')).json()) as { orders: Order[] };
  const mine = list.orders.find((o) => o.id === order.id);
  expect(mine?.total).toBe(29);
});

test('ordering Selector Seeds gives an order with total 4.75', async ({ request }) => {
  const order = await placeOrder(request, 4);
  const list = (await (await request.get('/api/orders')).json()) as { orders: Order[] };
  const mine = list.orders.find((o) => o.id === order.id);
  expect(mine?.total).toBe(4.75);
});
