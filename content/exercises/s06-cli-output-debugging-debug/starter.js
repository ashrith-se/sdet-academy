import { test, expect } from '@playwright/test';

test('a wrong password shows an error', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Login' }).click();
  // 👉 YOUR TURN: read the output of the failed run, then fix the expected text.
  await expect(page.getByRole('alert')).toHaveText('Wrong password');
});
