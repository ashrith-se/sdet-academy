import { test, expect } from '@playwright/test';

test('a customer made with the API shows in the list, can be found, and is cleaned up', async ({ page }) => {
  // Step 1: use the API for the data. page.request shares its cookies with the page,
  // so the browser is signed in as soon as the API login worked.
  const api = page.request;
  await api.post('/__reset');
  const login = await api.post('/api/crm/login', { data: { email: 'manager@example.test', password: 'Crm12345!' } });
  expect(login.ok()).toBeTruthy();
  const { token } = await login.json();
  const auth = { Authorization: `Bearer ${token}` };

  const created = await api.post('/api/crm/customers', {
    headers: auth,
    data: { name: 'Zed Quill', email: 'zed.quill@example.test', status: 'lead', country: 'DE' },
  });
  expect(created.status()).toBe(201);
  const { id } = await created.json();

  // Step 2: the list page must show the new customer. The seed has 35 customers. The new customer is on page 4, so search for it.
  // 👉 YOUR TURN: replace the three placeholders with the exact text the page shows.
  await page.goto('/crm/customers.html');
  await expect(page.getByTestId('result-count')).toHaveText('36 customers found');

  // Step 3: search with capital letters. The search must ignore letter case.
  await page.getByLabel('Search customers').fill('ZED QUILL');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('1 customers found');
  await expect(page.getByTestId(`customer-row-${id}`)).toContainText('Zed Quill');
  await expect(page.getByTestId(`test-badge-${id}`)).toBeVisible(); // made after the seed, so it has the Test data badge

  // Step 4: clean up with the button, then check the data with the API.
  await page.getByRole('button', { name: 'Remove test data' }).click();
  await expect(page.getByTestId('cleanup-message')).toHaveText('1 test customers removed.');
  const after = await api.get('/api/crm/customers', { headers: auth });
  expect((await after.json()).total).toBe(35);
});
