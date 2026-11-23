import { test, expect } from '@playwright/test';

test('a wrong password shows an error', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Login' }).click();
  // 👉 YOUR TURN: this check is too weak. A broken page can still pass it.
  await expect(page.getByRole('alert')).toBeVisible();
});
