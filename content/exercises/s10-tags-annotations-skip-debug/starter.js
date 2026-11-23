import { test, expect } from '@playwright/test';

test('a correct password shows a welcome message', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});

// Skipped last week because "it was failing". Nobody looked at it again.
// 👉 YOUR TURN: find what is wrong with the next test.
test.skip('a wrong password shows an error', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid password');
});
