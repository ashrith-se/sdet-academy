// responsive.spec.ts - check the Responsive lab page on a phone and on a desktop.
import { test, expect, type Page } from '@playwright/test';

// Ready for you: true when the page does NOT scroll sideways.
async function fitsWidth(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}

test.describe('phone', () => {
  // A phone is a narrow screen with touch. (No full device here: see the lesson for why.)
  test.use({ viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true });

  test('the phone layout shows a Menu button and fits the screen', async ({ page }) => {
    await page.goto('/lab/responsive.html');
    const menuButton = page.getByRole('button', { name: 'Menu' });
    const productsLink = page.getByRole('link', { name: 'Products' });

    await expect(menuButton, 'A phone user should see the Menu button.').toBeVisible();
    await expect(productsLink, 'The links stay hidden until Menu is pressed.').toBeHidden();
    await menuButton.click();
    await expect(productsLink, 'After pressing Menu the Products link should show.').toBeVisible();

    expect(await fitsWidth(page), 'On a phone the page must not scroll sideways. Is a wide table pushing the page wider than the screen?').toBe(true);
  });
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1024, height: 700 } });

  test('the desktop layout shows the links and no Menu button', async ({ page }) => {
    await page.goto('/lab/responsive.html');
    await expect(page.getByRole('button', { name: 'Menu' }), 'A desktop has room for the links, so there is no Menu button.').toBeHidden();
    await expect(page.getByRole('link', { name: 'Products' }), 'On a desktop the Products link is always visible.').toBeVisible();
  });
});
