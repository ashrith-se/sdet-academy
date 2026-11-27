// visual-boss.spec.ts - compare the page under test with a baseline picture.
// A baseline is a picture of the page when it was good. The academy cannot keep a file between runs,
// so the helper below makes the baseline at the start of the test, from a clean copy of the page.
// On your own computer, toHaveScreenshot saves the baseline as a file instead.
import { test, expect, type Browser } from '@playwright/test';

const size = { width: 800, height: 600 };
test.use({ viewport: size });

// Ready for you: the baseline picture (a Buffer: the raw bytes of a PNG image).
async function takeBaseline(browser: Browser) {
  const context = await browser.newContext({ viewport: size, extraHTTPHeaders: {} });
  try {
    const page = await context.newPage();
    await page.goto('/lab/visual.html');
    return await page.screenshot({ animations: 'disabled', mask: [page.getByTestId('dynamic-region')] });
  } finally {
    await context.close();
  }
}

test('the page looks like its baseline', async ({ page, browser }) => {
  const baseline = await takeBaseline(browser);

  await page.goto('/lab/visual.html');
  await expect(page.getByTestId('logo')).toBeVisible();

  // 👉 YOUR TURN: take the current picture of the page. Do what the baseline does:
  // turn animations off and mask the dynamic region (test id 'dynamic-region').
  const current = Buffer.alloc(0);

  expect(current.equals(baseline), 'The page does not look like the baseline. Did the logo move, or did a colour change?').toBe(true);
});
