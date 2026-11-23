import { test, expect } from '@playwright/test';

test('login shows a welcome message', async ({ page }, testInfo) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
  const welcome = await page.getByRole('status').innerText();

  // 👉 YOUR TURN: attach the text to the report, with the name 'welcome-text'.
  // Shape: await testInfo.attach('name', { body: someText, contentType: 'text/plain' });

  expect(testInfo.attachments.map((a) => a.name)).toContain('welcome-text');
  expect(testInfo.attachments[0].body?.toString()).toBe('Welcome, user@example.test');
  expect(testInfo.title).toBe('login shows a welcome message');
  expect(testInfo.retry).toBe(0);
});
