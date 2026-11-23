import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ sessionToken: string; signedInPage: Page }>({
  // Fixture 1: sign in with the API and give back the session token.
  sessionToken: async ({ request }, use) => {
    const res = await request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    const { token } = (await res.json()) as { token: string };
    await use(token);
  },
  // Fixture 2: a browser page that already has the session cookie. It uses fixture 1.
  signedInPage: async ({ page, baseURL, sessionToken }, use) => {
    // 👉 YOUR TURN: give the browser the session cookie.
    // Shape: await page.context().addCookies([{ name: 'session', value: sessionToken, url: baseURL }]);
    await use(page);
  },
});

test('the account page greets the signed-in user', async ({ signedInPage }) => {
  await signedInPage.goto('/account.html');
  await expect(signedInPage.getByTestId('who')).toHaveText('Signed in as user@example.test');
});

test('logging out ends the session', async ({ signedInPage, sessionToken, request }) => {
  await signedInPage.goto('/account.html');
  await expect(signedInPage.getByTestId('who')).toContainText('user@example.test');
  await signedInPage.getByRole('button', { name: 'Log out' }).click();
  await expect(signedInPage).toHaveURL(/login\.html/);
  const me = await request.get('/api/me', { headers: { Authorization: 'Bearer ' + sessionToken } });
  expect(me.status()).toBe(401);
});
