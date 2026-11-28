import { test, expect } from '@playwright/test';
// Round task 2: the language page of the Internationalisation lab. All data is made up.
// The page is at /lab/i18n.html?lang=de for German and ?lang=ar for Arabic.
// Both tests are green today. They are green even when the page is wrong. That is the bug.
test('the German page has a German add-to-cart button', async ({ page }) => {
    await page.goto('/lab/i18n.html?lang=de');
    // 👉 YOUR TURN 1: this only checks that SOME button is there. Check its text instead.
    // The German text is: In den Warenkorb
    await expect(page.getByTestId('add-to-cart')).toBeVisible();
});
test('the Arabic page reads from right to left', async ({ page }) => {
    await page.goto('/lab/i18n.html?lang=ar');
    // 👉 YOUR TURN 2: this checks the language. It does not check the direction.
    // The attribute for the direction is dir. Arabic reads from right to left, which is rtl.
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
});
