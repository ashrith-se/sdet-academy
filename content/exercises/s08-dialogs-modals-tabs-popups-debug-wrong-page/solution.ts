import { test, expect } from '@playwright/test';

test('the new tab shows the popup page and the main tab is unchanged', async ({ page, context }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  const newTabPromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open in new tab' }).click();
  const newTab = await newTabPromise;

  // 👉 YOUR TURN: these two checks look at the wrong page.
  await expect(newTab).toHaveTitle('Popup page');
  await expect(newTab.getByRole('heading', { name: 'Popup page' })).toBeVisible();
  await expect(newTab.getByTestId('popup-source')).toHaveText('Opened from: link');
  await expect(page).toHaveTitle('Dialogs lab');
});
