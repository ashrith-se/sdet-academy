import { test, expect } from '@playwright/test';

test('infinite scroll loads all 50 items and a lazy section loads on view', async ({ page }) => {
  await page.goto('/lab-dynamic.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  const feed = page.getByRole('region', { name: 'Feed' });
  const count = page.getByTestId('feed-count');
  await expect(count).toHaveText('Showing 10 items');

  for (let n = 20; n <= 50; n += 10) {
    // Scroll the feed box to its bottom. This asks the page for 10 more items.
    await feed.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    // 👉 YOUR TURN: add one line here that waits for the new count.
  }

  await expect(page.getByTestId('feed-end')).toHaveText('No more items');
  await expect(page.getByRole('list', { name: 'Feed items' }).getByText('Feed item 50', { exact: true })).toBeAttached();

  // Lazy loading: the section loads only when its placeholder comes into view.
  await page.getByTestId('lazy-placeholder').scrollIntoViewIfNeeded();
  await expect(page.getByRole('heading', { name: 'Lazy section loaded' })).toBeVisible();
  await expect(page.getByTestId('lazy-placeholder')).toBeHidden();
});
