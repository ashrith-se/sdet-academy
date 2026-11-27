import { test, expect } from '@playwright/test';

test('hovering opens the nested Accessories menu and Chargers can be chosen', async ({ page }) => {
  await page.goto('/lab-menus.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const choice = page.getByTestId('menu-choice');
  await expect(choice).toHaveText('You have not chosen anything yet.');

  // Hover opens the first menu. The menus are hidden until then (they are not removed).
  await page.getByRole('menuitem', { name: 'Products' }).hover();
  await expect(page.getByRole('menu', { name: 'Products' })).toBeVisible();

  // Hover again to open the nested menu. Check that it really opened.
  await page.getByRole('menuitem', { name: 'Accessories' }).hover();
  await expect(page.getByRole('menu', { name: 'Accessories' })).toBeVisible();

  // 👉 YOUR TURN: this chooses Cables. Change it to Chargers.
  await page.getByRole('menuitem', { name: 'Cables' }).click();

  await expect(choice).toHaveText('You chose: Chargers');
  // Choosing an item closes all menus.
  await expect(page.getByRole('menu', { name: 'Accessories' })).toBeHidden();
});
