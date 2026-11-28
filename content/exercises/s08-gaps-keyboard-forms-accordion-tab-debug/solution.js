import { test, expect } from '@playwright/test';

test('Tab moves through the form and Enter submits it', async ({ page }) => {
  await page.goto('/lab-forms.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const fullName = page.getByLabel('Full name');
  await fullName.focus();
  await expect(fullName).toBeFocused();

  // Tab moves the focus to the next control in page order.
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Email address')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password')).toBeFocused();

  // Shift+Tab goes back one control.
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByLabel('Email address')).toBeFocused();

  // Enter in a text box submits the empty form. The page must show the errors.
  await fullName.click();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('form-result')).toContainText('Form has errors. Nothing was submitted.');
  await expect(page.getByRole('alert').filter({ hasText: 'Full name is required' })).toBeVisible();
});
