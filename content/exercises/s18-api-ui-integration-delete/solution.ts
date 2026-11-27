import { test, expect } from '@playwright/test';

test('deleting a ticket in the page really deletes it', async ({ page }) => {
  // page.request shares its cookies with the page, so one login serves both.
  await page.request.post('/__reset');
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  const created = await page.request.post('/api/v1/tickets', { data: { title: 'Delete me in the page' } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  // The test slows the delete request by half a second, so the problem shows every time.
  await page.route('**/api/v1/tickets/*', async (route) => {
    if (route.request().method() === 'DELETE') await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });

  await page.goto('/lab-api-tickets.html');
  await page.getByRole('button', { name: `Delete ticket ${id}` }).click();

  // 👉 YOUR TURN: the next lines ask the API too early. Wait for the page to finish first.
  await expect(page.getByText(`Ticket ${id} was deleted.`)).toBeVisible();
  const after = await page.request.get(`/api/v1/tickets/${id}`);
  expect(after.status()).toBe(404);
});
