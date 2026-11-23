import { test, expect, type Page } from '@playwright/test';

async function login(page: Page) {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
}

test.describe('account', () => {
  test('login shows a welcome message', async ({ page }) => {
    await login(page);
  });

  test('the account page shows who is signed in', async ({ page }) => {
    // 👉 YOUR TURN: this test starts in a clean context. It is not signed in yet. Add one line here.
    await page.goto('/account.html');
    await expect(page.getByTestId('who')).toHaveText('Signed in as user@example.test');
  });
});
