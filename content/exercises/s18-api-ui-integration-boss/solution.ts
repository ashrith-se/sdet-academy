import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Precondition through the API. page.request shares its cookies with the page.
  await page.request.post('/__reset');
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
});

test.afterEach(async ({ page }) => {
  await page.request.post('/api/v1/test-support/reset-my-tickets'); // clean up
});

test('a ticket created in the page exists in the API', async ({ page }) => {
  await page.goto('/lab-api-tickets.html');
  await page.getByLabel('Title').fill('Created in the page');
  await page.getByLabel('Priority').selectOption('high');
  await page.getByRole('button', { name: 'Create ticket' }).click();

  // The page says "Ticket 3001 was created." Read the id from that text.
  const message = page.getByText(/^Ticket \d+ was created\.$/);
  await expect(message).toBeVisible();
  const id = /\d+/.exec((await message.textContent()) ?? '')?.[0];

  // 👉 YOUR TURN: ask the API for this ticket. Replace the three values.
  const res = await page.request.get(`/api/v1/tickets/${id}`);
  expect(res.status()).toBe(200);
  const ticket = await res.json();
  expect(ticket.title).toBe('Created in the page');
  expect(ticket.priority).toBe('high');
});

test('a title that is too short is refused and nothing is saved', async ({ page }) => {
  await page.goto('/lab-api-tickets.html');
  await page.getByLabel('Title').fill('ab');
  await page.getByRole('button', { name: 'Create ticket' }).click();
  await expect(page.getByRole('alert')).toHaveText('Title must be 3 to 80 characters long');

  // The API still has only the 6 seeded tickets of the user.
  const list = await page.request.get('/api/v1/tickets');
  expect((await list.json()).total).toBe(6);
});
