import { test, expect } from '@playwright/test';

test('user sees a welcome message after login', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').click();
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').click();
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});
