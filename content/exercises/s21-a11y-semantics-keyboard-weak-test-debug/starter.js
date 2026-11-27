import { test, expect } from '@playwright/test';

test('a visitor can create an account', async ({ page }) => {
  await page.goto('/lab/a11y-form.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN 1: these lines find the boxes by CSS id. A person does not see ids.
  await page.locator('#fullname').fill('Sam Test');
  await page.locator('#email').fill('sam@example.test');
  await page.locator('#password').fill('longenough1');
  await page.getByLabel('I accept the terms').check();

  // 👉 YOUR TURN 2: this line finds the button by its text. Any element with that text matches.
  await page.getByText('Create account').click();

  await expect(
    page.getByRole('status'),
    'After a good sign up the status message should say: Account created for sam@example.test',
  ).toHaveText('Account created for sam@example.test');
});
