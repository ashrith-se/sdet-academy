import { test, expect } from '@playwright/test';

// 👉 YOUR TURN: this test uses request, but it did not ask for it. Add it to the curly braces.
test('the API finds one product for Mug', async ({ page }) => {
  const res = await request.get('/api/products?q=Mug');
  expect(res.ok()).toBeTruthy();
  const data = await res.json();
  expect(data.total).toBe(1);
  expect(data.items[0].name).toBe('Assertion Mug');
});
