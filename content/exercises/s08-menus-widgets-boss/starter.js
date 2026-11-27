import { test, expect } from '@playwright/test';

test('the Main menu works with the keyboard only', async ({ page }) => {
  await page.goto('/lab-menus.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  // Put the keyboard focus on Products. Arrow Down opens its menu and focuses the first item.
  await page.getByRole('menuitem', { name: 'Products' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Laptops' })).toBeFocused();

  // Down twice more reaches Accessories. Arrow Right opens its nested menu.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Accessories' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('menu', { name: 'Accessories' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Cables' })).toBeFocused();

  // 👉 YOUR TURN (boss): write 3 lines here.
  //   1. Press the Down arrow.
  //   2. Expect the menu item Chargers to be focused.
  //   3. Press Enter.

  await expect(page.getByTestId('menu-choice')).toHaveText('You chose: Chargers');
  await expect(page.getByRole('menu', { name: 'Products' })).toBeHidden();
});
