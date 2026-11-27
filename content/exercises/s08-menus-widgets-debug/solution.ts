import { test, expect } from '@playwright/test';

test('clicking the Security tab shows the Security panel', async ({ page }) => {
  await page.goto('/lab-menus.html');
  const tabs = page.getByRole('tablist', { name: 'Account sections' });
  await expect(tabs.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveText('Profile panel: your name and photo.');

  await tabs.getByRole('tab', { name: 'Security' }).click();
  await expect(tabs.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveText('Security panel: your password and sign-in checks.');

  await tabs.getByRole('tab', { name: 'Billing' }).click();
  await expect(page.getByRole('tabpanel')).toHaveText('Billing panel: your cards and invoices.');
});
