import { test, expect } from '@playwright/test';

// Project 3, milestone 1: registration and login.
// The practice shop does not keep new accounts. The sign-up form only checks the fields.
// The demo customer is user@example.test with the password Password123!

test('a new customer can register', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill('Test Buyer');
  await page.getByLabel('Email address').fill('buyer@example.test');
  await page.getByLabel('I accept the terms').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('status')).toContainText('Account created');
});

test('an empty registration form shows an error', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByRole('button', { name: 'Create account' }).click();
  // 👉 YOUR TURN: write the exact message of the FIRST error. Run once and read the failure if you are not sure.
  const firstError = 'TODO';
  await expect(page.getByRole('alert').first()).toHaveText(firstError);
  await expect(page.getByRole('status')).not.toContainText('Account created');
});

test('the demo customer can log in and the shop knows it', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
  await page.goto('/shop/orders.html');
  await expect(page.getByTestId('who')).toHaveText('Signed in as user@example.test');
});

test('a wrong password is refused', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
  await expect(page.getByRole('status')).toHaveCount(0);
});
