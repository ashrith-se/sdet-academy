import { test, expect } from '@playwright/test';

test('a complete form creates an account', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill('Ada Tester');
  await page.getByLabel('Email address').fill('ada@example.test');
  await page.getByLabel('Country').selectOption('ca');
  // 👉 YOUR TURN 1: choose the Pro plan, then tick the terms checkbox.
  await page.getByLabel('About you').fill('I test shops.');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('status')).toContainText('(pro plan)');
});

test('an empty form shows three errors', async ({ page }) => {
  await page.goto('/signup.html');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('alert')).toHaveCount(3);
  await expect(page.getByRole('alert').filter({ hasText: 'Enter a valid email' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('');
});

test('the price of Mock Server Kit is in its row', async ({ page }) => {
  await page.goto('/shop.html');
  const row = page.getByRole('row', { name: 'Mock Server Kit' });
  // 👉 YOUR TURN 2: the price is the third cell. Cells are counted from 0.
  await expect(row.getByRole('cell').nth(0)).toHaveText('$54.00');
});
