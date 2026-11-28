import { test, expect, type APIRequestContext } from '@playwright/test';

// Project 3, milestone 2: search and filters, checked through the shop API.
// No browser opens here, so this runs fast. The API is /api/shop/products.
type Product = { id: number; name: string; category: string; price: number };

async function find(request: APIRequestContext, query: string) {
  return request.get('/api/shop/products?' + query);
}

test('the price filter keeps only products from 10 to 20', async ({ request }) => {
  // 👉 YOUR TURN: ask for products with minPrice 10 and maxPrice 20. Keep pageSize=50 so all results fit on one page.
  const query = 'pageSize=50';
  const body = (await (await find(request, query)).json()) as { items: Product[]; total: number };
  expect(body.total, 'The shop has 10 products that cost from 10 to 20, including both ends.').toBe(10);
  for (const p of body.items) {
    expect(p.price).toBeGreaterThanOrEqual(10);
    expect(p.price).toBeLessThanOrEqual(20);
  }
});

test('sorting by price puts the cheapest product first', async ({ request }) => {
  const body = (await (await find(request, 'sort=price&order=asc&pageSize=50')).json()) as { items: Product[] };
  const prices = body.items.map((p) => p.price);
  const expected = [...prices].sort((a, b) => a - b);
  expect(prices, 'Prices must go from low to high.').toEqual(expected);
});

test('a search narrows the list', async ({ request }) => {
  const body = (await (await find(request, 'q=mug')).json()) as { items: Product[]; total: number };
  expect(body.total).toBe(1);
  expect(body.items[0]?.name).toBe('Assertion Mug');
});

test('a bad price is refused with a clear error', async ({ request }) => {
  const res = await find(request, 'maxPrice=abc');
  expect(res.status()).toBe(400);
  const body = (await res.json()) as { code: string; fields: Record<string, string> };
  expect(body.code).toBe('INVALID_QUERY');
  expect(body.fields.maxPrice).toContain('must be a number');
});
