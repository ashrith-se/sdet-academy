---
title: Auth setup and storage state
tags: auth, storageState, setup project, login
---
Purpose: log in once, save the session to a file, and reuse it in many tests.

```ts
// auth.setup.ts
import { test as setup } from '@playwright/test';

const file = '.auth/user.json';

setup('log in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill(process.env.TEST_PASSWORD ?? '');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/account');
  await page.context().storageState({ path: file });
});
```

```ts
// in playwright.config.ts
projects: [
  { name: 'setup', testMatch: /auth\.setup\.ts/ },
  { name: 'app', dependencies: ['setup'], use: { storageState: '.auth/user.json' } },
],
```

Rules:
- Add `.auth/` to `.gitignore`. The file holds session data.
- Keep a few tests that do a real login on the screen.
- Use one file per role (user, admin).

When not to use it: tests of the login screen itself.

In plain English: log in one time, keep the saved session, and give it to every other test.

Lessons: s09-auth-storage-state, s09-auth-roles-sessions, s09-auth-ui-api-login.
