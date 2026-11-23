import { test as base, expect } from '@playwright/test';

const test = base.extend<{ mugCount: number }>({
  mugCount: async ({ request }, use) => {
    const res = await request.get('/api/products?q=Mug');
    const data = (await res.json()) as { total: number };
    await use(data.total);
  },
});

test('there is exactly one Mug', async ({ mugCount }) => {
  expect(mugCount).toBe(1);
});

test('the Mug count is a number', async ({ mugCount }) => {
  expect(typeof mugCount).toBe('number');
});
