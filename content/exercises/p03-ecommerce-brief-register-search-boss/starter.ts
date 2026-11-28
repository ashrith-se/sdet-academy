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
  // 👉 YOUR TURN: use applyFilters, then check the count text and that the prices on page 1 are in range.
});

test('sorting low to high puts the cheapest card first', async ({ page }) => {
  // 👉 YOUR TURN: sort with the value 'price:asc', then check that each price is not smaller than the one before.
});

test('a bad maximum price shows an error message', async ({ page }) => {
  // 👉 YOUR TURN: type 'abc' as the maximum price, then check the filter-error text.
});
