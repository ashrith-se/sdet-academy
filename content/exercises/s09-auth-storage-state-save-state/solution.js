import { test, expect } from '@playwright/test';

test('save a signed-in state, then reuse it in a new context', async ({ browser }) => {
  // The state file lives in the temporary workspace of this run. Never commit such a file:
  // it holds a real session cookie.
  const stateFile = 'auth/user.json';

  // Step 1 (the "setup"): log in once and save the state.
  const setupContext = await browser.newContext();
  try {
    await setupContext.request.post('/api/login', {
      data: { email: 'user@example.test', password: 'Password123!' },
    });
    await setupContext.storageState({ path: stateFile });
  } finally {
    await setupContext.close();
  }

  // Step 2 (the "test"): a brand new context that starts with the saved state.
  // 👉 YOUR TURN: give the new context the saved state. Change the brackets to:
  //   browser.newContext({ storageState: stateFile })
  const userContext = await browser.newContext({ storageState: stateFile });
  try {
    const page = await userContext.newPage();
    await page.goto('/account.html');
    await expect(page.getByTestId('who')).toHaveText('Signed in as user@example.test');
  } finally {
    await userContext.close();
  }
});
