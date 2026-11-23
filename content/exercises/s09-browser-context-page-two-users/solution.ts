import { test, expect } from '@playwright/test';

test('each context has its own user', async ({ browser }) => {
  // Two private browsers: one for the user, one for a guest who never logs in.
  const userContext = await browser.newContext();
  const guestContext = await browser.newContext();

  try {
    // 👉 YOUR TURN: log the user in with the API. Replace the TODO with one line:
    //   await userContext.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    // The server answers with a session cookie. The context keeps it.
    await userContext.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });

    const userPage = await userContext.newPage();
    const guestPage = await guestContext.newPage();
    await userPage.goto('/account.html');
    await guestPage.goto('/account.html');

    await expect(userPage.getByTestId('who')).toHaveText('Signed in as user@example.test');
    await expect(guestPage.getByTestId('who')).toHaveText('You are not signed in');
  } finally {
    // Close both contexts, even when an assertion fails.
    await userContext.close();
    await guestContext.close();
  }
});
