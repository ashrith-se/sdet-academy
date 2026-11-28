import { test, expect } from '@playwright/test';

// Failure scenario: this test was written in a hurry. It fails, and it also has a second weakness.
test('the price filter shows only products from 10 to 20', async ({ page }) => {
  await page.goto('/shop/products.html');
  await page.getByLabel('Minimum price').fill('10');
  await page.getByLabel('Maximum price').fill('20');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('10 products found');
});
