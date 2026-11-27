import { test, expect } from '@playwright/test';

test('set every kind of control and submit with the keyboard', async ({ page }) => {
  await page.goto('/lab-forms.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByLabel('Full name').fill('Sam Tester');
  await page.getByLabel('Email address').fill('sam@example.test');
  await page.getByLabel('Password').fill('Secret123!');
  await page.getByLabel('Music').check();
  await page.getByLabel('Coding').check();

  // 👉 YOUR TURN: set the five controls from the instructions.
  await page.getByRole('radio', { name: 'Phone' }).check();
  await page.getByRole('switch', { name: 'Email notifications' }).check();
  await page.getByLabel(/Volume/).fill('8');
  await page.getByLabel('Favourite colour').fill('#ff0000');
  await page.getByRole('textbox', { name: 'Short bio' }).fill('Likes tests');

  // Press Enter in a text box to submit (done for you).
  await page.getByLabel('Nickname').fill('Sam');
  await page.getByLabel('Nickname').press('Enter');

  const result = page.getByTestId('form-result');
  await expect(result).toContainText('Form submitted');
  await expect(result).toContainText('Interests: music, coding');
  await expect(result).toContainText('Contact: phone');
  await expect(result).toContainText('Notifications: on');
  await expect(result).toContainText('Volume: 8');
  await expect(result).toContainText('Colour: #ff0000');
  await expect(result).toContainText('Bio: Likes tests');

  await page.getByRole('button', { name: 'Reset form' }).click();
  await expect(result).toHaveText('Nothing submitted yet');
  await expect(page.getByLabel('Full name')).toHaveValue('');
});
