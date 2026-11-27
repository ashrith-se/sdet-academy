import { test, expect } from '@playwright/test';

test('the settings modal checks the email and the help dialog opens', async ({ page }) => {
  await page.goto('/lab-dialogs.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  await page.getByRole('button', { name: 'Open settings modal' }).click();
  const modal = page.getByRole('dialog', { name: 'Settings' });
  await expect(modal).toBeVisible();
  await expect(page.getByTestId('overlay')).toBeVisible();

  // 👉 YOUR TURN: save with an empty email and check the error. The modal must stay open.
  await modal.getByRole('button', { name: 'Save settings' }).click();
  await expect(modal.getByRole('alert')).toHaveText('Email is required');
  await expect(modal).toBeVisible();

  await modal.getByLabel('Email for updates').fill('not-an-email');
  await modal.getByRole('button', { name: 'Save settings' }).click();
  await expect(modal.getByRole('alert')).toHaveText('Enter a valid email address');

  await modal.getByLabel('Email for updates').fill('sam@example.test');
  await modal.getByRole('button', { name: 'Save settings' }).click();
  await expect(modal).toBeHidden();
  await expect(page.getByTestId('modal-result')).toHaveText('Settings saved for: sam@example.test');

  // The native help dialog (done for you).
  await page.getByRole('button', { name: 'Open help dialog' }).click();
  await expect(page.getByRole('dialog', { name: 'Help' })).toBeVisible();
  await expect(page.getByTestId('native-result')).toHaveText('Help dialog open');
  await page.getByRole('dialog', { name: 'Help' }).getByRole('button', { name: 'Close' }).click();
  await expect(page.getByTestId('native-result')).toHaveText('Help dialog closed');
});
