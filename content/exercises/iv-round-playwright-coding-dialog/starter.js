import { test, expect } from '@playwright/test';
// Round task 3 (boss): the help dialog of the Accessibility lab, used with the keyboard. All data is made up.
// The page is at /lab/a11y-form.html. The button `Open help` opens a dialog named `Help`.
// A good dialog does three things with the keyboard:
//   1. When it opens, focus moves to its `Close` button.
//   2. The Escape key closes it.
//   3. After it closes, focus goes back to the `Open help` button.
test('the help dialog can be used with the keyboard only', async ({ page }) => {
    await page.goto('/lab/a11y-form.html');
    const opener = page.getByRole('button', { name: 'Open help' });
    const dialog = page.getByRole('dialog', { name: 'Help' });
    await opener.focus();
    await page.keyboard.press('Enter');
    // 👉 YOUR TURN 1: expect the `Close` button inside the dialog to have focus.
    // 👉 YOUR TURN 2: press the Escape key, then expect the dialog to be hidden.
    // 👉 YOUR TURN 3: expect the `Open help` button to have focus again.
});
test('the Contact support button shows a result', async ({ page }) => {
    await page.goto('/lab/a11y-form.html');
    await page.getByRole('button', { name: 'Open help' }).click();
    await page.getByRole('dialog', { name: 'Help' }).getByRole('button', { name: 'Contact support' }).click();
    await expect(page.getByTestId('help-result')).toHaveText('Support will contact you.');
});
