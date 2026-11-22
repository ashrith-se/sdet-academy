import { test, expect } from '@playwright/test';
import { html } from './broken-form.js';

test('the form works by label and role, and hides the password', async ({ page }) => {
  await page.setContent(html);
  const email = page.getByLabel('Email');
  await expect(email, 'Cannot find the field labelled "Email". A label only connects to an input when label for="X" matches input id="X".').toHaveCount(1);
  await expect(email, 'Email must keep type="email".').toHaveAttribute('type', 'email');
  const password = page.getByLabel('Password');
  await expect(password, 'Cannot find the field labelled "Password". The label needs a for= matching the input id.').toHaveCount(1);
  await expect(password, 'A password field must use type="password" so the text is hidden.').toHaveAttribute('type', 'password');
  const button = page.getByRole('button', { name: 'Create account' });
  await expect(button, 'There is no button named "Create account". A <div> has no button role; use a real <button>.').toHaveCount(1);
  expect(await button.evaluate((e) => e.tagName.toLowerCase()), 'Use the <button> element.').toBe('button');
  expect(await button.evaluate((e) => e.type), 'Make it type="submit" so Enter and click submit the form.').toBe('submit');
});
