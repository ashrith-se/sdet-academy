import { test, expect, type APIRequestContext } from '@playwright/test';

// Final task of lesson 2: check the order API. No browser opens, so this runs fast.
// Endpoints: POST /api/shop/checkout, GET /api/shop/orders, GET /api/shop/orders/:id
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

// Finished helper: signs in, puts 2 x Test Pyramid Poster (12.50 each) in the cart, and returns the sign-in header.
async function loginAndFillCart(request: APIRequestContext): Promise<{ authorization: string }> {
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const { token } = (await login.json()) as { token: string };
  const headers = { authorization: 'Bearer ' + token };
  await request.post('/api/cart', { headers, data: { productId: 1, qty: 2 } });
  return headers;
}

test('an empty address is refused with status 422 and field errors', async ({ request }) => {
  const headers = await loginAndFillCart(request);
  const res = await request.post('/api/shop/checkout', { headers, data: { address: {} } });
  expect(res.status(), 'An empty address must be refused with 422.').toBe(422);
  const body = (await res.json()) as { code: string; fields: Record<string, string> };
  expect(body.code).toBe('VALIDATION_ERROR');
  expect(body.fields.fullName).toBe('Full name must be 2 to 60 characters long');
});

test('sending the same checkoutId twice makes only one order', async ({ request }) => {
  const headers = await loginAndFillCart(request);
  const data = { checkoutId: 'double-click-1', address };
  const first = await request.post('/api/shop/checkout', { headers, data });
  const second = await request.post('/api/shop/checkout', { headers, data });
  expect(first.status()).toBe(201);
  expect(second.status(), 'The second send is the same order, so the shop answers 200, not 201.').toBe(200);
  const list = (await (await request.get('/api/shop/orders', { headers })).json()) as { orders: unknown[] };
  expect(list.orders, 'A double click must make one order, not two.').toHaveLength(1);
});

test('the order total is the subtotal plus shipping', async ({ request }) => {
  const headers = await loginAndFillCart(request);
  const placed = (await (await request.post('/api/shop/checkout', { headers, data: { address } })).json()) as { id: string };
  const order = (await (await request.get('/api/shop/orders/' + placed.id, { headers })).json()) as { subtotal: number; shipping: number; total: number };
  expect(order.subtotal).toBe(25);
  expect(order.shipping).toBe(5);
  expect(order.total, 'Total must be 25 + 5 = 30.').toBe(30);
});
