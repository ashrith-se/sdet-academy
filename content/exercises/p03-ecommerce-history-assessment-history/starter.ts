import { test, expect, type Page } from '@playwright/test';

// Project 3, milestone 5: order history.
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

async function signIn(page: Page) {
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
}

// Puts one poster in the cart and checks out. Each order needs its own checkoutId.
async function placeOrder(page: Page, checkoutId: string) {
  await page.request.post('/api/cart', { data: { productId: 1, qty: 1 } });
  const res = await page.request.post('/api/shop/checkout', { data: { checkoutId, address } });
  expect(res.status(), 'Setup failed: the order could not be placed.').toBe(201);
}

test('a customer with no orders sees an empty history', async ({ page }) => {
  await signIn(page);
  await page.goto('/shop/orders.html');
  await expect(page.getByTestId('order-count')).toHaveText('0 orders');
});

test('two orders are listed, newest first', async ({ page }) => {
  await signIn(page);
  await placeOrder(page, 'first');
  await placeOrder(page, 'second');
  await page.goto('/shop/orders.html');
  // 👉 YOUR TURN: write the count text the page shows for two orders. The first test shows the shape.
  const expectedCount = 'TODO';
  await expect(page.getByTestId('order-count')).toHaveText(expectedCount);
  await expect(page.getByTestId('order-row-SHOP-5001')).toBeVisible();
  await expect(page.getByTestId('shop-orders-list').locator('tr').first()).toHaveAttribute('data-testid', 'order-row-SHOP-5002');
});

test('the order number opens the confirmation page', async ({ page }) => {
  await signIn(page);
  await placeOrder(page, 'only');
  await page.goto('/shop/orders.html');
  await page.getByRole('link', { name: 'SHOP-5001' }).click();
  await expect(page).toHaveURL(/confirmation\.html\?order=SHOP-5001/);
  await expect(page.getByTestId('order-id')).toHaveText('SHOP-5001');
});

test('a signed-out visitor is asked to sign in', async ({ page }) => {
  await page.goto('/shop/orders.html');
  await expect(page.getByTestId('orders-message')).toHaveText('Please sign in first.');
});
