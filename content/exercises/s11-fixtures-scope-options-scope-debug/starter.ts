import { test as base, expect } from '@playwright/test';

const test = base.extend<{ mugCount: number }>({
  // 👉 YOUR TURN: this fixture is shared by a whole worker, but it asks for request, which belongs to one test.
  mugCount: [async ({ request }, use) => {
    const res = await request.get('/api/products?q=Mug');
    const data = (await res.json()) as { total: number };
    await use(data.total);
  }, { scope: 'worker' }],
});

test('there is exactly one Mug', async ({ mugCount }) => {
  expect(mugCount).toBe(1);
});

test('the Mug count is a number', async ({ mugCount }) => {
  expect(typeof mugCount).toBe('number');
});
