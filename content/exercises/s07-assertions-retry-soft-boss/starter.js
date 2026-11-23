import { test, expect } from '@playwright/test';

test('an empty form shows all three errors', async ({ page }) => {
  await page.goto('/signup.html');

  // 👉 YOUR TURN: 1) press the "Create account" button with nothing filled in.

  const errors = page.getByRole('alert');
  await expect.soft(errors.filter({ hasText: 'Name is required' }), 'The name error is missing').toBeVisible();
  // 2) add a soft check with a message for: Enter a valid email
  // 3) add a soft check with a message for: You must accept the terms
});
