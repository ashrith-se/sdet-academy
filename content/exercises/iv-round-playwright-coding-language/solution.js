import { test, expect } from '@playwright/test';
// Round task 2: the language page of the Internationalisation lab. All data is made up.
// The page is at /lab/i18n.html?lang=de for German and ?lang=ar for Arabic.
test('the German page has a German add-to-cart button', async ({ page }) => {
    await page.goto('/lab/i18n.html?lang=de');
    await expect(page.getByTestId('add-to-cart')).toHaveText('In den Warenkorb');
});
test('the Arabic page reads from right to left', async ({ page }) => {
    await page.goto('/lab/i18n.html?lang=ar');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
