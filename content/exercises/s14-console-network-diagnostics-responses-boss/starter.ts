import { test, expect } from '@playwright/test';

test('the report page makes no failed requests', async ({ page }, testInfo) => {
  const badResponses: string[] = [];
  page.on('response', (response) => {
    // 👉 YOUR TURN: when response.status() is 400 or more,
    // add `${response.status()} ${response.url()}` to badResponses.
  });

  await page.goto('/report.html');
  await page.getByRole('button', { name: 'Load report' }).click();
  await expect(
    page.getByRole('table', { name: 'Sales table' }).or(page.getByRole('alert').filter({ hasText: 'Could not load' })),
  ).toBeVisible();

  // Add the list to the test result, so it shows in the report.
  await testInfo.attach('bad-responses', {
    body: JSON.stringify(badResponses, null, 2),
    contentType: 'application/json',
  });
  expect(badResponses, 'Some requests failed').toEqual([]);
});
