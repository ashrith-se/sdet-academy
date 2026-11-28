import { test as base, expect } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';

// Two roles, two saved logins, one fixture. Everything lives in this one file,
// because the academy runs one test file. The state files exist only inside the
// temporary folder of this run. The academy deletes that folder afterwards, so
// nothing is kept between runs. In a real project a setup project does this once
// and the files live in a folder that .gitignore hides.
const accounts = {
  user: { email: 'user@example.test', password: 'Password123!' },
  admin: { email: 'admin@example.test', password: 'Admin123!' },
};
type Role = 'user' | 'admin';

// Setup step: sign in as one role and save one file for it.
async function saveState(browser: Browser, role: Role) {
  const context = await browser.newContext();
  try {
    const login = await context.request.post('/api/login', { data: accounts[role] });
    expect(login.ok(), 'Sign in as ' + role + ' failed.').toBeTruthy();
    await context.storageState({ path: `auth/${role}.json` });
  } finally {
    await context.close();
  }
}

// The fixture "asRole" gives a test a page that is already signed in as the chosen role.
const test = base.extend<{ asRole: (role: Role) => Promise<Page> }>({
  asRole: async ({ browser }, use) => {
    await saveState(browser, 'user');
    await saveState(browser, 'admin');
    const opened: Array<{ close: () => Promise<void> }> = [];
    await use(async (role) => {
      // 👉 YOUR TURN 1: start the new context from the saved file of THIS role (auth/<role>.json).
      const context = await browser.newContext();
      opened.push(context);
      return context.newPage();
    });
    // Teardown: runs after the test, also when the test fails.
    for (const context of opened) await context.close();
  },
});

test('an admin sees the table of users', async ({ asRole }) => {
  const page = await asRole('admin');
  await page.goto('/admin.html');
  await expect(page.getByRole('table', { name: 'Users table' })).toBeVisible();
});

test('a normal user is refused', async ({ asRole }) => {
  const page = await asRole('user');
  await page.goto('/admin.html');
  // 👉 YOUR TURN 2: what does the alert say for a normal user?
  await expect(page.getByRole('alert')).toHaveText('TODO');
});

test('both roles can be online at the same time', async ({ asRole }) => {
  const adminPage = await asRole('admin');
  const userPage = await asRole('user');
  await adminPage.goto('/account.html');
  await userPage.goto('/account.html');
  await expect(adminPage.getByText('Role: admin')).toBeVisible();
  await expect(userPage.getByText('Role: user')).toBeVisible();
});
