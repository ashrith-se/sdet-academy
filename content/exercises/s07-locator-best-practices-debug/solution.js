import { test, expect } from '@playwright/test';

test('an empty form shows the name error', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('alert')).toHaveCount(3);
  await expect(page.getByRole('alert').filter({ hasText: 'Name is required' })).toHaveText('Name is required');
});
