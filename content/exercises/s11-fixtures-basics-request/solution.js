import { test, expect } from '@playwright/test';

test('the API finds one product for Mug', async ({ page, request }) => {
  const res = await request.get('/api/products?q=Mug');
  expect(res.ok()).toBeTruthy();
  const data = await res.json();
  expect(data.total).toBe(1);
  expect(data.items[0].name).toBe('Assertion Mug');
});
