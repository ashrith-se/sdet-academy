import { test, expect } from '@playwright/test';

test('logging out returns to the login page', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');

  // The test slows the log out request by half a second, so the problem shows every time.
  await page.route('**/api/logout', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto('/account.html');
  await page.getByRole('button', { name: 'Log out' }).click();
  // 👉 YOUR TURN: this line reads the address once, before the page has moved.
  expect(page.url()).toContain('/login.html');
});
