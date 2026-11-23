import { test, expect } from '@playwright/test';

test.describe('login page', () => {
  test.beforeEach(async ({ page }) => {
    // 👉 YOUR TURN: open the login page here: await page.goto('/login.html');
  });

  test('a correct password shows a welcome message', async ({ page }) => {
    await expect(page).toHaveURL(/login\.html/);
    await page.getByLabel('Email').fill('user@example.test');
    await page.getByLabel('Password').fill('Password123!');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
  });

  test('a wrong password shows an error', async ({ page }) => {
    await expect(page).toHaveURL(/login\.html/);
    await page.getByLabel('Email').fill('user@example.test');
    await page.getByLabel('Password').fill('not-the-password');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
  });
});
