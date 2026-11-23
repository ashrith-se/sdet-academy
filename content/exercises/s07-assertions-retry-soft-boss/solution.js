import { test, expect } from '@playwright/test';

test('an empty form shows all three errors', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByRole('button', { name: 'Create account' }).click();

  const errors = page.getByRole('alert');
  await expect.soft(errors.filter({ hasText: 'Name is required' }), 'The name error is missing').toBeVisible();
  await expect.soft(errors.filter({ hasText: 'Enter a valid email' }), 'The email error is missing').toBeVisible();
  await expect.soft(errors.filter({ hasText: 'You must accept the terms' }), 'The terms error is missing').toBeVisible();
});
