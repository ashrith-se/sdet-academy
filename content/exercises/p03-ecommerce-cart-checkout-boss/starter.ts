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
  // 👉 YOUR TURN: POST to /api/shop/checkout with an empty address. Check status 422, code VALIDATION_ERROR and fields.fullName.
});

test('sending the same checkoutId twice makes only one order', async ({ request }) => {
  const headers = await loginAndFillCart(request);
  // 👉 YOUR TURN: send POST /api/shop/checkout twice with the same checkoutId. Then GET /api/shop/orders and check that there is 1 order.
});

test('the order total is the subtotal plus shipping', async ({ request }) => {
  const headers = await loginAndFillCart(request);
  // 👉 YOUR TURN: place the order, then read it again with GET /api/shop/orders/:id. Check subtotal 25, shipping 5 and total 30.
});
