import { test, expect } from '@playwright/test';

// Recorded with: npx playwright codegen
// Codegen records the actions you did. It does not know what you wanted to check.
test('test', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').click();
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').click();
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  // 👉 YOUR TURN: add one check here that the welcome message is shown.
});
