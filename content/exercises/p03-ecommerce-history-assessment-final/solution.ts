import { test, expect } from '@playwright/test';

// FINAL ASSESSMENT for Project 3. You write the whole journey. The steps are in the instructions.
// The shop is reset before each test. The demo customer is user@example.test with Password123!
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

test('a customer finds a product, buys it and sees it in the history', async ({ page }) => {
  // 1. Sign in with the demo button.
  await page.goto('/shop/products.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.getByTestId('who')).toHaveText('Signed in as user@example.test');

  // 2. Filter gadgets that cost from 10 to 20. Two products match.
  await page.getByLabel('Category').selectOption('gadgets');
  await page.getByLabel('Minimum price').fill('10');
  await page.getByLabel('Maximum price').fill('20');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('2 products found');

  // 3. Open the product page and check the price.
  await page.getByRole('link', { name: 'Test Pyramid Poster' }).click();
  await expect(page.getByTestId('product-price')).toHaveText('$12.50');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  // 4. Check out. Subtotal 12.50 + shipping 5.00 = 17.50.
  await page.goto('/shop/checkout.html');
  await expect(page.getByTestId('checkout-total')).toHaveText('$17.50');
  await page.getByLabel('Full name').fill(address.fullName);
  await page.getByLabel('Street address').fill(address.street);
  await page.getByLabel('City').fill(address.city);
  await page.getByLabel('Postcode').fill(address.postcode);
  await page.getByLabel('Country').selectOption(address.country);
  await page.getByRole('button', { name: 'Place order' }).click();

  // 5. The confirmation.
  await expect(page).toHaveURL(/confirmation\.html\?order=SHOP-5001/);
  await expect(page.getByTestId('order-status')).toHaveText('Confirmed');
  await expect(page.getByTestId('order-total')).toHaveText('$17.50');

  // 6. The history lists the order.
  await page.goto('/shop/orders.html');
  await expect(page.getByTestId('order-count')).toHaveText('1 orders');
  await expect(page.getByTestId('order-row-SHOP-5001')).toBeVisible();
});

test('checkout refuses an empty address', async ({ page }) => {
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  await page.request.post('/api/cart', { data: { productId: 1, qty: 1 } });
  await page.goto('/shop/checkout.html');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByTestId('error-street')).toHaveText('Street address must be 3 to 80 characters long');
  await expect(page).toHaveURL(/checkout\.html/);
});
