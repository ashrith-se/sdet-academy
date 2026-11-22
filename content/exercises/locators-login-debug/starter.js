import { test, expect } from '@playwright/test';

test('user can log in (broken)', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  // FRAGILE: depends on the exact HTML position of the button
  await page.locator('div.form > div:nth-child(9) > button.btn-primary').click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});
