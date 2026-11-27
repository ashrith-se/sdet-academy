import { test, expect } from '@playwright/test';

test('the button opens a popup window with the right page', async ({ page }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN: wait for the popup event BEFORE the click, then get the popup after it.
  // (start waiting here)
  await page.getByRole('button', { name: 'Open popup window' }).click();
  const popup = page; // this is the main page, not the popup

  await expect(popup).toHaveTitle('Popup page');
  await expect(popup.getByRole('heading', { name: 'Popup page' })).toBeVisible();
  await expect(popup.getByTestId('popup-source')).toHaveText('Opened from: button');
  // The main page is still the main page.
  await expect(page).toHaveTitle('Dialogs lab');
});
