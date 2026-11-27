import { test, expect } from '@playwright/test';

test('a visitor can create an account', async ({ page }) => {
  await page.goto('/lab/a11y-form.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN 1: find the boxes by label, the way a person (and a screen reader) does.
  await page.getByLabel('Full name').fill('Sam Test');
  await page.getByLabel('Email address').fill('sam@example.test');
  await page.getByLabel('Password').fill('longenough1');
  await page.getByLabel('I accept the terms').check();

  // 👉 YOUR TURN 2: find the button by its role and name.
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(
    page.getByRole('status'),
    'After a good sign up the status message should say: Account created for sam@example.test',
  ).toHaveText('Account created for sam@example.test');
});
