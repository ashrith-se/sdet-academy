import { test, expect } from '@playwright/test';

test('sign up by finding every box with its label', async ({ page }) => {
  await page.goto('/lab/a11y-form.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN: find these three boxes by their label, not by their placeholder.
  await page.getByPlaceholder('Full name').fill('Sam Test');
  await page.getByPlaceholder('Email address').fill('sam@example.test');
  await page.getByPlaceholder('Password').fill('longenough1');

  // These two lines are done for you.
  await page.getByLabel('I accept the terms').check();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(
    page.getByRole('status'),
    'After a good sign up the status message should say: Account created for sam@example.test',
  ).toHaveText('Account created for sam@example.test');
});
