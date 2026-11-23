import { test, expect } from '@playwright/test';

// Give each action only 3 seconds, so a wrong locator fails fast.
test.use({ actionTimeout: 3000 });

test('user can log in', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  // 👉 YOUR TURN: this locator finds nothing. Fix the name of the button.
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});
