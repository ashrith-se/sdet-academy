import { test, expect } from '@playwright/test';

test('signing in shows the status message', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  // 👉 YOUR TURN 1: the page has TWO status areas. Make this locator match only the one that says "Signed in".
  await expect(page.getByRole('status')).toHaveText('Signed in');
});

test('the product name is in the table', async ({ page }) => {
  await page.goto('/shop.html');
  // 👉 YOUR TURN 2: the name is in the table AND in a card. Look only inside the table.
  await expect(page.getByText('Locator Cookbook')).toBeVisible();
});
