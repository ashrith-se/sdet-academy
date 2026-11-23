import { test, expect, type Browser } from '@playwright/test';

// Helper (finished for you): open a page that is already signed in as one person.
// Each person gets their own context, so two people can be online at the same time.
async function openAs(browser: Browser, email: string, password: string) {
  const context = await browser.newContext();
  await context.request.post('/api/login', { data: { email, password } });
  const page = await context.newPage();
  return { context, page };
}

test('admin and user see different things on the admin page', async ({ browser }) => {
  const admin = await openAs(browser, 'admin@example.test', 'Admin123!');
  const user = await openAs(browser, 'user@example.test', 'Password123!');

  try {
    await admin.page.goto('/admin.html');
    await user.page.goto('/admin.html');

    // The admin sees the table of users.
    await expect(admin.page.getByRole('table', { name: 'Users table' })).toBeVisible();

    // 👉 YOUR TURN: a normal user is not allowed here. What does the alert say?
    await expect(user.page.getByRole('alert')).toHaveText('Access denied: admins only');

    // An expired session looks like a session with no cookie. Remove the admin's cookie and reload.
    await admin.context.clearCookies();
    await admin.page.reload();
    await expect(admin.page.getByRole('alert')).toHaveText('Please sign in first');
  } finally {
    await admin.context.close();
    await user.context.close();
  }
});
