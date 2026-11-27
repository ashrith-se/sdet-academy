import { test, expect } from '@playwright/test';

test('a shopping trip from empty cart to order history', async ({ request }) => {
  await request.post('/__reset');
  await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

  // 👉 YOUR TURN: replace each 0 with the expected value.
  // An empty cart cannot be ordered.
  const empty = await request.post('/api/orders');
  expect(empty.status()).toBe(400);
  expect((await empty.json()).error).toBe('Cart is empty');

  // Add 2 posters (product 1, price 12.50) and 1 mug (product 5, price 9.99).
  const first = await request.post('/api/cart', { data: { productId: 1, qty: 2 } });
  expect(first.status()).toBe(201);
  await request.post('/api/cart', { data: { productId: 5, qty: 1 } });

  const cart = await (await request.get('/api/cart')).json();
  expect(cart.count).toBe(3);
  expect(cart.total).toBe(34.99);

  // Place the order. The answer holds the order, with the status Placed.
  const order = await request.post('/api/orders');
  expect(order.status()).toBe(201);
  const placed = await order.json();
  expect(placed.status).toBe('Placed');
  expect(placed.total).toBe(34.99);

  // The history shows the same order with the same total. The cart is empty again.
  const history = await (await request.get('/api/orders')).json();
  expect(history.orders.map((o : { id: string }) => o.id)).toEqual([placed.id]);
  expect(history.orders[0].total).toBe(placed.total);
  expect((await (await request.get('/api/cart')).json()).count).toBe(0);
});
