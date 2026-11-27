import { test, expect } from '@playwright/test';

test('the nickname form inside the profile frame saves', async ({ page }) => {
  await page.goto('/lab-frames.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // 👉 YOUR TURN: this should be the frame, not the main page.
  const profile = page.frameLocator('iframe[title="Profile frame"]');

  await expect(profile.getByRole('heading', { name: 'Profile frame page' })).toBeVisible();
  await profile.getByLabel('Nickname').fill('Sam');
  await profile.getByRole('button', { name: 'Save nickname' }).click();
  await expect(profile.getByTestId('save-result')).toHaveText('Saved nickname: Sam');

  // The main page still works on its own.
  await page.getByRole('button', { name: 'Main page button' }).click();
  await expect(page.getByTestId('main-result')).toHaveText('Main button clicked');
});
