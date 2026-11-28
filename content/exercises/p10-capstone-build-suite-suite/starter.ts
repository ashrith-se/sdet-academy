import { test, expect } from '@playwright/test';

// One file, three tests: a UI test, an API test and a network-mock test.
// The academy runs ONE learner file for each exercise, so the whole suite lives here.
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

// 👉 YOUR TURN 1: clean-up. After every test, put the practice app back to its start.
// The reset call is POST /__reset. It also logs everyone out.
test.afterEach(async ({ request }) => {
  // TODO
});

test('UI: two posters cost $30.00 and the confirmation shows the same total', async ({ page }) => {
  // Set-up with the API. page.request shares its cookies with the page, so the page is signed in.
  const login = await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(login.ok()).toBeTruthy();
  const { token } = await login.json();
  const add = await page.request.post('/api/cart', { headers: { authorization: `Bearer ${token}` }, data: { productId: 1, qty: 2 } });
  expect(add.ok()).toBeTruthy();

  await page.goto('/shop/checkout.html');
  await expect(page.getByTestId('checkout-total')).toHaveText('TODO'); // 👉 YOUR TURN 2: 2 x $12.50 plus shipping
  await page.getByLabel('Full name').fill(address.fullName);
  await page.getByLabel('Street address').fill(address.street);
  await page.getByLabel('City').fill(address.city);
  await page.getByLabel('Postcode').fill(address.postcode);
  await page.getByLabel('Country').selectOption(address.country);
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByRole('heading', { name: 'Order confirmation' })).toBeVisible();
  // 👉 YOUR TURN 3: the confirmation must show the same total.
  await expect(page.getByTestId('order-total')).toHaveText('TODO');
});

test('API: an empty address is refused and a good order shows in the history', async ({ request }) => {
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const { token } = await login.json();
  const headers = { authorization: `Bearer ${token}` };
  await request.post('/api/cart', { headers, data: { productId: 1, qty: 2 } });

  const bad = await request.post('/api/shop/checkout', { headers, data: { address: {} } });
  // 👉 YOUR TURN 4: which status does the shop answer for an empty address?
  expect(bad.status()).toBe(0);

  const good = await request.post('/api/shop/checkout', { headers, data: { checkoutId: 'suite-1', address } });
  expect(good.status()).toBe(201);
  const order = await good.json();

  const history = await request.get('/api/shop/orders', { headers });
  const { orders } = await history.json();
  // 👉 YOUR TURN 5: how many orders must the history hold?
  expect(orders).toHaveLength(0);
  expect(orders[0].id).toBe(order.id);
});

test('mock: when the product list fails, the page shows an error and a Retry button', async ({ page }) => {
  // 👉 YOUR TURN 6: answer the products request with status 500 and a small JSON body.
  await page.route('**/api/lab/net/products*', async (route) => {
    // TODO
  });
  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toHaveText('TODO'); // 👉 YOUR TURN 7: the text of the error banner
  await expect(page.getByTestId('retry-button')).toBeVisible();
});
