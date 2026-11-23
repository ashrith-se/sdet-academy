import { test, expect } from '@playwright/test';

// Mystery: the test sets a fake location (Berlin), but the page says "User denied Geolocation".
test('the page can read the location of a visitor in Berlin', async ({ browser }) => {
  const context = await browser.newContext({
    // The position that the browser will report.
    geolocation: { latitude: 52.52, longitude: 13.405 },
    // 👉 YOUR TURN: the browser still asks the visitor for permission. Add one more setting here.
    permissions: ['geolocation'],
  });

  try {
    const page = await context.newPage();
    await page.goto('/');

    const result = await page.evaluate(
      () =>
        new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => resolve({ ok: true, latitude: position.coords.latitude }),
            (error) => resolve({ ok: false, message: error.message }),
          );
        }),
    );

    expect(result).toEqual({ ok: true, latitude: 52.52 });
  } finally {
    await context.close();
  }
});
