import { test, expect } from '@playwright/test';

test('user can log in', async ({ page }) => {
  await page.goto('/login.html');

  // TODO 1: fill the Email field (use getByLabel) with user@example.test

  // TODO 2: fill the Password field (use getByLabel) with Password123!

  // TODO 3: click the Login button (use getByRole with the name 'Login')

  // TODO 4: assert the status message reads: Welcome, user@example.test
});
