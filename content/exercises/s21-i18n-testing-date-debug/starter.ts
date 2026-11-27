// i18n-dates.spec.ts - check that the release date is written the way each language writes it.
import { test, expect } from '@playwright/test';

const release = new Date('2026-03-05T00:00:00Z');

for (const lang of ['en', 'de']) {
  test(`the release date is written the ${lang} way`, async ({ page }) => {
    await page.goto(`/lab/i18n.html?lang=${lang}`);

    // 👉 YOUR TURN: the expected text below is always built for English ('en'), even for the German page.
    // Change one word so it is built for the language of the page we opened.
    const expected = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(release);

    await expect(page.getByTestId('release-date'), `The ${lang} page should show the date as: ${expected}`).toHaveText(expected);
  });
}
