import { test, expect } from '@playwright/test';
import { signUp } from './sign-up.js';

test('the form is sent with the right choices', async ({ page }) => {
  await signUp(page);
  await expect(page.getByRole('status'), 'After a good sign-up the page says "Account created: ... (pro plan)". Did you choose Pro and tick the terms box?').toContainText('(pro plan)');
});

test('the controls hold the values the learner chose', async ({ page }) => {
  await signUp(page);
  await expect(page.getByLabel('Country'), 'The Country list should show India (value "in").').toHaveValue('in');
  await expect(page.getByRole('radio', { name: 'Pro' }), 'The Pro radio button should be chosen.').toBeChecked();
  await expect(page.getByLabel('I accept the terms'), 'The terms box should be ticked.').toBeChecked();
  await expect(page.getByLabel('Send me the newsletter'), 'The newsletter box should stay un-ticked.').not.toBeChecked();
});
