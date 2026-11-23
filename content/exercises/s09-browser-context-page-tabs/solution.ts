import { test, expect } from '@playwright/test';

// Mystery: the user logs in. A second tab should know the user is signed in.
// But the second tab says "You are not signed in". Why?
test('a second tab of the same user is signed in', async ({ page, browser }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');

  // 👉 YOUR TURN: this line opens the second tab. Find out why it is not signed in.
  const secondTab = await page.context().newPage();

  await secondTab.goto('/account.html');
  await expect(secondTab.getByTestId('who')).toHaveText('Signed in as user@example.test');
  await secondTab.close();
});
