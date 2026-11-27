import { test, expect } from '@playwright/test';

test('fill the profile form and check the result lines', async ({ page }) => {
  await page.goto('/lab-forms.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByLabel('Full name').fill('Sam Tester');
  await page.getByLabel('Email address').fill('sam@example.test');
  await page.getByLabel('Password').fill('Secret123!');
  await page.getByPlaceholder('For example: Sam').fill('Sam');
  await page.getByLabel('Music').check();
  await page.getByLabel('Coding').check();

  // A disabled box and a read only box cannot be changed.
  await expect(page.getByLabel('Account ID (cannot change)')).toBeDisabled();
  await expect(page.getByLabel('Username (read only)')).not.toBeEditable();

  await page.getByRole('button', { name: 'Submit form' }).click();
  const result = page.getByTestId('form-result');
  await expect(result).toContainText('Form submitted');
  await expect(result).toContainText('Full name: Sam Tester');
  await expect(result).toContainText('Nickname: Sam');
  // 👉 YOUR TURN: write the whole Interests line.
  await expect(result).toContainText('Interests: music, coding');
});
