// phone-menu.spec.js - a phone user should see a Menu button.
// On a phone the menu links are hidden. The Menu button shows them.
import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: this test never makes the screen narrow, so the page shows its desktop layout.
// Add ONE line here that sets the screen to a phone size. The line starts with test.use.

test('a phone user opens the menu with the Menu button', async ({ page }) => {
  await page.goto('/lab/responsive.html');
  const menuButton = page.getByRole('button', { name: 'Menu' });
  const productsLink = page.getByRole('link', { name: 'Products' });

  await expect(menuButton, 'A phone user should see the Menu button.').toBeVisible();
  await expect(productsLink, 'The links stay hidden until the Menu button is pressed.').toBeHidden();

  await menuButton.click();
  await expect(productsLink, 'After pressing Menu the Products link should show.').toBeVisible();
});
