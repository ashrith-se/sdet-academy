// i18n.spec.ts - check the Internationalisation lab page in three languages.
import { test, expect } from '@playwright/test';

// One row per language. The Arabic button is checked with a pattern (RegExp), not with exact text:
// /\p{Script=Arabic}/u means "the text contains Arabic letters".
const pages = [
  { lang: 'en', dir: 'ltr', button: 'Add to cart' },
  { lang: 'de', dir: 'ltr', button: 'In den Warenkorb' },
  { lang: 'ar', dir: 'rtl', button: /\p{Script=Arabic}/u },
];

for (const p of pages) {
  test(`the ${p.lang} page has the right language, direction and button`, async ({ page }) => {
    await page.goto(`/lab/i18n.html?lang=${p.lang}`);
    const html = page.locator('html');

    await expect(html, `The <html> tag should say lang="${p.lang}".`).toHaveAttribute('lang', p.lang);
    // 👉 YOUR TURN (1 of 3): check that the <html> tag has the attribute dir equal to p.dir.
    // 👉 YOUR TURN (2 of 3): check that the button with test id 'add-to-cart' has the text p.button.
  });
}

test('the German release date is written the German way', async ({ page }) => {
  await page.goto('/lab/i18n.html?lang=de');
  // 👉 YOUR TURN (3 of 3): build the expected date with Intl.DateTimeFormat('de', { dateStyle: 'long', timeZone: 'UTC' })
  // for new Date('2026-03-05T00:00:00Z'), then check the element with test id 'release-date' has that text.
});
