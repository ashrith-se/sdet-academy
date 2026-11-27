// phone-menu.spec.js - a phone user should see a Menu button.
// On a phone the menu links are hidden. The Menu button shows them.
import { test, expect } from '@playwright/test';

// The fix: a narrow screen (375 pixels wide is below the 768 pixel breakpoint).
test.use({ viewport: { width: 375, height: 700 } });

test('a phone user opens the menu with the Menu button', async ({ page }) => {
  await page.goto('/lab/responsive.html');
  const menuButton = page.getByRole('button', { name: 'Menu' });
  const productsLink = page.getByRole('link', { name: 'Products' });

  await expect(menuButton, 'A phone user should see the Menu button.').toBeVisible();
  await expect(productsLink, 'The links stay hidden until the Menu button is pressed.').toBeHidden();

  await menuButton.click();
  await expect(productsLink, 'After pressing Menu the Products link should show.').toBeVisible();
});
