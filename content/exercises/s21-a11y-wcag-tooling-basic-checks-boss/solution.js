import { test, expect } from '@playwright/test';

test('the sign up page passes the basic accessibility checks', async ({ page }) => {
  await page.goto('/lab/a11y-form.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Landmarks (done for you).
  await expect(page.getByRole('banner'), 'The page needs one header landmark.').toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' }), 'The page needs a navigation named Main.').toBeVisible();
  await expect(page.getByRole('main'), 'The page needs one main landmark.').toBeVisible();

  // 👉 YOUR TURN 1: check that the logo image has the alt attribute "Academy logo".
  await expect(page.getByTestId('logo'), 'The logo needs alt text, for people who cannot see it.').toHaveAttribute('alt', 'Academy logo');

  // 👉 YOUR TURN 2: find the submit button by role, and check its accessible name is "Create account".
  const submit = page.getByRole('button', { name: 'Create account' });
  await expect(submit, 'The submit control must be a real button named Create account.').toHaveAccessibleName('Create account');

  // Keyboard: Tab from the checkbox reaches the button (done for you).
  await page.getByLabel('I accept the terms').focus();
  await page.keyboard.press('Tab');
  await expect(submit, 'One Tab press from the terms checkbox should reach the submit button.').toBeFocused();
});

test('a hint is linked to its box (accessible description)', async ({ page }) => {
  await page.setContent(`
    <label for="pw">Password</label>
    <input id="pw" type="password" aria-describedby="pw-hint">
    <p id="pw-hint">At least 8 characters</p>
  `);

  // 👉 YOUR TURN 3: check that the Password box has the accessible description "At least 8 characters".
  await expect(
    page.getByLabel('Password'),
    'aria-describedby should link the hint text to the box.',
  ).toHaveAccessibleDescription('At least 8 characters');
});
