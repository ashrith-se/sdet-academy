import { test, expect } from '@playwright/test';

test('an empty form shows the name error', async ({ page }) => {
  await page.goto('/lab-forms.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByRole('button', { name: 'Submit form' }).click();
  await expect(page.getByTestId('form-result')).toContainText('Form has errors. Nothing was submitted.');

  // 👉 YOUR TURN: this locator finds many alert boxes.
  await expect(page.getByRole('alert').filter({ hasText: 'Full name is required' })).toBeVisible();
});
