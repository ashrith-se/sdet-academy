import { test, expect } from '@playwright/test';

// Three checks for the login door. Two are finished. You write the answer for the third.

test('UI login shows a welcome message', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});

test('API login signs the browser in', async ({ page }) => {
  // page.request shares the cookie jar of the page, so the cookie from the login is kept.
  const login = await page.request.post('/api/login', {
    data: { email: 'user@example.test', password: 'Password123!' },
  });
  expect(login.ok()).toBeTruthy();
  await page.goto('/account.html');
  await expect(page.getByTestId('who')).toHaveText('Signed in as user@example.test');
});

test('API login refuses a wrong password', async ({ page }) => {
  const login = await page.request.post('/api/login', {
    data: { email: 'user@example.test', password: 'not-the-password' },
  });
  // 👉 YOUR TURN: fill in the two answers. A refused login has a status number
  // and the server sends { error: '...' } with a message.
  expect(login.status()).toBe(0); // TODO: which status number means "not allowed"?
  const body = await login.json();
  expect(body.error).toBe('TODO'); // TODO: the message is: Invalid email or password
});
