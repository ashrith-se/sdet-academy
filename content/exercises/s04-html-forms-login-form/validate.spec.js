import { test, expect } from '@playwright/test';
import { html } from './form.js';

test('the sign-in page is usable by label, role and structure', async ({ page }) => {
  await page.setContent(html);
  await expect(page.locator('main h1'), 'Put an <h1> with the text "Sign in" inside <main>.').toHaveText('Sign in');
  await expect(page.locator('main form'), 'Put exactly one <form> inside <main>.').toHaveCount(1);

  const email = page.getByLabel('Email');
  await expect(email, 'No field found by the label "Email". Is label for="..." equal to the input id="..."?').toHaveCount(1);
  await expect(email, 'The Email input needs type="email".').toHaveAttribute('type', 'email');
  expect(await email.evaluate((e) => e.required), 'Add the word required to the Email input.').toBe(true);

  const password = page.getByLabel('Password');
  await expect(password, 'No field found by the label "Password". Connect label for= to the input id=.').toHaveCount(1);
  await expect(password, 'The Password input needs type="password" so the characters are hidden.').toHaveAttribute('type', 'password');
  expect(await password.evaluate((e) => e.required), 'Add the word required to the Password input.').toBe(true);

  const button = page.locator('form').getByRole('button', { name: 'Sign in' });
  await expect(button, 'Use a real <button> element with the text "Sign in" inside the form (a styled <div> is not a button).').toHaveCount(1);
  expect(await button.evaluate((e) => e.type), 'The button must be a submit button.').toBe('submit');

  const link = page.getByRole('link', { name: 'Forgot password?' });
  await expect(link, 'Add <a href="/forgot">Forgot password?</a>.').toHaveCount(1);
  await expect(link, 'The link must point to /forgot.').toHaveAttribute('href', '/forgot');
});
