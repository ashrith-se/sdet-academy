import { test, expect } from '@playwright/test';
// Round task 3 (boss): the help dialog of the Accessibility lab, used with the keyboard. All data is made up.
test('the help dialog can be used with the keyboard only', async ({ page }) => {
    await page.goto('/lab/a11y-form.html');
    const opener = page.getByRole('button', { name: 'Open help' });
    const dialog = page.getByRole('dialog', { name: 'Help' });
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
});
test('the Contact support button shows a result', async ({ page }) => {
    await page.goto('/lab/a11y-form.html');
    await page.getByRole('button', { name: 'Open help' }).click();
    await page.getByRole('dialog', { name: 'Help' }).getByRole('button', { name: 'Contact support' }).click();
    await expect(page.getByTestId('help-result')).toHaveText('Support will contact you.');
});
