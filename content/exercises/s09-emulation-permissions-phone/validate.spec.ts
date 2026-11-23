import { test, expect } from '@playwright/test';
import { contextOptions } from './phone-options.ts';

test('the page sees a dark-mode phone', async ({ browser }) => {
  const context = await browser.newContext(contextOptions);
  try {
    const page = await context.newPage();
    await page.goto('/shop.html');
    const facts = await page.evaluate(() => ({
      userAgent: navigator.userAgent,
      touch: navigator.maxTouchPoints > 0,
      coarse: matchMedia('(pointer: coarse)').matches,
      dark: matchMedia('(prefers-color-scheme: dark)').matches,
    }));
    expect(page.viewportSize()?.width, 'A phone screen is narrow. Pixel 7 is 412 wide. A desktop is 1280 wide.').toBe(412);
    expect(facts.userAgent, 'The browser text of a phone contains the word Mobile. Did you change the device?').toContain('Mobile');
    expect(facts.touch, 'A phone has a touch screen.').toBe(true);
    expect(facts.coarse, 'A finger is a coarse pointer.').toBe(true);
    expect(facts.dark, 'The colour scheme should be dark.').toBe(true);
  } finally {
    await context.close();
  }
});
