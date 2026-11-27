import { test, expect } from '@playwright/test';

// A touch screen is needed for locator.tap().
test.use({ hasTouch: true });

test('narrow layout, a touch tap and the slash shortcut', async ({ page }) => {
  await page.goto('/lab-dynamic.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  const nav = page.getByRole('navigation', { name: 'Site' });
  const mode = page.getByTestId('layout-mode');
  const menu = nav.getByRole('button', { name: 'Menu' });
  const about = nav.getByRole('link', { name: 'About' });

  // Wide: the links show and the Menu button hides.
  await expect(mode).toHaveText('Layout: wide');
  await expect(about).toBeVisible();
  await expect(menu).toBeHidden();

  // Make the window narrow.
  // 👉 YOUR TURN (boss): write 1 line here. Make the viewport 500 px wide and 800 px high.
  await expect(mode).toHaveText('Layout: narrow');
  await expect(about).toBeHidden();
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(about).toBeVisible();

  // Touch and mouse are different events. The page tells us which one it saw.
  await page.getByTestId('tap-area').tap();
  await expect(page.getByTestId('tap-message')).toHaveText('Tapped with touch');
  await page.getByTestId('tap-area').click();
  await expect(page.getByTestId('tap-message')).toHaveText('Tapped with mouse');

  // Keyboard shortcut: slash jumps to the search box when you are not typing.
  await page.keyboard.press('/');
  await expect(page.getByLabel('Search')).toBeFocused();
  await expect(page.getByTestId('shortcut-message')).toHaveText('Shortcut used: jumped to the search box.');
});
