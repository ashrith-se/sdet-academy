import { test, expect } from '@playwright/test';

test('paging changes the first product', async ({ page }) => {
  await page.goto('/shop.html');
  const pageInfo = page.getByTestId('page-info');
  const firstName = page.locator('#rows tr').first().getByRole('cell').first();

  await expect(pageInfo).toHaveText('Page 1 of 4');
  await expect(firstName).toHaveText('Test Pyramid Poster');

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(pageInfo).toHaveText('Page 2 of 4');
  await expect(firstName).toHaveText('Async Hourglass');

  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(pageInfo).toHaveText('Page 1 of 4');
  await expect(firstName).toHaveText('Test Pyramid Poster');
});

test('a search leaves one page', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByLabel('Search products').fill('Mug');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByTestId('page-info')).toHaveText('Page 1 of 1');
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});
