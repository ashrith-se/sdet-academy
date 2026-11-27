import { test, expect } from '@playwright/test';

test('a ticket made through the API shows up in the page', async ({ request, browser, baseURL }) => {
  // Step 1: use the API for the data. No form is needed.
  await request.post('/__reset');
  const login = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  expect(login.ok()).toBeTruthy();
  const created = await request.post('/api/v1/tickets', { data: { title: 'Made by the API', priority: 'high' } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  // Step 2: copy the login (the session cookie) into a new browser context.
  const context = await browser.newContext({ baseURL, storageState: await request.storageState() });
  try {
    const page = await context.newPage();
    await page.goto('/lab-api-tickets.html');
    await expect(page.getByTestId('who')).toHaveText('Signed in as user@example.test');

    // Step 3: the page must show the ticket. This is the only UI check.
    // 👉 YOUR TURN: replace 0 with the id of the new ticket.
    const row = page.getByTestId(`ticket-row-${id}`);
    await expect(row).toContainText('Made by the API');
    await expect(row).toContainText('high');
  } finally {
    await context.close();
    await request.post('/api/v1/test-support/reset-my-tickets'); // clean up
  }
});
