import { test, expect } from '@playwright/test';

test('an empty form shows the name error', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('alert')).toHaveCount(3);
  // 👉 YOUR TURN: this locator matches three alerts. Keep only the one about the name.
  await expect(page.getByRole('alert')).toHaveText('Name is required');
});
