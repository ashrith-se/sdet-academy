import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ loginPage: Page }>({
  // A fixture: opens the login page, then gives the page to the test.
  loginPage: async ({ page }, use) => {
    await page.goto('/login.html');
    // 👉 YOUR TURN: the fixture must hand the page to the test. Something is missing here.
  },
});

test('a correct password shows a welcome message', async ({ loginPage }) => {
  await loginPage.getByLabel('Email').fill('user@example.test');
  await loginPage.getByLabel('Password').fill('Password123!');
  await loginPage.getByRole('button', { name: 'Login' }).click();
  await expect(loginPage.getByRole('status')).toHaveText('Welcome, user@example.test');
});

test('a wrong password shows an error', async ({ loginPage }) => {
  await loginPage.getByLabel('Email').fill('user@example.test');
  await loginPage.getByLabel('Password').fill('not-the-password');
  await loginPage.getByRole('button', { name: 'Login' }).click();
  await expect(loginPage.getByRole('alert')).toHaveText('Invalid email or password');
});
