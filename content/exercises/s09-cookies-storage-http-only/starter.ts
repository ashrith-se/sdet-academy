import { test, expect } from '@playwright/test';

// Mystery: the user is logged in, so a session cookie must exist.
// The test cannot find it. Why?
test('logging in creates a session cookie', async ({ page, context }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');

  // 👉 YOUR TURN: this line reads cookies from inside the page. Fix it.
  const names = await page.evaluate(() => document.cookie.split('; ').map((c) => c.split('=')[0]));

  expect(names, 'The login should have created a cookie called session.').toContain('session');
});
