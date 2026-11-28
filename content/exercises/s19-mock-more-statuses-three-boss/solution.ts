import { test, expect } from '@playwright/test';

test('401: the page asks the user to sign in', async ({ page }) => {
  await page.route('**/api/lab/net/products*', (route) =>
    route.fulfill({ status: 401, json: { error: 'Unauthorized' } }),
  );
  await page.goto('/net-products.html');
  await expect(page.getByRole('alert')).toHaveText('You are not signed in. Please sign in and try again.');
});

test('409: the checkout shows that the order failed', async ({ page }) => {
  await page.route('**/api/lab/net/orders', (route) =>
    route.fulfill({ status: 409, json: { error: 'Order already exists' } }),
  );
  await page.goto('/net-checkout.html');
  await page.getByLabel('Your name').fill('Sam');
  await page.getByTestId('place-order').click();
  await expect(page.getByTestId('checkout-error')).toHaveText('Order failed. Please try again later.');
});

test('Next shows page 2 of 3', async ({ page }) => {
  // The mock answers with the page that the request asked for.
  await page.route('**/api/lab/net/products*', (route) => {
    const asked = Number(new URL(route.request().url()).searchParams.get('page') ?? '1');
    return route.fulfill({
      json: { items: [{ id: asked, name: `Item on page ${asked}`, price: 1 }], page: asked, pages: 3, total: 3, q: '' },
    });
  });
  await page.goto('/net-products.html');
  await expect(page.getByTestId('page-indicator')).toHaveText('Page 1 of 3');

  await page.getByTestId('next-button').click();
  await expect(page.getByTestId('page-indicator')).toHaveText('Page 2 of 3');
  await expect(page.getByTestId('product-item')).toHaveText('Item on page 2 - $1');
});
