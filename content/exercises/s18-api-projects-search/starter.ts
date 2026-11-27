import { test, expect } from '@playwright/test';

test('searching for lamp finds only the lamp', async ({ request }) => {
  // 👉 YOUR TURN: the search text must go into the parameter that the API knows.
  const res = await request.get('/api/products', { params: { query: 'lamp' } });
  expect(res.status()).toBe(200);

  const body = await res.json();
  expect(body.total).toBe(1);
  expect(body.items.map((p : { name: string }) => p.name)).toEqual(['Headless Lamp']);
});

test('the category filter returns only that category', async ({ request }) => {
  const res = await request.get('/api/products', { params: { category: 'books', pageSize: 50 } });
  const body = await res.json();
  expect(body.total).toBe(5);
  expect(body.items.every((p : { category: string }) => p.category === 'books')).toBe(true);
});
