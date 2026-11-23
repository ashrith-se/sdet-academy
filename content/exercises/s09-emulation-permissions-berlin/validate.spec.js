import { test, expect } from '@playwright/test';
import { contextOptions } from './context-options.js';

test('a visitor from Berlin: language, time zone, colour scheme and date text', async ({ browser }) => {
  const context = await browser.newContext(contextOptions);
  try {
    const page = await context.newPage();
    await page.goto('/');
    const facts = await page.evaluate(() => {
      // 23:30 UTC on 31 January is already 1 February in Berlin.
      const moment = new Date(Date.UTC(2026, 0, 31, 23, 30));
      return {
        language: navigator.language,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        dark: matchMedia('(prefers-color-scheme: dark)').matches,
        dateText: moment.toLocaleDateString(),
      };
    });
    expect(facts.language, 'The locale should be de-DE (German in Germany).').toBe('de-DE');
    expect(facts.timeZone, 'The time zone should be Europe/Berlin. Check the spelling, including the capital letters.').toBe('Europe/Berlin');
    expect(facts.dark, 'The colour scheme should be dark.').toBe(true);
    expect(facts.dateText, 'In Berlin, 23:30 UTC on 31 January is 1 February. German dates are day.month.year.').toBe('1.2.2026');
  } finally {
    await context.close();
  }
});
