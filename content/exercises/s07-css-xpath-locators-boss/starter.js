import { test, expect } from '@playwright/test';

test('a search for Mug leaves one row and one card', async ({ page }) => {
  await page.goto('/shop.html');
  await page.locator('#search').fill('Mug');
  await page.locator('form[role="search"] button[type="submit"]').click();

  // 👉 YOUR TURN: replace the three TODO locators.
  const rows = page.locator('TODO');
  const cards = page.locator('TODO');
  const nameCell = page.locator('xpath=TODO');

  await expect(rows).toHaveCount(1);
  await expect(cards).toHaveCount(1);
  await expect(nameCell).toHaveText('Assertion Mug');
});

test('a search for a missing product leaves no rows', async ({ page }) => {
  await page.goto('/shop.html');
  await page.locator('#search').fill('zzzz');
  await page.locator('form[role="search"] button[type="submit"]').click();
  await expect(page.locator('#count')).toHaveText('0 products found');
  await expect(page.locator('#rows tr')).toHaveCount(0);
});
