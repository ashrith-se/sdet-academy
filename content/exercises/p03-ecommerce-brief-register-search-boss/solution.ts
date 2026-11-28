import { test, expect, type Page } from '@playwright/test';

// Final task of lesson 1: three checks on the Find products page.
// This helper is finished. It opens the page, fills the filter form and presses "Apply filters".
async function applyFilters(page: Page, f: { min?: string; max?: string; sort?: string }) {
  await page.goto('/shop/products.html');
  if (f.min !== undefined) await page.getByLabel('Minimum price').fill(f.min);
  if (f.max !== undefined) await page.getByLabel('Maximum price').fill(f.max);
  if (f.sort !== undefined) await page.getByLabel('Sort').selectOption(f.sort);
  await page.getByRole('button', { name: 'Apply filters' }).click();
}

// The card prices on the page. Each one looks like "$12.50". This returns numbers such as 12.5.
async function cardPrices(page: Page): Promise<number[]> {
  const texts = await page.locator('[data-testid^="card-price-"]').allTextContents();
  return texts.map((t) => Number(t.replace('$', '')));
}

test('a price from 10 to 20 shows 10 products, all in range', async ({ page }) => {
  await applyFilters(page, { min: '10', max: '20' });
  await expect(page.getByTestId('result-count')).toHaveText('10 products found');
  for (const price of await cardPrices(page)) {
    expect(price).toBeGreaterThanOrEqual(10);
    expect(price).toBeLessThanOrEqual(20);
  }
});

test('sorting low to high puts the cheapest card first', async ({ page }) => {
  await applyFilters(page, { sort: 'price:asc' });
  // Selector Seeds (id 4) costs 4.75. It is the cheapest, so it must be on page 1. This line waits for the new list.
  await expect(page.getByTestId('product-card-4')).toBeVisible();
  const prices = await cardPrices(page);
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
  expect(prices[0]).toBe(4.75);
});

test('a bad maximum price shows an error message', async ({ page }) => {
  await applyFilters(page, { max: 'abc' });
  await expect(page.getByTestId('filter-error')).toHaveText('maxPrice must be a number such as 10 or 12.50');
});
