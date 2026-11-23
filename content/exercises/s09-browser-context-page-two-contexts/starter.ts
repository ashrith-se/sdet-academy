import { test, expect } from '@playwright/test';

test('two contexts do not share cookies', async ({ browser }) => {
  // A context is a fresh, private browser profile. Here we make two of them.
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();

  try {
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    // Context A accepts cookies on the account page.
    await pageA.goto('/account.html');
    await pageA.getByRole('button', { name: 'Accept cookies' }).click();
    await expect(pageA.getByText('Cookies accepted')).toBeVisible();

    // Context B only opens the same page. It accepts nothing.
    await pageB.goto('/account.html');

    const cookiesA = await contextA.cookies();
    const cookiesB = await contextB.cookies();

    // Context A holds the cookie called "consent".
    expect(cookiesA.map((c) => c.name)).toEqual(['consent']);

    // 👉 YOUR TURN: how many cookies does context B hold? Change the number.
    expect(cookiesB.length, 'Context B never accepted cookies. Is its cookie jar really private?').toBe(1);
  } finally {
    // Always close contexts you opened yourself.
    await contextA.close();
    await contextB.close();
  }
});
