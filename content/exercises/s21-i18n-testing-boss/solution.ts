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
    await expect(html, `The ${p.lang} page needs dir="${p.dir}" so the text flows the right way.`).toHaveAttribute('dir', p.dir);
    await expect(page.getByTestId('add-to-cart'), `The ${p.lang} button must be written in ${p.lang}, not in English.`).toHaveText(p.button);
  });
}

test('the German release date is written the German way', async ({ page }) => {
  await page.goto('/lab/i18n.html?lang=de');
  const expected = new Intl.DateTimeFormat('de', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date('2026-03-05T00:00:00Z'));
  await expect(page.getByTestId('release-date'), `The German date should read: ${expected}`).toHaveText(expected);
});
