import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: tag this test with @slow and call test.slow() inside it.
test('the sales report loads three regions', async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== 'chromium', 'The practice report is only checked in Chromium.');
  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  await expect(page.getByRole('table', { name: 'Sales table' })).toBeVisible();
  await expect(page.getByRole('row')).toHaveCount(4);

  expect(testInfo.tags).toContain('@slow');
  expect(testInfo.timeout).toBeGreaterThan(20000);
});
