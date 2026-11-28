import { test, expect } from '@playwright/test';

test('an upload in the page is checked with the API', async ({ page }) => {
  // Step 1: start from a clean app, then sign in with the form, like a customer.
  await page.request.post('/__reset');
  await page.goto('/insurance/login');
  await page.getByLabel('Email').fill('pat@example.test');
  await page.getByLabel('Password').fill('Policy123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/insurance\/policy/); // wait until the login is done
  await page.goto('/insurance/documents');

  // Helper: choose a dummy file and press Upload. Only the name and the size are sent to the server.
  const upload = async (name: string, size: number) => {
    await page.getByLabel('Choose a file').setInputFiles({ name, mimeType: 'application/octet-stream', buffer: Buffer.alloc(size, 65) });
    await page.getByRole('button', { name: 'Upload document' }).click();
  };

  // Step 2: a good file. The page says so, and the API must list it.
  // 👉 YOUR TURN: replace the three placeholders.
  await upload('receipt.pdf', 2048);
  await expect(page.getByTestId('upload-status')).toHaveText('Uploaded receipt.pdf (2048 bytes)');

  // Step 3: a bad file. The page shows an error, and the API must NOT list it.
  await upload('setup.exe', 100);
  await expect(page.getByTestId('upload-error')).toHaveText('Only .pdf and .png files are accepted');

  // Step 4: a file that is one byte too large. The server refuses it too.
  await upload('big.png', 102401);
  await expect(page.getByTestId('upload-error')).toContainText('100 KB');

  // Step 5: ask the API. page.request shares the cookies of the page, so it is the same customer.
  const list = await page.request.get('/api/insurance/documents');
  expect(list.status()).toBe(200);
  const names = (await list.json()).items.map((d: { fileName: string }) => d.fileName);
  expect(names).toEqual(['window-photo.png', 'receipt.pdf']); // the seed document and the one good upload
});
