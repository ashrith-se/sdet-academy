import { test, expect } from '@playwright/test';

test('the help dialog works with the keyboard only', async ({ page }) => {
  await page.goto('/lab/a11y-form.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const opener = page.getByRole('button', { name: 'Open help' });
  const dialog = page.getByRole('dialog', { name: 'Help' });
  const close = dialog.getByRole('button', { name: 'Close' });
  const contact = dialog.getByRole('button', { name: 'Contact support' });

  // Open it with the keyboard (done for you).
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(dialog, 'Enter on "Open help" should show the Help dialog.').toBeVisible();
  await expect(close, 'Opening the dialog should move focus to the Close button.').toBeFocused();

  // Tab stays inside the dialog (done for you).
  await page.keyboard.press('Tab');
  await expect(contact, 'Tab from the last button should wrap to the first button inside the dialog.').toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close, 'Tab again should come back to Close. Focus must not leave the dialog.').toBeFocused();

  // 👉 YOUR TURN: press Escape, then check the dialog is hidden and focus is back on the opener.
  await page.keyboard.press('Escape');
  await expect(dialog, 'Escape should close the dialog.').toBeHidden();
  await expect(opener, 'After the dialog closes, focus should return to the button that opened it.').toBeFocused();
});

test('Tab visits the page in reading order', async ({ page }) => {
  await page.goto('/lab/a11y-form.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const inOrder = [
    page.getByRole('link', { name: 'Back to labs' }),
    page.getByRole('link', { name: 'Sign up' }),
    page.getByRole('link', { name: 'Help' }),
    // 👉 YOUR TURN: add the next three stops: Full name, Email address, Password (use getByLabel).
    page.getByLabel('Full name'),
    page.getByLabel('Email address'),
    page.getByLabel('Password'),
  ];
  for (const [i, stop] of inOrder.entries()) {
    await page.keyboard.press('Tab');
    await expect(stop, `Tab press number ${i + 1} should reach stop number ${i + 1} in reading order.`).toBeFocused();
  }
});
