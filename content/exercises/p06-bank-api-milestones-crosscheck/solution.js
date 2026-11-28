import { test, expect } from '@playwright/test';

test('a transfer made with the API shows up in the bank pages', async ({ page }) => {
  // Step 1: use the API for the data. page.request shares its cookies with the page,
  // so the browser is logged in as soon as the API login worked.
  const api = page.request;
  await api.post('/__reset');
  const login = await api.post('/api/bank/login', { data: { email: 'cust@example.test', password: 'Bank123!' } });
  expect(login.ok()).toBeTruthy();
  const { token } = await login.json();
  const auth = { Authorization: `Bearer ${token}` };

  const created = await api.post('/api/bank/transfers', {
    headers: auth,
    data: { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000, note: 'Cross-check' },
  });
  expect(created.status()).toBe(201);
  const transfer = await created.json();
  expect(transfer.status).toBe('pending');
  const confirmed = await api.post(`/api/bank/transfers/${transfer.id}/confirm`, { headers: auth, data: {} });
  expect(confirmed.status()).toBe(200);
  expect((await confirmed.json()).balanceCents).toBe(795000);

  // Step 2: the pages must show the same facts. Money shows as dollars on the pages.
  // 👉 YOUR TURN: replace the three placeholders with the text the pages must show.
  await page.goto('/bank/accounts');
  const row = page.getByTestId('account-row').filter({ hasText: 'ACC-1001' });
  await expect(row.getByTestId('balance')).toHaveText('$7,950.00'); // 795000 cents as dollars

  await page.goto('/bank/history?account=ACC-1001');
  await expect(page.getByTestId('tx-total')).toHaveText('13 transactions'); // 12 seed rows plus the new one
  await expect(page.getByTestId('tx-row').first()).toContainText('Cross-check'); // the newest row comes first
});
