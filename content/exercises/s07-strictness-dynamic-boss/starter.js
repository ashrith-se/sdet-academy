import { test, expect } from '@playwright/test';

test('paging changes the first product', async ({ page }) => {
  await page.goto('/shop.html');
  const pageInfo = page.getByTestId('page-info');
  const firstName = page.locator('#rows tr').first().getByRole('cell').first();

  await expect(pageInfo).toHaveText('Page 1 of 4');
  await expect(firstName).toHaveText('Test Pyramid Poster');

  // 👉 YOUR TURN 1: click Next, then check the page text and the first product.
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(pageInfo).toHaveText('TODO');
  await expect(firstName).toHaveText('TODO');

  // 👉 YOUR TURN 2: click Previous. The first product must be Test Pyramid Poster again.
});

test('a search leaves one page', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByLabel('Search products').fill('Mug');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByTestId('page-info')).toHaveText('Page 1 of 1');
  // 👉 YOUR TURN 3: check that the Next button is disabled.
});
