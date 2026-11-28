import { test, expect } from '@playwright/test';

// A teammate wrote this suite for the shop. The report is red.
// It has three planted problems. Find each one and fix the TEST. Do not change the shop.

test('the product list shows 4 products, even when the server is slow', async ({ page }) => {
  // This server answer takes about 3 seconds.
  await page.goto('/net-products.html?simulate=slow');
  await page.waitForTimeout(500);
  const count = await page.getByTestId('product-item').count();
  expect(count).toBe(4);
});

test('the product page shows the product name', async ({ page }) => {
  await page.goto('/shop/product.html?id=1');
  await expect(page.getByTestId('product-title')).toHaveText('Test Pyramid Poster');
});

test('the product page shows the price $12.50', async ({ page }) => {
  await page.goto('/shop/product.html?id=1');
  await expect(page.getByTestId('product-price')).toContainText('$12');
});
