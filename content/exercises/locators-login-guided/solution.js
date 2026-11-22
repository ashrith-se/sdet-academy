import { test, expect } from '@playwright/test';

test('user can log in', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});
