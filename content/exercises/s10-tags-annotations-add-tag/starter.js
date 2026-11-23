import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: add the tag @smoke to the next test: { tag: '@smoke' },
test('a correct password shows a welcome message', async ({ page }, testInfo) => {
  expect(testInfo.tags).toContain('@smoke');
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});

test('a wrong password shows an error', { tag: '@regression' }, async ({ page }, testInfo) => {
  expect(testInfo.tags).toEqual(['@regression']);
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
});
