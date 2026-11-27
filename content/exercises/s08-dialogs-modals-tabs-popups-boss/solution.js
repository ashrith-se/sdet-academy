import { test, expect } from '@playwright/test';

test('popup window, new tab and back to the main tab', async ({ page, context }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Part 1: the popup window (done for you).
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open popup window' }).click();
  const popup = await popupPromise;
  await expect(popup.getByTestId('popup-source')).toHaveText('Opened from: button');
  await popup.close();

  // Part 2: the new tab.
  // 👉 YOUR TURN: wait for the new page before the click. Then get it after the click.
  const newTabPromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open in new tab' }).click();
  const newTab = await newTabPromise;
  await expect(newTab.getByTestId('popup-source')).toHaveText('Opened from: link');
  await expect(newTab).toHaveTitle('Popup page');
  await newTab.close();

  // Part 3: back on the main tab.
  await expect(page).toHaveTitle('Dialogs lab');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Show alert' }).click();
  await expect(page.getByTestId('dialog-result')).toHaveText('Alert closed');
});
